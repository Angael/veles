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
import { useRef, useState } from 'react';
import type { ManualFoodDraft } from './foodDraftStore';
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
  /** Unfinished input to continue with; only for new products. */
  draft?: ManualFoodDraft;
  food?: CalorieFood;
  errorMsg?: string;
  initialBarcode?: string;
  initialName?: string;
  /** Called on every edit, for unsaved-changes guards. */
  onDirty: () => void;
  onDraftChange?: (draft: ManualFoodDraft) => void;
  pending: boolean;
  submitLabel: string;
  onSubmit: (value: FoodEditorValue) => Promise<void>;
};

export function FoodEditor({
  draft,
  errorMsg,
  food,
  initialBarcode,
  initialName,
  onDirty,
  onDraftChange,
  onSubmit,
  pending,
  submitLabel,
}: Props) {
  const { t } = useI18n();
  const showExtraNutrients = useShowExtraNutrients();
  const [photo, setPhoto] = useState<PhotoPickerValue>(
    draft?.photo ? { imageAction: 'replace', photo: draft.photo } : { imageAction: 'keep' },
  );
  const [unit, setUnit] = useState<FoodProductUnit>(food?.unit ?? draft?.unit ?? 'package');
  const [barcode, setBarcode] = useState(
    food?.barcode ?? draft?.fields.barcode ?? initialBarcode ?? '',
  );
  const [scanning, setScanning] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);

  /** Waits for React to write the new values into the form's hidden number inputs. */
  function reportChange(changes: Partial<Pick<ManualFoodDraft, 'photo' | 'unit'>> = {}) {
    onDirty();
    setTimeout(() => {
      if (!formRef.current || !onDraftChange) return;
      const fields: ManualFoodDraft['fields'] = {};
      for (const [name, value] of new FormData(formRef.current)) {
        if (typeof value === 'string') fields[name] = value;
      }
      onDraftChange({ fields, photo: photo.photo, unit, ...changes });
    });
  }

  const draftNumber = (name: string) =>
    draft?.fields[name] ? Number(draft.fields[name]) : undefined;

  function handleScan(scanned: string) {
    setBarcode(scanned);
    setScanning(false);
    // A value set from code fires no change event on the form.
    reportChange();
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
        onChange={() => reportChange()}
        onSubmit={handleSubmit}
        ref={formRef}
      >
        <Label text={t({ en: 'Food name', pl: 'Nazwa produktu' })}>
          <TextInput
            defaultValue={food?.name ?? draft?.fields.name ?? initialName}
            name='name'
            required
          />
        </Label>
        <div className={css.grid}>
          <Label text={t({ en: 'Unit', pl: 'Jednostka' })}>
            <SelectInput
              items={foodUnitOptions.map((option) => ({ ...option, label: t(option.label) }))}
              onValueChange={(value) => {
                if (!value) return;
                setUnit(value);
                reportChange({ unit: value });
              }}
              value={unit}
            />
          </Label>
          <Label text={t(foodUnitSizeLabel(unit))}>
            <NumberInput
              defaultValue={food?.productSizeGrams ?? draftNumber('size')}
              min={1}
              name='size'
            />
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
            kcal: food ? food.kcalPer100g : draftNumber('kcal'),
            protein: food ? food.proteinPer100g : draftNumber('protein'),
            fat: food ? food.fatPer100g : draftNumber('fat'),
            carbs: food ? food.carbsPer100g : draftNumber('carbs'),
            saturatedFat: food ? food.saturatedFatPer100g : draftNumber('saturatedFat'),
            salt: food ? food.saltPer100g : draftNumber('salt'),
            fiber: food ? food.fiberPer100g : draftNumber('fiber'),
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
            reportChange({ photo: next.photo });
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
