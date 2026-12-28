import {
  type ActivityLevel,
  estimateMaintenanceKcal,
  type FormulaSex,
} from '@/pages/calories/goals/calorieGoalCalculator';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { t } from '../i18n';
import { space } from '../theme';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { Field } from '../ui/Field';
import { NumberField } from '../ui/NumberField';
import { SelectField } from '../ui/SelectField';
import { Txt } from '../ui/Txt';

const inRange = (value: number | null, min: number, max: number) =>
  value !== null && value >= min && value <= max;

type GoalCalculatorProps = { initialWeightKg: number | null; onApply: (kcal: number) => void };

/** Estimates the kcal that keep the weight, from age, sex, weight, height, and activity. */
export function GoalCalculator({ initialWeightKg, onApply }: GoalCalculatorProps) {
  const [age, setAge] = useState<number | null>(null);
  const [sex, setSex] = useState<FormulaSex | null>(null);
  const [weightKg, setWeightKg] = useState(initialWeightKg);
  const [heightCm, setHeightCm] = useState<number | null>(null);
  const [activity, setActivity] = useState<ActivityLevel | null>(null);
  const ready =
    inRange(age, 18, 120) &&
    inRange(weightKg, 30, 400) &&
    inRange(heightCm, 120, 250) &&
    sex !== null &&
    activity !== null;

  function apply() {
    if (age === null || !sex || weightKg === null || heightCm === null || !activity) return;
    onApply(estimateMaintenanceKcal({ activity, age, heightCm, sex, weightKg }));
  }

  const ageLabel = t({ en: 'Age', pl: 'Wiek' });
  const sexLabel = t({ en: 'Formula sex', pl: 'Płeć we wzorze' });
  const weightLabel = t({ en: 'Weight', pl: 'Waga' });
  const heightLabel = t({ en: 'Height', pl: 'Wzrost' });
  const activityLabel = t({ en: 'Weekly activity', pl: 'Aktywność w tygodniu' });

  return (
    <Card title={t({ en: '1. Estimate maintenance calories', pl: '1. Oszacuj zapotrzebowanie' })}>
      <View style={styles.row}>
        <Field label={ageLabel} style={styles.cell}>
          <NumberField
            digits={0}
            label={ageLabel}
            onChange={setAge}
            placeholder={t({ en: 'Years', pl: 'lat' })}
            steppers={false}
            value={age}
          />
        </Field>
        <Field label={sexLabel} style={styles.cell}>
          <SelectField
            label={sexLabel}
            onChange={setSex}
            options={[
              { label: t({ en: 'Female', pl: 'Dla kobiet' }), value: 'female' },
              { label: t({ en: 'Male', pl: 'Dla mężczyzn' }), value: 'male' },
            ]}
            placeholder={t({ en: 'Choose', pl: 'Wybierz' })}
            value={sex}
          />
        </Field>
      </View>
      <View style={styles.row}>
        <Field label={`${weightLabel} (kg)`} style={styles.cell}>
          <NumberField
            label={weightLabel}
            onChange={setWeightKg}
            placeholder='kg'
            steppers={false}
            value={weightKg}
          />
        </Field>
        <Field label={`${heightLabel} (cm)`} style={styles.cell}>
          <NumberField
            digits={0}
            label={heightLabel}
            onChange={setHeightCm}
            placeholder='cm'
            steppers={false}
            value={heightCm}
          />
        </Field>
      </View>
      <Field label={activityLabel}>
        <SelectField
          label={activityLabel}
          onChange={setActivity}
          options={[
            {
              description: t({ en: 'Mostly seated', pl: 'Głównie siedząco' }),
              label: t({ en: 'Little exercise', pl: 'Mało ruchu' }),
              value: 'sedentary',
            },
            {
              description: t({
                en: 'Exercise 1–3 days a week',
                pl: 'Ćwiczenia 1–3 dni w tygodniu',
              }),
              label: t({ en: 'Light', pl: 'Lekka' }),
              value: 'light',
            },
            {
              description: t({
                en: 'Exercise 3–5 days a week',
                pl: 'Ćwiczenia 3–5 dni w tygodniu',
              }),
              label: t({ en: 'Moderate', pl: 'Umiarkowana' }),
              value: 'moderate',
            },
            {
              description: t({
                en: 'Hard exercise 6–7 days a week',
                pl: 'Intensywne ćwiczenia 6–7 dni w tygodniu',
              }),
              label: t({ en: 'Very active', pl: 'Bardzo wysoka' }),
              value: 'very-active',
            },
          ]}
          placeholder={t({ en: 'Choose activity level', pl: 'Wybierz poziom aktywności' })}
          value={activity}
        />
      </Field>
      <Txt size={13} tone='muted'>
        {t({
          en: 'The equation has only female and male variants, so this choice affects the formula only. Actual needs can vary; compare the estimate with your weight trend for a few weeks.',
          pl: 'Równanie ma tylko wariant dla kobiet i mężczyzn, więc ten wybór wpływa wyłącznie na wzór. Rzeczywiste potrzeby mogą się różnić; porównuj szacunek z trendem wagi przez kilka tygodni.',
        })}
      </Txt>
      <Btn disabled={!ready} onPress={apply} variant='outline'>
        {t({ en: 'Use maintenance estimate', pl: 'Użyj szacunku' })}
      </Btn>
    </Card>
  );
}

const styles = StyleSheet.create({
  cell: { flex: 1 },
  row: { flexDirection: 'row', gap: space.sm },
});
