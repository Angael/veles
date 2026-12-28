import { filterAndRankBySearch, type RankedSearchFields } from '@/lib/search/filterAndRankBySearch';
import { useQuery } from '@tanstack/react-query';
import PlusIcon from 'lucide-react-native/icons/plus';
import SearchIcon from 'lucide-react-native/icons/search';
import XIcon from 'lucide-react-native/icons/x';
import { useDeferredValue, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { recipesQueryOptions } from '../calories/foods.query';
import { t } from '../i18n';
import { nav } from '../navigation/navigation';
import { colors, space } from '../theme';
import { Btn } from '../ui/Btn';
import { Chip } from '../ui/Chip';
import { DOCK_CLEARANCE } from '../ui/dockMetrics';
import { Fab } from '../ui/Fab';
import { Screen } from '../ui/Screen';
import { EmptyState, LoadState } from '../ui/States';
import { TextField } from '../ui/TextField';
import { Txt } from '../ui/Txt';
import { useRefresh } from '../ui/useRefresh';
import { RecipeCard } from './RecipeCard';
import { RecipeMenu } from './RecipeMenu';
import type { Recipe } from './recipes.query';

const searchFields = [
  (recipe) => recipe.name,
  (recipe) => recipe.description,
] satisfies RankedSearchFields<Recipe>;

/** Own recipes and the ones friends share, newest first. */
export function RecipesScreen() {
  const insets = useSafeAreaInsets();
  const { data: recipes, error, refetch } = useQuery(recipesQueryOptions);
  const { onRefresh, refreshing } = useRefresh(refetch);
  const [search, setSearch] = useState('');
  const [mine, setMine] = useState(false);
  const [menuFor, setMenuFor] = useState<Recipe | null>(null);
  const deferredSearch = useDeferredValue(search);

  const visible = useMemo(() => {
    const scoped = mine ? recipes?.filter((recipe) => recipe.isOwned) : recipes;
    return [...filterAndRankBySearch(scoped ?? [], deferredSearch, searchFields)];
  }, [deferredSearch, mine, recipes]);

  const empty =
    recipes?.length === 0 ? (
      <EmptyState
        text={t({
          en: 'Save a meal you cook often, then log it with one tap.',
          pl: 'Zapisz danie, które często gotujesz, a potem dodawaj je jednym dotknięciem.',
        })}
        title={t({ en: 'No recipes yet', pl: 'Brak przepisów' })}
      />
    ) : (
      <EmptyState
        action={{
          label: t({ en: 'Clear filters', pl: 'Wyczyść filtry' }),
          onPress: () => {
            setSearch('');
            setMine(false);
          },
        }}
        text={t({ en: 'Try another search or filter.', pl: 'Spróbuj innej frazy lub filtra.' })}
        title={t({ en: 'No matching recipes', pl: 'Brak pasujących przepisów' })}
      />
    );

  return (
    <Screen
      floating={
        <Fab icon={PlusIcon} onPress={() => nav.open('RecipeForm')}>
          {t({ en: 'Add recipe', pl: 'Dodaj przepis' })}
        </Fab>
      }
      kind='section'
      scroll={false}
      title={t({ en: 'Recipes', pl: 'Przepisy' })}
    >
      <FlatList
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + DOCK_CLEARANCE + 72 },
        ]}
        data={visible}
        initialNumToRender={4}
        keyboardShouldPersistTaps='handled'
        keyExtractor={(recipe) => recipe.id}
        ListEmptyComponent={recipes ? empty : <LoadState error={error} onRetry={refetch} />}
        ListHeaderComponent={
          recipes && recipes.length > 0 ? (
            <View style={styles.controls}>
              <TextField
                accessibilityLabel={t({ en: 'Search recipes', pl: 'Szukaj przepisów' })}
                autoCorrect={false}
                leading={<SearchIcon color={colors.muted} size={19} />}
                onChangeText={setSearch}
                placeholder={t({
                  en: 'Search by name or description',
                  pl: 'Szukaj po nazwie lub opisie',
                })}
                returnKeyType='search'
                style={styles.search}
                trailing={
                  search ? (
                    <Btn
                      icon={XIcon}
                      label={t({ en: 'Clear', pl: 'Wyczyść' })}
                      onPress={() => setSearch('')}
                      size='sm'
                      variant='ghost'
                    />
                  ) : null
                }
                value={search}
              />
              <View style={styles.filters}>
                <Chip active={!mine} onPress={() => setMine(false)}>
                  {t({ en: 'All recipes', pl: 'Wszystkie' })}
                </Chip>
                <Chip active={mine} onPress={() => setMine(true)}>
                  {t({ en: 'Yours', pl: 'Twoje' })}
                </Chip>
                <Txt style={styles.count} tone='muted'>
                  {visible.length}
                </Txt>
              </View>
            </View>
          ) : undefined
        }
        refreshControl={
          <RefreshControl
            colors={[colors.accent]}
            onRefresh={onRefresh}
            progressBackgroundColor={colors.surfaceSolid}
            refreshing={refreshing}
          />
        }
        renderItem={({ item }) => <RecipeCard onLongPress={setMenuFor} recipe={item} />}
        windowSize={7}
      />
      <RecipeMenu onClose={() => setMenuFor(null)} recipe={menuFor} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  controls: { gap: space.xs },
  count: { flex: 1, paddingRight: 4, textAlign: 'right' },
  filters: { alignItems: 'center', flexDirection: 'row', gap: space.xs },
  list: { gap: space.sm, paddingHorizontal: space.sm, paddingTop: space.xs },
  search: { paddingRight: 5 },
});
