import type { CalorieFood } from '@/pages/calories/calories.api';
import { foodProductNames } from '@/pages/calories/calorieHelpers';
import { StyleSheet, View } from 'react-native';
import { t } from '../i18n';
import { colors, radius } from '../theme';
import { Btn } from '../ui/Btn';
import { Sheet } from '../ui/Sheet';
import { FoodRow } from './FoodRow';
import type { BarcodeOwnerAction } from './types';

export type BarcodeTakenChoice = BarcodeOwnerAction | 'withoutBarcode';

type BarcodeTakenSheetProps = {
  /** The product that has the barcode; null closes the sheet. */
  food: CalorieFood | null;
  onChoose: (choice: BarcodeTakenChoice) => void;
  onClose: () => void;
  onUseExisting: (food: CalorieFood) => void;
};

/** Asks what to do when a new product has the barcode of another one. Closing keeps the form. */
export function BarcodeTakenSheet({
  food,
  onChoose,
  onClose,
  onUseExisting,
}: BarcodeTakenSheetProps) {
  return (
    <Sheet
      onClose={onClose}
      open={food !== null}
      title={t({ en: 'Barcode is taken', pl: 'Kod jest już zajęty' })}
    >
      {food ? (
        <>
          <View style={styles.food}>
            <FoodRow
              category={food.category}
              imageUrl={food.imageUrl}
              kcal={food.kcalPer100g}
              meta='/ 100 g'
              name={t(foodProductNames(food))}
              tight
            />
          </View>
          <Btn onPress={() => onUseExisting(food)} size='lg'>
            {t({ en: 'Use this product', pl: 'Użyj tego produktu' })}
          </Btn>
          <Btn onPress={() => onChoose('withoutBarcode')} size='lg' variant='outline'>
            {t({ en: 'Add new without barcode', pl: 'Dodaj nowy bez kodu' })}
          </Btn>
          <Btn onPress={() => onChoose('detach')} size='lg' variant='outline'>
            {t({ en: 'Move barcode to new', pl: 'Przepnij kod na nowy' })}
          </Btn>
          <Btn onPress={() => onChoose('delete')} size='lg' variant='danger'>
            {t({ en: 'Replace and delete old', pl: 'Zamień i usuń stary' })}
          </Btn>
        </>
      ) : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  food: { borderColor: colors.border, borderRadius: radius.md, borderWidth: 1, overflow: 'hidden' },
});
