import type { CalorieFood } from '@/pages/calories/calories.api';
import { foodProductNames } from '@/pages/calories/calorieHelpers';
import {
  type FoodSearchResult,
  foodSearchResultKey,
  foodSearchResults,
} from '@/pages/calories/dashboard/foodSearchResults';
import { sumIngredientNutrition } from '@/pages/recipes/recipeNutrition';
import { useQuery } from '@tanstack/react-query';
import BarcodeIcon from 'lucide-react-native/icons/barcode';
import ChefHatIcon from 'lucide-react-native/icons/chef-hat';
import ChevronLeftIcon from 'lucide-react-native/icons/chevron-left';
import PlusIcon from 'lucide-react-native/icons/plus';
import SearchIcon from 'lucide-react-native/icons/search';
import XIcon from 'lucide-react-native/icons/x';
import { useDeferredValue, useMemo, useState } from 'react';
import { FlatList, Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatNumber, formatWhole, locale, t } from '../i18n';
import { nav, type ScreenProps } from '../navigation/navigation';
import { colors, space } from '../theme';
import { Btn } from '../ui/Btn';
import { LoadState } from '../ui/States';
import { TextField } from '../ui/TextField';
import { Txt } from '../ui/Txt';
import { useToday } from '../useToday';
import { openAddFood } from './addFood';
import { FoodRow } from './FoodRow';
import { foodsQueryOptions, recipesQueryOptions } from './foods.query';

const PAGE_SIZE = 40;

/** Full-screen search of products and recipes, best matches and recently eaten first. */
export function FoodSearchScreen({ route }: ScreenProps<'FoodSearch'>) {
  const today = useToday();
  const date = route.params?.date ?? today;
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const deferredQuery = useDeferredValue(query);
  const { data: foods, error, refetch } = useQuery(foodsQueryOptions);
  const { data: recipes } = useQuery(recipesQueryOptions);
  const name = query.trim();

  const results = useMemo(
    () =>
      foodSearchResults(foods ?? [], recipes ?? [], deferredQuery, locale, limit).filter(
        (result) => result.kind === 'food' || result.kind === 'recipe',
      ),
    [deferredQuery, foods, limit, recipes],
  );

  function changeQuery(text: string) {
    setQuery(text);
    setLimit(PAGE_SIZE);
  }

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + space.xs }]}>
        <Btn
          icon={ChevronLeftIcon}
          label={t({ en: 'Back', pl: 'Wstecz' })}
          onPress={() => nav.back()}
          variant='ghost'
        />
        <TextField
          accessibilityLabel={t({ en: 'Search foods to log', pl: 'Szukaj jedzenia do dodania' })}
          autoCapitalize='none'
          autoCorrect={false}
          autoFocus
          leading={<SearchIcon color={colors.muted} size={19} />}
          onChangeText={changeQuery}
          placeholder={t({ en: 'Banana, bread, yoghurt…', pl: 'Banan, chleb, jogurt…' })}
          returnKeyType='search'
          style={styles.search}
          trailing={
            query ? (
              <Btn
                icon={XIcon}
                label={t({ en: 'Clear', pl: 'Wyczyść' })}
                onPress={() => changeQuery('')}
                size='sm'
                variant='ghost'
              />
            ) : (
              <Btn
                icon={BarcodeIcon}
                label={t({ en: 'Scan barcode', pl: 'Skanuj kod kreskowy' })}
                onPress={() => nav.replace('ScanFood', { date })}
                size='sm'
                variant='ghost'
              />
            )
          }
          value={query}
        />
      </View>
      <KeyboardAvoidingView behavior='padding' style={styles.fill}>
        <FlatList
          contentContainerStyle={name ? null : { paddingBottom: insets.bottom }}
          data={results}
          initialNumToRender={12}
          keyboardShouldPersistTaps='handled'
          keyExtractor={foodSearchResultKey}
          ListEmptyComponent={
            foods ? (
              <Txt size={14} style={styles.empty} tone='muted'>
                {name
                  ? t({ en: 'No matching food.', pl: 'Brak pasujących produktów.' })
                  : t({
                      en: 'No foods yet. Type a name to create one.',
                      pl: 'Brak produktów. Wpisz nazwę, aby utworzyć nowy.',
                    })}
              </Txt>
            ) : (
              <LoadState error={error} onRetry={refetch} />
            )
          }
          onEndReached={() => setLimit((current) => current + PAGE_SIZE)}
          renderItem={({ item }) => (
            <ResultRow
              onFood={(food) => {
                Keyboard.dismiss();
                openAddFood(food, date);
              }}
              onRecipe={(recipeId) => nav.replace('LogRecipe', { date, recipeId })}
              result={item}
            />
          )}
        />
        {name ? (
          <Pressable
            accessibilityRole='button'
            android_ripple={{ color: colors.ripple }}
            onPress={() => nav.replace('CreateFood', { date, log: true, name })}
            style={[styles.create, { paddingBottom: space.sm + insets.bottom }]}
          >
            <PlusIcon color={colors.accent} size={20} />
            <Txt numberOfLines={2} style={styles.fill} tone='strong' weight='600'>
              {t({ en: `Create “${name}”`, pl: `Utwórz produkt „${name}”` })}
            </Txt>
          </Pressable>
        ) : null}
      </KeyboardAvoidingView>
    </View>
  );
}

type ResultRowProps = {
  onFood: (food: CalorieFood) => void;
  onRecipe: (recipeId: string) => void;
  result: FoodSearchResult;
};

/** A product at its usual size, or a recipe per portion. */
function ResultRow({ onFood, onRecipe, result }: ResultRowProps) {
  if (result.kind === 'food') {
    const { food } = result;
    const grams = food.productSizeGrams ?? 100;
    return (
      <View style={styles.row}>
        <FoodRow
          category={food.category}
          imageUrl={food.imageUrl}
          kcal={(food.kcalPer100g * grams) / 100}
          meta={`${formatWhole(grams)} g`}
          name={t(foodProductNames(food))}
          onPress={() => onFood(food)}
          tight
        />
      </View>
    );
  }
  if (result.kind !== 'recipe') return null;

  const { recipe } = result;
  const perPortion = sumIngredientNutrition(recipe.ingredients, 1 / recipe.portions);
  const portions = formatNumber(recipe.portions);
  return (
    <View style={styles.row}>
      <FoodRow
        icon={ChefHatIcon}
        imageUrl={null}
        kcal={perPortion?.kcal}
        kind={t({ en: `Recipe · ${portions} portions`, pl: `Przepis · porcje: ${portions}` })}
        meta={t({ en: '/ portion', pl: '/ porcja' })}
        name={recipe.name}
        onPress={() => onRecipe(recipe.id)}
        tight
      />
    </View>
  );
}

const styles = StyleSheet.create({
  create: {
    alignItems: 'center',
    backgroundColor: colors.surfaceSolid,
    borderTopColor: colors.borderStrong,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingTop: space.sm,
  },
  empty: { padding: space.lg, textAlign: 'center' },
  fill: { flex: 1 },
  header: {
    alignItems: 'center',
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 4,
    paddingBottom: space.xs,
    paddingLeft: 4,
    paddingRight: space.sm,
  },
  row: { borderBottomColor: colors.border, borderBottomWidth: 1 },
  screen: { backgroundColor: colors.surfaceSolid, flex: 1 },
  search: { flex: 1, paddingRight: 5 },
});
