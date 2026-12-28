import type { CalorieFood } from '@/pages/calories/calories.api';
import { searchFoods } from '@/pages/calories/add/filterFoods';
import { foodProductNames } from '@/pages/calories/calorieHelpers';
import BarcodeIcon from 'lucide-react-native/icons/barcode';
import { useRef, useState } from 'react';
import { StyleSheet, type TextInputInstance, View } from 'react-native';
import { locale, t } from '../i18n';
import { colors, radius } from '../theme';
import { Btn } from '../ui/Btn';
import { Field } from '../ui/Field';
import { NumberField } from '../ui/NumberField';
import { Sheet } from '../ui/Sheet';
import { TextField } from '../ui/TextField';
import { showToast } from '../ui/toast';
import { Txt } from '../ui/Txt';
import { BarcodeSheet } from './BarcodeSheet';
import { FoodRow } from './FoodRow';
import { useLookupBarcodeMutation } from './foods.query';
import type { IngredientDraft } from './ingredients';

const MATCHES_PAGE = 5;

type IngredientSheetProps = {
  foods: CalorieFood[];
  /** The ingredient being edited; null keeps the sheet closed. */
  ingredient: IngredientDraft | null;
  onChange: (ingredient: IngredientDraft) => void;
  onClose: () => void;
};

/** Finds or scans the product of an ingredient, or keeps the typed text as a custom one. */
export function IngredientSheet({ foods, ingredient, onChange, onClose }: IngredientSheetProps) {
  const [scanning, setScanning] = useState(false);
  const grams = useRef<TextInputInstance>(null);
  const lookup = useLookupBarcodeMutation();
  const typed = ingredient?.name.trim() ?? '';
  // Each new text starts again with a short list.
  const [shown, setShown] = useState({ count: MATCHES_PAGE, text: '' });
  const count = shown.text === typed ? shown.count : MATCHES_PAGE;
  const found =
    ingredient && !ingredient.productId && typed ? searchFoods(foods, typed, locale) : [];
  const matches = found.slice(0, count);
  const hidden = found.length - matches.length;

  function link(food: CalorieFood) {
    if (!ingredient) return;
    onChange({
      ...ingredient,
      grams: ingredient.grams ?? Math.round(food.productSizeGrams ?? 100),
      name: t(foodProductNames(food)),
      productId: food.id,
    });
    // The next thing to enter; the frame lets the field show the suggested amount first.
    requestAnimationFrame(() => grams.current?.focus());
  }

  function scan(barcode: string) {
    lookup.mutate(barcode, {
      onSuccess: (result) => {
        if (result.status === 'found') link(result.food);
        else {
          showToast(
            t({ en: `No product for ${barcode}`, pl: `Brak produktu dla kodu ${barcode}` }),
          );
        }
      },
    });
  }

  return (
    <>
      <Sheet
        onClose={onClose}
        open={ingredient !== null}
        title={t({ en: 'Ingredient', pl: 'Składnik' })}
      >
        {ingredient ? (
          <>
            <TextField
              accessibilityLabel={t({ en: 'Ingredient', pl: 'Składnik' })}
              autoFocus={!typed}
              onChangeText={(name) => onChange({ ...ingredient, name, productId: null })}
              onSubmitEditing={() => grams.current?.focus()}
              placeholder={t({ en: 'Search a product or type', pl: 'Szukaj produktu lub wpisz' })}
              returnKeyType='next'
              style={{ paddingRight: 5 }}
              submitBehavior='submit'
              trailing={
                <Btn
                  icon={BarcodeIcon}
                  label={t({ en: 'Scan barcode', pl: 'Skanuj kod kreskowy' })}
                  loading={lookup.isPending}
                  onPress={() => setScanning(true)}
                  size='sm'
                  variant='ghost'
                />
              }
              value={ingredient.name}
            />
            {matches.length > 0 ? (
              <View style={styles.matches}>
                {matches.map((food) => (
                  <FoodRow
                    category={food.category}
                    imageUrl={food.imageUrl}
                    kcal={food.kcalPer100g}
                    key={food.id}
                    meta='/ 100 g'
                    name={t(foodProductNames(food))}
                    onPress={() => link(food)}
                    tight
                  />
                ))}
              </View>
            ) : null}
            {hidden > 0 ? (
              <Btn
                onPress={() => setShown({ count: count + MATCHES_PAGE * 2, text: typed })}
                size='sm'
                variant='ghost'
              >
                {t({
                  en: `Show more products (${hidden} left)`,
                  pl: `Pokaż więcej produktów (zostało: ${hidden})`,
                })}
              </Btn>
            ) : null}
            {typed && !ingredient.productId && matches.length === 0 ? (
              <Txt size={13} tone='muted'>
                {t({
                  en: 'No product found. The text stays a custom ingredient.',
                  pl: 'Nie znaleziono produktu. Tekst zostanie własnym składnikiem.',
                })}
              </Txt>
            ) : null}
            <Field label={t({ en: 'Amount in the recipe (g)', pl: 'Ilość w przepisie (g)' })}>
              <NumberField
                digits={0}
                label={t({ en: 'Grams', pl: 'Gramy' })}
                onChange={(value) => onChange({ ...ingredient, grams: value || null })}
                onSubmit={onClose}
                ref={grams}
                step={5}
                value={ingredient.grams}
              />
            </Field>
            <Btn onPress={onClose} size='lg'>
              {t({ en: 'Done', pl: 'Gotowe' })}
            </Btn>
          </>
        ) : null}
      </Sheet>
      <BarcodeSheet onClose={() => setScanning(false)} onScan={scan} open={scanning} />
    </>
  );
}

const styles = StyleSheet.create({
  matches: {
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
});
