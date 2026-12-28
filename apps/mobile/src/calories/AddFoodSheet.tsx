import type { CalorieFood } from '@/pages/calories/calories.api';
import { foodProductNames } from '@/pages/calories/calorieHelpers';
import { type FoodUnitShortcut, foodUnitAmountText } from '@/pages/calories/foodUnits';
import { extraNutrientsPer100gAt } from '@/lib/nutrition';
import { useQuery } from '@tanstack/react-query';
import PencilIcon from 'lucide-react-native/icons/pencil';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { formatWhole, t } from '../i18n';
import { nav } from '../navigation/navigation';
import { colors, radius, space } from '../theme';
import { Btn } from '../ui/Btn';
import { DateField } from '../ui/DateField';
import { ErrorText } from '../ui/ErrorText';
import { Field } from '../ui/Field';
import { successFeedback, tick } from '../ui/haptics';
import { NumberField } from '../ui/NumberField';
import { Sheet } from '../ui/Sheet';
import { LoadState } from '../ui/States';
import { closeAddFood, useAddFoodState } from './addFood';
import { useCalorieDay } from './dashboard.query';
import { useRecordFoodMutation } from './foodLogs.query';
import { FoodRow } from './FoodRow';
import { foodQueryOptions } from './foods.query';
import { GoalPreview } from './GoalPreview';

const UNIT_SHORTCUTS: FoodUnitShortcut[] = [0.5, 1, 2];

/** Asks how much of a product was eaten. It is drawn once, above all screens. */
export function AddFoodSheet() {
  const state = useAddFoodState();
  const { data, error, refetch } = useQuery({
    ...foodQueryOptions(state?.foodId ?? ''),
    enabled: state !== null,
  });

  return (
    <Sheet
      onClose={closeAddFood}
      open={state !== null}
      title={t({ en: 'Add food', pl: 'Dodaj jedzenie' })}
    >
      {state && data ? <AddFoodForm food={data} initialDate={state.date} key={data.id} /> : null}
      {state && !data ? <LoadState error={error} onRetry={refetch} /> : null}
    </Sheet>
  );
}

const atGrams = (per100g: number | null, grams: number) =>
  Math.round(((per100g ?? 0) * grams) / 100);

function AddFoodForm({ food, initialDate }: { food: CalorieFood; initialDate: string }) {
  const unitGrams = food.productSizeGrams;
  const [date, setDate] = useState(initialDate);
  const [grams, setGrams] = useState<number | null>(Math.round(unitGrams ?? 100));
  const mutation = useRecordFoodMutation();
  const { day, isPending } = useCalorieDay(date);
  const amount = grams ?? 0;
  const kcal = atGrams(food.kcalPer100g, amount);

  function save() {
    if (amount < 1 || mutation.isPending) return;
    mutation.mutate(
      { date, grams: amount, productId: food.id },
      {
        onSuccess: () => {
          successFeedback();
          closeAddFood();
          nav.toDiary(date);
        },
      },
    );
  }

  return (
    <>
      <View style={styles.food}>
        <FoodRow
          action={
            <Btn
              icon={PencilIcon}
              label={t({ en: `Edit ${food.name}`, pl: `Edytuj: ${food.name}` })}
              onPress={() => {
                closeAddFood();
                nav.open('EditFood', { addToDate: date, foodId: food.id });
              }}
              size='sm'
              variant='ghost'
            />
          }
          carbs={atGrams(food.carbsPer100g, amount)}
          category={food.category}
          extras={extraNutrientsPer100gAt(food, amount)}
          fat={atGrams(food.fatPer100g, amount)}
          imageUrl={food.imageUrl}
          kcal={kcal}
          name={t(foodProductNames(food))}
          protein={atGrams(food.proteinPer100g, amount)}
        />
      </View>
      {unitGrams ? (
        <Field label={`${t(foodUnitAmountText(food.unit, 1))} (${formatWhole(unitGrams)} g)`}>
          <View style={styles.units}>
            {UNIT_SHORTCUTS.map((units) => {
              const unitAmount = Math.round(unitGrams * units);
              return (
                <Btn
                  key={units}
                  onPress={() => {
                    tick();
                    setGrams(unitAmount);
                  }}
                  size='sm'
                  style={styles.unit}
                  variant={grams === unitAmount ? 'main' : 'outline'}
                >
                  {t(foodUnitAmountText(food.unit, units))}
                </Btn>
              );
            })}
          </View>
        </Field>
      ) : null}
      <Field label={t({ en: 'Amount eaten (g)', pl: 'Zjedzona ilość (g)' })}>
        <NumberField
          autoFocus
          digits={0}
          label={t({ en: 'Amount eaten (g)', pl: 'Zjedzona ilość (g)' })}
          onChange={setGrams}
          onSubmit={save}
          step={5}
          value={grams}
        />
      </Field>
      <Field label={t({ en: 'Date', pl: 'Data' })}>
        <DateField onChange={setDate} value={date} />
      </Field>
      <GoalPreview
        consumedKcal={Math.max(0, day?.totals.kcal ?? 0)}
        foodKcal={kcal}
        goalKcal={day?.goal?.kcal ?? null}
        pending={isPending}
      />
      {mutation.error ? <ErrorText>{mutation.error.message}</ErrorText> : null}
      <Btn disabled={amount < 1} loading={mutation.isPending} onPress={save} size='lg'>
        {t({ en: 'Add to diary', pl: 'Dodaj do dziennika' })}
      </Btn>
    </>
  );
}

const styles = StyleSheet.create({
  food: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  unit: { flex: 1, paddingHorizontal: 4 },
  units: { flexDirection: 'row', gap: space.xs },
});
