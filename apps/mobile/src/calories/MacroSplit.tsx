import {
  macroPercentageTotal,
  type MacroPercentages,
} from '@/pages/calories/goals/calorieGoalCalculator';
import { StyleSheet, View } from 'react-native';
import { formatNumber, t } from '../i18n';
import { space } from '../theme';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { Field } from '../ui/Field';
import { NumberField } from '../ui/NumberField';
import { Txt } from '../ui/Txt';
import { MACROS } from './macros';

const PRESETS = [
  { label: { en: 'Balanced', pl: 'Zbalansowany' }, values: { carbs: 45, fat: 30, protein: 25 } },
  {
    label: { en: 'Higher protein', pl: 'Więcej białka' },
    values: { carbs: 40, fat: 30, protein: 30 },
  },
  {
    label: { en: 'Lower carb', pl: 'Mniej węglowodanów' },
    values: { carbs: 30, fat: 40, protein: 30 },
  },
];

type MacroSplitProps = {
  onChange: (percentages: MacroPercentages) => void;
  percentages: MacroPercentages;
};

/** Divides the kcal between protein, fat, and carbs, with ready splits to start from. */
export function MacroSplit({ onChange, percentages }: MacroSplitProps) {
  const total = macroPercentageTotal(percentages);
  const valid = Math.abs(total - 100) < 0.5;

  return (
    <Card title={t({ en: '2. Split calories into macros', pl: '2. Podziel kalorie na makro' })}>
      <View style={styles.presets}>
        {PRESETS.map(({ label, values }) => {
          const selected = MACROS.every(({ key }) => values[key] === percentages[key]);
          return (
            <Btn
              key={label.en}
              onPress={() => onChange(values)}
              size='sm'
              variant={selected ? 'main' : 'outline'}
            >
              {t(label)}
            </Btn>
          );
        })}
      </View>
      <View style={styles.row}>
        {MACROS.map(({ color, key, label }) => (
          <Field dot={color} key={key} label={label} style={styles.cell}>
            <NumberField
              digits={0}
              label={`${label} (%)`}
              max={100}
              onChange={(value) => onChange({ ...percentages, [key]: value ?? 0 })}
              steppers={false}
              suffix='%'
              value={percentages[key]}
            />
          </Field>
        ))}
      </View>
      <Txt accessibilityLiveRegion='polite' size={14} tone={valid ? 'success' : 'danger'}>
        {`${t({ en: 'Total', pl: 'Suma' })}: ${formatNumber(total, { maximumFractionDigits: 0 })}%${
          valid ? '' : t({ en: ' — adjust to 100%', pl: ' — popraw do 100%' })
        }`}
      </Txt>
    </Card>
  );
}

const styles = StyleSheet.create({
  cell: { flex: 1 },
  presets: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  row: { flexDirection: 'row', gap: space.xs },
});
