import type {
  NutritionField,
  NutritionValues,
} from '@/pages/calories/logs/useProportionalNutrition';
import { EXTRA_NUTRIENTS } from '@/lib/nutrition';
import { EXTRA_NUTRIENT_FRACTION_DIGITS, EXTRA_NUTRIENT_LABELS } from '@/lib/nutritionLabels';
import { useRef } from 'react';
import { StyleSheet, type TextInputInstance, View } from 'react-native';
import { useShowExtraNutrients } from '../api/user.query';
import { t } from '../i18n';
import { colors, extraNutrientColors, radius, space } from '../theme';
import { Field } from '../ui/Field';
import { NumberField } from '../ui/NumberField';
import { Txt } from '../ui/Txt';
import type { NutritionInput } from './foodLogs.query';
import { MACROS } from './macros';

export const EMPTY_NUTRITION: NutritionValues = {
  carbs: null,
  fat: null,
  fiber: null,
  kcal: null,
  protein: null,
  salt: null,
  saturatedFat: null,
};

/** The values as the server wants them: a field that is empty is left out. */
export function toNutritionInput(values: NutritionValues): NutritionInput {
  return {
    carbs: values.carbs ?? undefined,
    fat: values.fat ?? undefined,
    fiber: values.fiber ?? undefined,
    kcal: values.kcal ?? 0,
    protein: values.protein ?? undefined,
    salt: values.salt ?? undefined,
    saturatedFat: values.saturatedFat ?? undefined,
  };
}

type NutritionFieldsProps = {
  /** Opens the keyboard for kcal at once. */
  autoFocus?: boolean;
  onChange: (field: NutritionField, value: number | null) => void;
  /** Values are for 100 g of the product, not for an eaten amount. */
  per100g?: boolean;
  values: NutritionValues;
};

/**
 * kcal, then protein, fat, and carbs, then the extra nutrients. "Next" on the keyboard goes through
 * all of them, so a nutrition label can be copied from top to bottom.
 */
export function NutritionFields({
  autoFocus,
  onChange,
  per100g = false,
  values,
}: NutritionFieldsProps) {
  const showExtras = useShowExtraNutrients();
  const inputs = useRef(new Map<NutritionField, TextInputInstance>());
  const order: NutritionField[] = [
    'kcal',
    ...MACROS.map(({ key }) => key),
    ...(showExtras ? EXTRA_NUTRIENTS : []),
  ];

  const inputProps = (field: NutritionField) => {
    const next = order[order.indexOf(field) + 1];
    return {
      onChange: (value: number | null) => onChange(field, value),
      onSubmit: next ? () => inputs.current.get(next)?.focus() : undefined,
      ref: (input: TextInputInstance | null) => {
        if (input) inputs.current.set(field, input);
        else inputs.current.delete(field);
      },
      value: values[field],
    };
  };
  const kcalLabel = per100g ? 'kcal / 100 g' : 'kcal';

  return (
    <View style={styles.root}>
      <Field label={kcalLabel} required>
        <NumberField
          {...inputProps('kcal')}
          autoFocus={autoFocus}
          digits={0}
          label={kcalLabel}
          step={10}
        />
      </Field>
      <View style={styles.row}>
        {MACROS.map(({ color, key, label }) => (
          <Field dot={color} key={key} label={label} style={styles.cell}>
            <NumberField
              {...inputProps(key)}
              digits={per100g ? 1 : 0}
              label={label}
              placeholder='g'
              steppers={false}
            />
          </Field>
        ))}
      </View>
      {showExtras ? (
        <View style={styles.extras}>
          <Txt size={13} tone='muted'>
            {per100g
              ? t({ en: 'More nutrients (g / 100 g)', pl: 'Inne składniki (g / 100 g)' })
              : t({ en: 'More nutrients (g)', pl: 'Inne składniki (g)' })}
          </Txt>
          <View style={styles.row}>
            {EXTRA_NUTRIENTS.map((key) => (
              <Field
                dot={extraNutrientColors[key]}
                key={key}
                label={
                  key === 'saturatedFat'
                    ? t({ en: 'Sat. fat', pl: 'Nasycone' })
                    : t(EXTRA_NUTRIENT_LABELS[key])
                }
                style={styles.cell}
              >
                <NumberField
                  {...inputProps(key)}
                  digits={per100g ? 2 : EXTRA_NUTRIENT_FRACTION_DIGITS[key]}
                  label={t(EXTRA_NUTRIENT_LABELS[key])}
                  placeholder='g'
                  size='sm'
                  steppers={false}
                />
              </Field>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  cell: { flex: 1 },
  extras: {
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    borderStyle: 'dashed',
    borderWidth: 1,
    gap: space.xs,
    padding: space.sm,
  },
  root: { gap: space.md },
  row: { flexDirection: 'row', gap: space.xs },
});
