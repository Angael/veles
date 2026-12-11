import type { CalorieFood } from '../calories.api';
import type { ImageFields } from '../calories.query';
import { Btn } from '@/components/ui/btn/Btn';
import { Card } from '@/components/ui/card/Card';
import { FormSubmitRow } from '@/components/ui/form-submit-row/FormSubmitRow';
import { KcalMacrosForm } from '@/components/ui/kcal-macros-form/KcalMacrosForm';
import { Label } from '@/components/ui/label/Label';
import { SelectInput } from '@/components/ui/select-input/SelectInput';
import type { FoodProductUnit } from '@veles/db/seed/food-products';
import { foodUnitOptions, foodUnitSizeLabel } from '../foodUnits';
import { NumberInput } from '@/components/ui/number-input/NumberInput';
import { PhotoPicker, type PhotoPickerValue } from '../PhotoPicker';
import { TextInput } from '@/components/ui/text-input/TextInput';
import { TypedForm } from '@/components/ui/typed-form/TypedForm';
import { TypedFormData } from '@/components/ui/typed-form/TypedFormData';
import { BarcodeIcon } from 'lucide-react';
import { useState } from 'react';
import { FoodBarcodeScanDialog } from './FoodBarcodeScanDialog';
import css from '../CalorieFlows.module.css';
import { getFoodBarcode } from '@/lib/foodBarcode';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { useShowExtraNutrients } from '@/lib/extraNutrientsVisibility';

export type FoodEditorValue = {
  barcode?: string;
  name: string;
  productSizeGrams?: number;
  unit: FoodProductUnit;
  kcalPer100g: number;
  proteinPer100g?: number;
  fatPer100g?: number;
  carbsPer100g?: number;
  saturatedFatPer100g?: number;
  saltPer100g?: number;
  fiberPer100g?: number;
} & ImageFields;

type Props = {
  food?: CalorieFood;
  errorMsg?: string;
  initialBarcode?: string;
  initialName?: string;
  /** Called on every edit, for unsaved-changes guards. */
  onDirty: () => void;
  pending: boolean;
  submitLabel: string;
  onSubmit: (value: FoodEditorValue) => Promise<void>;
};

export function FoodEditor({
  errorMsg,
  food,
  initialBarcode,
  initialName,
  onDirty,
  onSubmit,
  pending,
  submitLabel,
}: Props) {
  const { t } = useI18n();
  const showExtraNutrients = useShowExtraNutrients();
  const [photo, setPhoto] = useState<PhotoPickerValue>({ imageAction: 'keep' });
  const [unit, setUnit] = useState<FoodProductUnit>(food?.unit ?? 'package');
  const [barcode, setBarcode] = useState(food?.barcode ?? initialBarcode ?? '');
  const [scanning, setScanning] = useState(false);

  function handleScan(scanned: string) {
    setBarcode(scanned);
    setScanning(false);
    // A value set from code fires no change event on the form.
    onDirty();
  }

  async function handleSubmit(formData: TypedFormData) {
    await onSubmit({
      barcode: formData.string('barcode') || undefined,
      name: formData.string('name'),
      productSizeGrams: formData.optionalNumber('size'),
      unit,
      kcalPer100g: formData.number('kcal'),
      proteinPer100g: formData.optionalNumber('protein'),
      fatPer100g: formData.optionalNumber('fat'),
      carbsPer100g: formData.optionalNumber('carbs'),
      saturatedFatPer100g: formData.optionalNumber('saturatedFat'),
      saltPer100g: formData.optionalNumber('salt'),
      fiberPer100g: formData.optionalNumber('fiber'),
      imageAction: photo.imageAction,
      ...(photo.photo ? { photo: photo.photo } : {}),
    });
  }
  return (
    <Card as='section'>
      <TypedForm
        className={css.form}
        errorMsg={errorMsg}
        onChange={onDirty}
        onSubmit={handleSubmit}
      >
        <Label text={t({ en: 'Food name', pl: 'Nazwa produktu' })}>
          <TextInput defaultValue={food?.name ?? initialName} name='name' required />
        </Label>
        <div className={css.grid}>
          <Label text={t({ en: 'Unit', pl: 'Jednostka' })}>
            <SelectInput
              items={foodUnitOptions.map((option) => ({ ...option, label: t(option.label) }))}
              onValueChange={(value) => {
                if (!value) return;
                setUnit(value);
                onDirty();
              }}
              value={unit}
            />
          </Label>
          <Label text={t(foodUnitSizeLabel(unit))}>
            <NumberInput defaultValue={food?.productSizeGrams ?? undefined} min={1} name='size' />
          </Label>
        </div>
        <Label text={t({ en: 'Barcode', pl: 'Kod kreskowy' })}>
          <TextInput
            inputMode='numeric'
            name='barcode'
            // Typed GS1 data (the printed `(01)…` line) shows the GTIN that will be saved.
            onBlur={() => setBarcode((typed) => getFoodBarcode(typed) ?? typed)}
            onValueChange={setBarcode}
            trailing={
              <Btn
                aria-label={t({ en: 'Scan barcode', pl: 'Skanuj kod kreskowy' })}
                disabled={pending}
                icon={<BarcodeIcon aria-hidden='true' />}
                iconOnly
                onClick={() => setScanning(true)}
                size='sm'
                type='button'
                variant='ghost'
              />
            }
            value={barcode}
          />
        </Label>
        <KcalMacrosForm
          defaultValues={{
            kcal: food?.kcalPer100g,
            protein: food?.proteinPer100g,
            fat: food?.fatPer100g,
            carbs: food?.carbsPer100g,
            saturatedFat: food?.saturatedFatPer100g,
            salt: food?.saltPer100g,
            fiber: food?.fiberPer100g,
          }}
          extraNutrients={showExtraNutrients ? 'shown' : 'hidden'}
          isPer100
        />
        <PhotoPicker
          allowUpload={!food?.imageUrl}
          disabled={pending}
          existingUrl={food?.imageUrl}
          onChange={(next) => {
            setPhoto(next);
            onDirty();
          }}
          value={photo}
        />
        <p>
          {t({
            en: 'This changes the shared catalog photo for everyone.',
            pl: 'To zmienia wspólne zdjęcie w katalogu dla wszystkich.',
          })}
        </p>
        <FormSubmitRow>
          <Btn loading={pending} type='submit'>
            {submitLabel}
          </Btn>
        </FormSubmitRow>
      </TypedForm>
      <FoodBarcodeScanDialog onOpenChange={setScanning} onScan={handleScan} open={scanning} />
    </Card>
  );
}
