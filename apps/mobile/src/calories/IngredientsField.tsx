import { per100gNutrition } from './per100g';
import { ingredientNutrition } from '@/pages/recipes/recipeNutrition';
import { useQuery } from '@tanstack/react-query';
import PlusIcon from 'lucide-react-native/icons/plus';
import Trash2Icon from 'lucide-react-native/icons/trash-2';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { formatWhole, t } from '../i18n';
import { colors, radius } from '../theme';
import { Btn } from '../ui/Btn';
import { Field } from '../ui/Field';
import { Txt } from '../ui/Txt';
import { FoodRow } from './FoodRow';
import { foodsQueryOptions } from './foods.query';
import { type IngredientDraft, newIngredient } from './ingredients';
import { IngredientSheet } from './IngredientSheet';

type IngredientsFieldProps = {
  ingredients: IngredientDraft[];
  onChange: (ingredients: IngredientDraft[]) => void;
};

/** Ingredients of the whole recipe; tapping one edits it. */
export function IngredientsField({ ingredients, onChange }: IngredientsFieldProps) {
  const foods = useQuery(foodsQueryOptions).data ?? [];
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const editing = ingredients.find(({ key }) => key === editingKey) ?? null;
  const unlinkedCount = ingredients.filter(
    ({ fromLog, productId }) => fromLog && !productId,
  ).length;

  function meta({ grams, productId }: IngredientDraft, counted: boolean) {
    if (counted) return `${formatWhole(grams ?? 0)} g`;
    return productId
      ? t({ en: 'Product · add grams to count it', pl: 'Produkt · podaj gramy, aby go liczyć' })
      : t({ en: 'Custom · not logged', pl: 'Własny · nie trafia do dziennika' });
  }

  return (
    <Field
      hint={t({ en: 'Amounts are for the whole recipe.', pl: 'Ilości dotyczą całego przepisu.' })}
      label={t({ en: 'Ingredients', pl: 'Składniki' })}
    >
      {unlinkedCount > 0 && !editing ? (
        <Txt size={13} style={styles.warning}>
          {t({
            en: `Without a product: ${unlinkedCount}. They add no kcal. Tap one to find its product.`,
            pl: `Bez produktu: ${unlinkedCount}. Nie dodają kcal. Dotknij pozycji, aby znaleźć produkt.`,
          })}
        </Txt>
      ) : null}
      {ingredients.length > 0 ? (
        <View style={styles.list}>
          {ingredients.map((ingredient, index) => {
            const product = foods.find(({ id }) => id === ingredient.productId);
            const nutrition = ingredientNutrition({
              grams: ingredient.grams,
              per100g: product ? per100gNutrition(product) : null,
              productId: ingredient.productId,
            });
            return (
              <View key={ingredient.key} style={index > 0 ? styles.divider : null}>
                <FoodRow
                  action={
                    <Btn
                      icon={Trash2Icon}
                      label={t({
                        en: `Remove ${ingredient.name}`,
                        pl: `Usuń składnik: ${ingredient.name}`,
                      })}
                      onPress={() => onChange(ingredients.filter((item) => item !== ingredient))}
                      size='sm'
                      variant='ghostDanger'
                    />
                  }
                  category={product?.category}
                  imageUrl={product?.imageUrl ?? null}
                  kcal={nutrition?.kcal}
                  meta={meta(ingredient, nutrition !== null)}
                  name={ingredient.name}
                  onPress={() => setEditingKey(ingredient.key)}
                  tight
                />
              </View>
            );
          })}
        </View>
      ) : null}
      <Btn
        icon={PlusIcon}
        onPress={() => {
          const added = newIngredient();
          onChange([...ingredients, added]);
          setEditingKey(added.key);
        }}
        size='sm'
        variant='outline'
      >
        {t({ en: 'Add ingredient', pl: 'Dodaj składnik' })}
      </Btn>
      <IngredientSheet
        foods={foods}
        ingredient={editing}
        onChange={(next) =>
          onChange(ingredients.map((item) => (item.key === next.key ? next : item)))
        }
        onClose={() => {
          // An ingredient that was added but left empty goes away.
          if (editing && !editing.name.trim()) {
            onChange(ingredients.filter((item) => item !== editing));
          }
          setEditingKey(null);
        }}
      />
    </Field>
  );
}

const styles = StyleSheet.create({
  divider: { borderTopColor: colors.border, borderTopWidth: 1 },
  list: { borderColor: colors.border, borderRadius: radius.md, borderWidth: 1, overflow: 'hidden' },
  warning: { color: '#fbbf7a' },
});
