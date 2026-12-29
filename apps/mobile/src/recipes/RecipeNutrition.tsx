import { isLoggableIngredient, sumIngredientNutrition } from '@/pages/recipes/recipeNutrition';
import FlameIcon from 'lucide-react-native/icons/flame';
import { StyleSheet, View } from 'react-native';
import { ExtrasInline } from '../calories/ExtrasInline';
import { MACROS } from '../calories/macros';
import { useCountUp } from '../calories/useCountUp';
import { formatWhole, t, toLocalDate } from '../i18n';
import { nav } from '../navigation/navigation';
import { colors, space } from '../theme';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { Txt } from '../ui/Txt';
import { AddToNote } from './AddToNote';
import { PortionSlider } from './PortionSlider';
import type { Recipe } from './recipes.query';

type RecipeNutritionProps = {
  onPortionsChange: (portions: number) => void;
  portions: number;
  recipe: Recipe;
};

/** Portion slider with the matching kcal and macros, and actions that use the picked amount. */
export function RecipeNutrition({ onPortionsChange, portions, recipe }: RecipeNutritionProps) {
  const nutrition = sumIngredientNutrition(recipe.ingredients, portions / recipe.portions);

  return (
    <Card>
      <PortionSlider
        onChange={onPortionsChange}
        recipePortions={recipe.portions}
        value={portions}
      />
      {nutrition ? (
        <>
          <Kcal value={nutrition.kcal} />
          <View style={styles.macros}>
            {MACROS.map(({ color, key, label }) => {
              const value = nutrition[key];
              return value === null ? null : (
                <View accessible key={key} style={styles.macro}>
                  <Txt numberOfLines={1} size={13} style={{ color }} weight='600'>
                    {label}
                  </Txt>
                  <Txt size={17} style={styles.number} tone='strong' weight='600'>
                    {formatWhole(value)}
                    <Txt size={13} tone='muted'>
                      {' g'}
                    </Txt>
                  </Txt>
                </View>
              );
            })}
          </View>
          <ExtrasInline values={nutrition} />
        </>
      ) : null}
      <View style={styles.actions}>
        {recipe.ingredients.some(isLoggableIngredient) ? (
          <Btn
            icon={FlameIcon}
            onPress={() =>
              nav.open('LogRecipe', {
                date: toLocalDate(new Date()),
                portions,
                recipeId: recipe.id,
              })
            }
            style={styles.action}
          >
            {t({ en: 'Log calories', pl: 'Zapisz kalorie' })}
          </Btn>
        ) : null}
        <AddToNote portions={portions} recipe={recipe} style={styles.action} />
      </View>
    </Card>
  );
}

/** Apart from the rest, because it draws again on each frame while the number runs. */
function Kcal({ value }: { value: number }) {
  const shown = useCountUp(value);
  return (
    <Txt accessibilityLabel={`${formatWhole(value)} kcal`} style={styles.kcal} tone='muted'>
      <Txt size={34} style={styles.kcalValue} tone='strong' weight='700'>
        {formatWhole(shown)}
      </Txt>
      {' kcal'}
    </Txt>
  );
}

const styles = StyleSheet.create({
  action: { flexGrow: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs, marginTop: 4 },
  kcal: { lineHeight: 40 },
  kcalValue: { fontVariant: ['tabular-nums'], letterSpacing: -1.2, lineHeight: 40 },
  macro: { flex: 1, gap: 1 },
  macros: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: space.sm,
    paddingTop: space.sm,
  },
  number: { fontVariant: ['tabular-nums'] },
});
