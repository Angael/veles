import type { UseNavigateResult } from '@tanstack/react-router';
import { useState } from 'react';
import type { CalorieGoal } from '../calories.api';
import { caloriesReturnState } from '../caloriesReturnScroll';
import { useSetDailyCalorieGoalMutation } from '../calories.query';
import { todayLocalDate } from '@/lib/dateOnly';
import { recommendedExtraNutrients } from '@/lib/nutrition';
import { Btn } from '@/components/ui/btn/Btn';
import { Card } from '@/components/ui/card/Card';
import { FormSubmitRow } from '@/components/ui/form-submit-row/FormSubmitRow';
import { KcalMacrosForm } from '@/components/ui/kcal-macros-form/KcalMacrosForm';
import { TypedForm } from '@/components/ui/typed-form/TypedForm';
import { TypedFormData } from '@/components/ui/typed-form/TypedFormData';
import { CalorieGoalCalculator } from './CalorieGoalCalculator';
import {
  DEFAULT_MACRO_PERCENTAGES,
  macrosFromPercentages,
  percentagesFromMacros,
  type MacroPercentages,
  type NutritionGoalValues,
} from './calorieGoalCalculator';
import { MacroPercentageEditor } from './MacroPercentageEditor';
import css from './CalorieGoalsPage.module.css';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { useShowExtraNutrients } from '@/lib/extraNutrientsVisibility';

export function CalorieGoalsPage({
  goal,
  latestWeightKg,
}: {
  goal: CalorieGoal | null;
  latestWeightKg: number | null;
}) {
  const { t } = useI18n();
  const showExtraNutrients = useShowExtraNutrients();
  const initialValues: NutritionGoalValues = {
    kcal: goal?.kcal ?? null,
    protein: goal?.protein ?? null,
    fat: goal?.fat ?? null,
    carbs: goal?.carbs ?? null,
    saturatedFat: goal?.saturatedFat ?? null,
    salt: goal?.salt ?? null,
    fiber: goal?.fiber ?? null,
  };
  const [values, setValues] = useState(initialValues);
  const [percentages, setPercentages] = useState(() =>
    percentagesFromMacros(initialValues, DEFAULT_MACRO_PERCENTAGES),
  );
  const goalMutation = useSetDailyCalorieGoalMutation();
  async function submit(formData: TypedFormData, navigate: UseNavigateResult<string>) {
    const date = todayLocalDate();
    await goalMutation.mutateAsync({
      date,
      kcal: formData.number('kcal'),
      protein: formData.optionalNumber('protein'),
      fat: formData.optionalNumber('fat'),
      carbs: formData.optionalNumber('carbs'),
      saturatedFat: formData.optionalNumber('saturatedFat'),
      salt: formData.optionalNumber('salt'),
      fiber: formData.optionalNumber('fiber'),
    });
    await navigate({
      replace: true,
      search: { date },
      state: caloriesReturnState(date),
      to: '/calories',
    });
  }

  function applyPercentages(nextPercentages: MacroPercentages) {
    setPercentages(nextPercentages);
    if (values.kcal !== null)
      setValues({ ...values, ...macrosFromPercentages(values.kcal, nextPercentages) });
  }

  function updateGoalValue(field: keyof NutritionGoalValues, value: number | null) {
    if (field === 'kcal') {
      setValues({
        ...values,
        ...(value === null ? { kcal: null } : macrosFromPercentages(value, percentages)),
      });
      return;
    }

    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    setPercentages(percentagesFromMacros(nextValues, percentages));
  }
  return (
    <main>
      <TypedForm className={css.sections} errorMsg={goalMutation.error?.message} onSubmit={submit}>
        <CalorieGoalCalculator
          initialWeightKg={latestWeightKg}
          onApply={(macros) => setValues({ ...values, ...macros })}
          percentages={percentages}
        />
        <MacroPercentageEditor onChange={applyPercentages} percentages={percentages} />

        <Card as='section' className={css.currentGoals} tone='primary'>
          <div className={css.currentGoalsHeading}>
            <h2>
              <span aria-hidden='true'>3.</span>{' '}
              {t({ en: 'Review daily targets', pl: 'Sprawdź dzienne cele' })}
            </h2>
          </div>
          <KcalMacrosForm
            extraNutrients={showExtraNutrients ? 'shown' : 'hidden'}
            kcalInput={{ min: 1 }}
            onValueChange={updateGoalValue}
            values={values}
          />
          {showExtraNutrients ? (
            <div className={css.extrasHint}>
              <p>
                {t({
                  en: 'Saturated fat and salt are daily maximums. Fiber is a minimum to reach.',
                  pl: 'Tłuszcze nasycone i sól to dzienne maksimum. Błonnik to minimum do osiągnięcia.',
                })}
              </p>
              <Btn
                disabled={!values.kcal}
                onClick={() => {
                  if (values.kcal)
                    setValues({ ...values, ...recommendedExtraNutrients(values.kcal) });
                }}
                size='sm'
                type='button'
                variant='ghost'
              >
                {t({ en: 'Use recommended', pl: 'Użyj zalecanych' })}
              </Btn>
            </div>
          ) : null}

          <FormSubmitRow>
            <Btn loading={goalMutation.isPending} type='submit'>
              {t({ en: 'Save', pl: 'Zapisz' })}
            </Btn>
          </FormSubmitRow>
        </Card>
      </TypedForm>
    </main>
  );
}
