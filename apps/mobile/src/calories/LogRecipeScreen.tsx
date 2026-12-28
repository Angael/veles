import type { RecipeLibraryItem } from '@/pages/recipes/recipes.api';
import {
  ingredientNutrition,
  isLoggableIngredient,
  sumIngredientNutrition,
} from '@/pages/recipes/recipeNutrition';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { formatNumber, formatWhole, t } from '../i18n';
import { nav, type ScreenProps } from '../navigation/navigation';
import { newId } from '../newId';
import { colors, radius } from '../theme';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { DateField } from '../ui/DateField';
import { ErrorText } from '../ui/ErrorText';
import { Field } from '../ui/Field';
import { successFeedback, tick } from '../ui/haptics';
import { NumberField } from '../ui/NumberField';
import { Screen } from '../ui/Screen';
import { EmptyState, LoadState } from '../ui/States';
import { useCalorieDay } from './dashboard.query';
import { useLogRecipeMutation } from './foodLogs.query';
import { FoodRow } from './FoodRow';
import { recipesQueryOptions } from './foods.query';
import { GoalPreview } from './GoalPreview';

const MAX_PORTIONS = 100;

export function LogRecipeScreen({ route }: ScreenProps<'LogRecipe'>) {
  const { date, portions, recipeId } = route.params;
  const { data, error, refetch } = useQuery(recipesQueryOptions);
  const recipe = data?.find((item) => item.id === recipeId);

  return (
    <Screen title={recipe?.name ?? t({ en: 'Recipe', pl: 'Przepis' })}>
      {recipe ? (
        <LogRecipeForm initialDate={date} initialPortions={portions} recipe={recipe} />
      ) : null}
      {!recipe && data ? (
        <EmptyState
          text={t({ en: 'It may have been deleted.', pl: 'Mógł zostać usunięty.' })}
          title={t({ en: 'Recipe not found', pl: 'Nie znaleziono przepisu' })}
        />
      ) : null}
      {data ? null : <LoadState error={error} onRetry={refetch} />}
    </Screen>
  );
}

type LogRecipeFormProps = {
  initialDate: string;
  initialPortions?: number;
  recipe: RecipeLibraryItem;
};

/** Pick the eaten portions and untick what was not eaten; each ticked ingredient becomes a log. */
function LogRecipeForm({ initialDate, initialPortions, recipe }: LogRecipeFormProps) {
  // The ids are made once, so sending again after an error cannot log the recipe twice.
  const [loggable] = useState(() =>
    recipe.ingredients.filter(isLoggableIngredient).map((item) => ({ ...item, logId: newId() })),
  );
  const [date, setDate] = useState(initialDate);
  const [portions, setPortions] = useState<number | null>(initialPortions ?? recipe.portions);
  const [skippedIds, setSkippedIds] = useState<string[]>([]);
  const mutation = useLogRecipeMutation();
  const { day, isPending } = useCalorieDay(date);
  const scale = (portions ?? 0) / recipe.portions;
  const checked = loggable.filter(({ id }) => !skippedIds.includes(id));
  const total = sumIngredientNutrition(checked, scale);
  const portionsLabel = t({ en: 'Portions eaten', pl: 'Zjedzone porcje' });

  function toggle(id: string) {
    tick();
    setSkippedIds((current) =>
      current.includes(id) ? current.filter((skipped) => skipped !== id) : [...current, id],
    );
  }

  function save() {
    if (!portions) return;
    mutation.mutate(
      {
        date,
        items: checked.map(({ id, logId }) => ({ ingredientId: id, logId })),
        portions,
        recipeId: recipe.id,
      },
      {
        onSuccess: () => {
          successFeedback();
          nav.toDiary(date);
        },
      },
    );
  }

  return (
    <Card>
      <Field label={portionsLabel}>
        <NumberField
          label={portionsLabel}
          max={MAX_PORTIONS}
          onChange={setPortions}
          step={0.5}
          value={portions}
        />
      </Field>
      {portions === recipe.portions ? null : (
        <Btn onPress={() => setPortions(recipe.portions)} size='sm' variant='outline'>
          {t({
            en: `Whole recipe (${formatNumber(recipe.portions)})`,
            pl: `Cały przepis (${formatNumber(recipe.portions)})`,
          })}
        </Btn>
      )}
      <View style={styles.list}>
        {recipe.ingredients.map((ingredient, index) => {
          const nutrition = ingredientNutrition(ingredient, scale);
          const onToggle = nutrition ? () => toggle(ingredient.id) : undefined;
          return (
            <View key={ingredient.id} style={index > 0 ? styles.divider : null}>
              <FoodRow
                category={ingredient.category}
                imageUrl={ingredient.imageUrl}
                kcal={nutrition?.kcal}
                meta={
                  nutrition
                    ? `${formatWhole((ingredient.grams ?? 0) * scale)} g`
                    : t({
                        en: 'Not logged: no product or amount',
                        pl: 'Nie zapisywany: brak produktu lub ilości',
                      })
                }
                name={ingredient.name}
                onPress={onToggle}
                onToggle={onToggle}
                selected={nutrition !== null && !skippedIds.includes(ingredient.id)}
                tight
              />
            </View>
          );
        })}
      </View>
      <GoalPreview
        consumedKcal={Math.max(0, day?.totals.kcal ?? 0)}
        foodKcal={Math.round(total?.kcal ?? 0)}
        goalKcal={day?.goal?.kcal ?? null}
        pending={isPending}
      />
      <Field label={t({ en: 'Date', pl: 'Data' })}>
        <DateField onChange={setDate} value={date} />
      </Field>
      {mutation.error ? <ErrorText>{mutation.error.message}</ErrorText> : null}
      <Btn
        disabled={checked.length === 0 || !portions}
        loading={mutation.isPending}
        onPress={save}
        size='lg'
      >
        {t({ en: 'Add to diary', pl: 'Dodaj do dziennika' })}
      </Btn>
    </Card>
  );
}

const styles = StyleSheet.create({
  divider: { borderTopColor: colors.border, borderTopWidth: 1 },
  list: { borderColor: colors.border, borderRadius: radius.md, borderWidth: 1, overflow: 'hidden' },
});
