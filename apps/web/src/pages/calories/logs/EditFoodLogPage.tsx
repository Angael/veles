import { useRouter, type UseNavigateResult } from '@tanstack/react-router';
import { useState } from 'react';
import type { CalorieLog } from '../calories.api';
import { useUpdateFoodLogMutation } from '../calories.query';
import { Btn } from '@/components/ui/btn/Btn';
import { Card } from '@/components/ui/card/Card';
import { DateInput } from '@/components/ui/date-input/DateInput';
import { FormSubmitRow } from '@/components/ui/form-submit-row/FormSubmitRow';
import { KcalMacrosForm } from '@/components/ui/kcal-macros-form/KcalMacrosForm';
import { Label } from '@/components/ui/label/Label';
import { NumberInput } from '@/components/ui/number-input/NumberInput';
import { PhotoPicker, type PhotoPickerValue } from '../PhotoPicker';
import { SelectedFoodCard } from '../SelectedFoodCard';
import { TextInput } from '@/components/ui/text-input/TextInput';
import { TypedForm } from '@/components/ui/typed-form/TypedForm';
import { TypedFormData } from '@/components/ui/typed-form/TypedFormData';
import css from '../CalorieFlows.module.css';
import { useProportionalNutrition } from './useProportionalNutrition';
import { caloriesReturnState } from '../caloriesReturnScroll';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { useShowExtraNutrients } from '@/lib/extraNutrientsVisibility';

export function EditFoodLogPage({ log }: { log: CalorieLog }) {
  const { t } = useI18n();
  const showExtraNutrients = useShowExtraNutrients();
  const router = useRouter();
  const updateMutation = useUpdateFoodLogMutation();
  const isProduct = log.productId !== null;
  const isPending = updateMutation.isPending;
  const { changeGrams, changeNutrition, grams, nutrition } = useProportionalNutrition(log.grams, {
    kcal: log.kcal,
    protein: log.protein,
    fat: log.fat,
    carbs: log.carbs,
    saturatedFat: log.saturatedFat,
    salt: log.salt,
    fiber: log.fiber,
  });
  const [photo, setPhoto] = useState<PhotoPickerValue>({ imageAction: 'keep' });

  async function submit(formData: TypedFormData, _navigate: UseNavigateResult<string>) {
    const nextDate = formData.string('date');
    await updateMutation.mutateAsync({
      id: log.id,
      date: nextDate,
      previousDate: log.date,
      name: isProduct ? log.name : formData.string('name'),
      grams: grams ?? undefined,
      kcal: isProduct ? log.kcal : formData.number('kcal'),
      protein: isProduct ? (log.protein ?? undefined) : formData.optionalNumber('protein'),
      fat: isProduct ? (log.fat ?? undefined) : formData.optionalNumber('fat'),
      carbs: isProduct ? (log.carbs ?? undefined) : formData.optionalNumber('carbs'),
      saturatedFat: isProduct
        ? (log.saturatedFat ?? undefined)
        : formData.optionalNumber('saturatedFat'),
      salt: isProduct ? (log.salt ?? undefined) : formData.optionalNumber('salt'),
      fiber: isProduct ? (log.fiber ?? undefined) : formData.optionalNumber('fiber'),
      ...(isProduct ? {} : { imageAction: photo.imageAction, photo: photo.photo }),
    });
    await router.invalidate();
    await _navigate({
      replace: true,
      search: { date: nextDate },
      state: caloriesReturnState(nextDate),
      to: '/calories',
    });
  }

  return (
    <main className={css.page}>
      {isProduct && log.productId ? (
        <SelectedFoodCard
          carbs={nutrition.carbs ?? 0}
          extras={nutrition}
          fat={nutrition.fat ?? 0}
          category={log.category}
          imageUrl={log.imageUrl}
          kcal={nutrition.kcal ?? 0}
          name={log.name}
          productId={log.productId}
          protein={nutrition.protein ?? 0}
        />
      ) : null}

      <Card as='section'>
        <TypedForm className={css.form} errorMsg={updateMutation.error?.message} onSubmit={submit}>
          {!isProduct ? (
            <Label text={t({ en: 'Name', pl: 'Nazwa' })}>
              <TextInput defaultValue={log.name} name='name' required />
            </Label>
          ) : null}

          <Label text={t({ en: 'Amount eaten (g)', pl: 'Zjedzona ilość (g)' })}>
            <NumberInput min={0} name='grams' onValueChange={changeGrams} size='lg' value={grams} />
          </Label>

          {!isProduct ? (
            <KcalMacrosForm
              extraNutrients={showExtraNutrients ? 'shown' : 'hidden'}
              onValueChange={changeNutrition}
              values={nutrition}
            />
          ) : null}

          {!isProduct ? (
            <PhotoPicker
              disabled={isPending}
              existingUrl={log.imageUrl}
              onChange={setPhoto}
              value={photo}
            />
          ) : null}

          <FormSubmitRow>
            <Label text={t({ en: 'Date', pl: 'Data' })}>
              <DateInput defaultValue={log.date} name='date' required />
            </Label>
            <Btn loading={isPending} type='submit'>
              {t({ en: 'Save', pl: 'Zapisz' })}
            </Btn>
          </FormSubmitRow>
        </TypedForm>
      </Card>
    </main>
  );
}
