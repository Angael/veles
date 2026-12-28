import type { CalorieFood } from '@/pages/calories/calories.api';
import { foodUnitOptions, foodUnitSizeLabel } from '@/pages/calories/foodUnits';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { t } from '../i18n';
import { space } from '../theme';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { ErrorText } from '../ui/ErrorText';
import { Field } from '../ui/Field';
import { NumberField } from '../ui/NumberField';
import { SelectField } from '../ui/SelectField';
import { TextField } from '../ui/TextField';
import { Txt } from '../ui/Txt';
import { BarcodeField, isBarcodeValid } from './BarcodeField';
import type { ManualDraft } from './foodDraft';
import type { ImageChange } from './foodLogs.query';
import type { FoodValues } from './foods.query';
import { EMPTY_NUTRITION, NutritionFields } from './NutritionFields';
import { PhotoField } from './PhotoField';

type FoodEditorProps = {
  error?: string;
  /** Set to edit a product, not to create one. */
  food?: CalorieFood;
  initial?: Partial<ManualDraft>;
  /** Called after each change, to keep the draft and to guard unsaved input. */
  onChange: (draft: ManualDraft) => void;
  onSubmit: (values: FoodValues) => void;
  pending: boolean;
  submitLabel: string;
};

function draftFromFood(food: CalorieFood): ManualDraft {
  return {
    barcode: food.barcode ?? '',
    name: food.name,
    nutrition: {
      carbs: food.carbsPer100g,
      fat: food.fatPer100g,
      fiber: food.fiberPer100g,
      kcal: food.kcalPer100g,
      protein: food.proteinPer100g,
      salt: food.saltPer100g,
      saturatedFat: food.saturatedFatPer100g,
    },
    sizeGrams: food.productSizeGrams,
    unit: food.unit,
  };
}

/** Form for a product of the shared catalog: name, unit, barcode, values for 100 g, and a photo. */
export function FoodEditor({
  error,
  food,
  initial,
  onChange,
  onSubmit,
  pending,
  submitLabel,
}: FoodEditorProps) {
  const [draft, setDraft] = useState<ManualDraft>(() =>
    food
      ? draftFromFood(food)
      : { barcode: '', name: '', nutrition: {}, sizeGrams: null, unit: 'package', ...initial },
  );
  const [image, setImage] = useState<ImageChange>(() =>
    initial?.photo ? { imageAction: 'replace', photo: initial.photo } : { imageAction: 'keep' },
  );
  const nutrition = { ...EMPTY_NUTRITION, ...draft.nutrition };
  const barcode = draft.barcode.trim();
  const ready = draft.name.trim() !== '' && nutrition.kcal !== null && isBarcodeValid(barcode);

  function update(changes: Partial<ManualDraft>) {
    const next = { ...draft, ...changes };
    setDraft(next);
    onChange(next);
  }

  function submit() {
    if (nutrition.kcal === null) return;
    onSubmit({
      barcode: barcode || undefined,
      carbsPer100g: nutrition.carbs ?? undefined,
      fatPer100g: nutrition.fat ?? undefined,
      fiberPer100g: nutrition.fiber ?? undefined,
      image,
      kcalPer100g: nutrition.kcal,
      name: draft.name.trim(),
      productSizeGrams: draft.sizeGrams ?? undefined,
      proteinPer100g: nutrition.protein ?? undefined,
      saltPer100g: nutrition.salt ?? undefined,
      saturatedFatPer100g: nutrition.saturatedFat ?? undefined,
      unit: draft.unit,
    });
  }

  const nameLabel = t({ en: 'Food name', pl: 'Nazwa produktu' });
  const sizeLabel = t(foodUnitSizeLabel(draft.unit));

  return (
    <Card>
      <Field label={nameLabel} required>
        <TextField
          accessibilityLabel={nameLabel}
          onChangeText={(name) => update({ name })}
          value={draft.name}
        />
      </Field>
      <View style={styles.row}>
        <Field label={t({ en: 'Unit', pl: 'Jednostka' })} style={styles.cell}>
          <SelectField
            label={t({ en: 'Unit', pl: 'Jednostka' })}
            onChange={(unit) => update({ unit })}
            options={foodUnitOptions.map(({ label, value }) => ({ label: t(label), value }))}
            value={draft.unit}
          />
        </Field>
        <Field label={sizeLabel} style={styles.cell}>
          <NumberField
            digits={0}
            label={sizeLabel}
            min={1}
            onChange={(sizeGrams) => update({ sizeGrams })}
            steppers={false}
            value={draft.sizeGrams}
          />
        </Field>
      </View>
      <BarcodeField
        label={t({ en: 'Barcode', pl: 'Kod kreskowy' })}
        onChange={(next) => update({ barcode: next })}
        value={draft.barcode}
      />
      <Txt tone='strong' weight='600'>
        {t({ en: 'Values for 100 g', pl: 'Wartości na 100 g' })}
      </Txt>
      <NutritionFields
        onChange={(field, value) => update({ nutrition: { ...draft.nutrition, [field]: value } })}
        per100g
        values={nutrition}
      />
      <PhotoField
        allowUpload={!food?.imageUrl}
        existingUrl={food?.imageUrl}
        hint={t({
          en: 'This changes the shared catalog photo for everyone.',
          pl: 'To zmienia wspólne zdjęcie w katalogu dla wszystkich.',
        })}
        onChange={(next) => {
          setImage(next);
          update({ photo: next.photo });
        }}
        value={image}
      />
      {error ? <ErrorText>{error}</ErrorText> : null}
      <Btn disabled={!ready} loading={pending} onPress={submit} size='lg'>
        {submitLabel}
      </Btn>
    </Card>
  );
}

const styles = StyleSheet.create({
  cell: { flex: 1 },
  row: { alignItems: 'flex-end', flexDirection: 'row', gap: space.sm },
});
