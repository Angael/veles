import { recommendedExtraNutrients } from '@/lib/nutrition';
import type { CalorieDashboardDay } from '@/pages/calories/calories.api';
import {
  DEFAULT_MACRO_PERCENTAGES,
  type MacroPercentages,
  macrosFromPercentages,
  percentagesFromMacros,
} from '@/pages/calories/goals/calorieGoalCalculator';
import type {
  NutritionField,
  NutritionValues,
} from '@/pages/calories/logs/useProportionalNutrition';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useShowExtraNutrients } from '../api/user.query';
import { t } from '../i18n';
import { nav } from '../navigation/navigation';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { ErrorText } from '../ui/ErrorText';
import { successFeedback } from '../ui/haptics';
import { Screen } from '../ui/Screen';
import { LoadState } from '../ui/States';
import { Txt } from '../ui/Txt';
import { useDiscardGuard } from '../ui/useDiscardGuard';
import { useToday } from '../useToday';
import { latestWeightQueryOptions, useCalorieDay, useSetGoalMutation } from './dashboard.query';
import { GoalCalculator } from './GoalCalculator';
import { MacroSplit } from './MacroSplit';
import { EMPTY_NUTRITION, NutritionFields, toNutritionInput } from './NutritionFields';

export function GoalsScreen() {
  const today = useToday();
  const { day, error, refetch } = useCalorieDay(today);
  const weight = useQuery(latestWeightQueryOptions);

  return (
    <Screen title={t({ en: 'Calorie goals', pl: 'Cele kaloryczne' })}>
      {day && !weight.isPending ? (
        <GoalsForm goal={day.goal} latestWeightKg={weight.data ?? null} today={today} />
      ) : (
        <LoadState error={error} onRetry={refetch} />
      )}
    </Screen>
  );
}

type GoalsFormProps = {
  goal: CalorieDashboardDay['goal'];
  latestWeightKg: number | null;
  today: string;
};

/** kcal and the macro split set the grams; grams that are typed by hand change the split. */
function GoalsForm({ goal, latestWeightKg, today }: GoalsFormProps) {
  const showExtras = useShowExtraNutrients();
  const mutation = useSetGoalMutation();
  const { markDirty, markSaved } = useDiscardGuard();
  const [values, setValues] = useState<NutritionValues>(() => ({
    ...EMPTY_NUTRITION,
    carbs: goal?.carbs ?? null,
    fat: goal?.fat ?? null,
    fiber: goal?.fiber ?? null,
    kcal: goal?.kcal ?? null,
    protein: goal?.protein ?? null,
    salt: goal?.salt ?? null,
    saturatedFat: goal?.saturatedFat ?? null,
  }));
  const [percentages, setPercentages] = useState(() =>
    percentagesFromMacros(values, DEFAULT_MACRO_PERCENTAGES),
  );

  function setKcal(kcal: number | null, split: MacroPercentages) {
    markDirty();
    setValues((current) => ({
      ...current,
      ...(kcal === null ? { kcal } : macrosFromPercentages(kcal, split)),
    }));
  }

  function change(field: NutritionField, value: number | null) {
    if (field === 'kcal') {
      setKcal(value, percentages);
      return;
    }
    markDirty();
    const next = { ...values, [field]: value };
    setValues(next);
    setPercentages(percentagesFromMacros(next, percentages));
  }

  function save() {
    mutation.mutate(
      { ...toNutritionInput(values), date: today },
      {
        onSuccess: () => {
          successFeedback();
          markSaved();
          nav.toDiary(today);
        },
      },
    );
  }

  return (
    <>
      <GoalCalculator
        initialWeightKg={latestWeightKg}
        onApply={(kcal) => setKcal(kcal, percentages)}
      />
      <MacroSplit
        onChange={(next) => {
          setPercentages(next);
          setKcal(values.kcal, next);
        }}
        percentages={percentages}
      />
      <Card title={t({ en: '3. Review daily targets', pl: '3. Sprawdź dzienne cele' })}>
        <NutritionFields onChange={change} values={values} />
        {showExtras ? (
          <>
            <Txt size={13} tone='muted'>
              {t({
                en: 'Saturated fat and salt are daily maximums. Fiber is a minimum to reach.',
                pl: 'Tłuszcze nasycone i sól to dzienne maksimum. Błonnik to minimum do osiągnięcia.',
              })}
            </Txt>
            <Btn
              disabled={!values.kcal}
              onPress={() => {
                if (!values.kcal) return;
                markDirty();
                setValues({ ...values, ...recommendedExtraNutrients(values.kcal) });
              }}
              size='sm'
              variant='outline'
            >
              {t({ en: 'Use recommended', pl: 'Użyj zalecanych' })}
            </Btn>
          </>
        ) : null}
        {mutation.error ? <ErrorText>{mutation.error.message}</ErrorText> : null}
        <Btn disabled={!values.kcal} loading={mutation.isPending} onPress={save} size='lg'>
          {t({ en: 'Save', pl: 'Zapisz' })}
        </Btn>
      </Card>
    </>
  );
}
