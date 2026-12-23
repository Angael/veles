import type { BarcodeOwnerAction } from '@veles/db/food-barcode-owner';
import { ImageIcon } from 'lucide-react';
import { Btn } from '@/components/ui/btn/Btn';
import {
  DialogClose,
  DialogDescription,
  DialogPopup,
  DialogRoot,
  DialogTitle,
} from '@/components/ui/dialog/Dialog';
import { useI18n } from '@/lib/i18n/I18nProvider';
import type { CalorieFood } from '../calories.api';
import css from './BarcodeTakenDialog.module.css';

export type BarcodeTakenChoice = BarcodeOwnerAction | 'withoutBarcode';

type Props = {
  /** The product that has the barcode; null closes the dialog. */
  food: CalorieFood | null;
  onChoose: (choice: BarcodeTakenChoice) => void;
  onClose: () => void;
  onUseExisting: (food: CalorieFood) => void;
};

/** Asks what to do when a new product has the barcode of another one. Closing keeps the form. */
export function BarcodeTakenDialog({ food, onChoose, onClose, onUseExisting }: Props) {
  const { formatWhole, t } = useI18n();

  return (
    <DialogRoot
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      open={food !== null}
    >
      {food ? (
        <DialogPopup>
          <DialogTitle>{t({ en: 'Barcode is taken', pl: 'Kod jest już zajęty' })}</DialogTitle>
          <DialogDescription className={css.food} render={<div />}>
            {food.imageUrl ? (
              <img alt='' className={css.image} src={food.imageUrl} />
            ) : (
              <ImageIcon aria-hidden='true' className={css.image} />
            )}
            <strong>{food.name}</strong>
            <span>{formatWhole(food.kcalPer100g)} kcal / 100 g</span>
          </DialogDescription>
          <div className={css.choices}>
            <Btn onClick={() => onUseExisting(food)} type='button'>
              {t({ en: 'Use this product', pl: 'Użyj tego produktu' })}
            </Btn>
            <Btn onClick={() => onChoose('withoutBarcode')} type='button' variant='white'>
              {t({ en: 'Add new without barcode', pl: 'Dodaj nowy bez kodu' })}
            </Btn>
            <Btn onClick={() => onChoose('detach')} type='button' variant='white'>
              {t({ en: 'Move barcode to new', pl: 'Przepnij kod na nowy' })}
            </Btn>
            <Btn onClick={() => onChoose('delete')} type='button' variant='danger'>
              {t({ en: 'Replace and delete old', pl: 'Zamień i usuń stary' })}
            </Btn>
            <DialogClose render={<Btn type='button' variant='ghost' />}>
              {t({ en: 'Cancel', pl: 'Anuluj' })}
            </DialogClose>
          </div>
        </DialogPopup>
      ) : null}
    </DialogRoot>
  );
}
