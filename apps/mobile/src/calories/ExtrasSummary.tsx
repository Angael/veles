import type { CalorieGoal, CalorieTotals } from '@/pages/calories/calories.api';
import { EXTRA_NUTRIENTS, type ExtraNutrient } from '@/lib/nutrition';
import {
  EXTRA_NUTRIENT_FRACTION_DIGITS,
  EXTRA_NUTRIENT_LABELS,
  EXTRA_NUTRIENT_SHORT_LABELS,
} from '@/lib/nutritionLabels';
import { StyleSheet, View } from 'react-native';
import { useShowExtraNutrients } from '../api/user.query';
import { formatNumber, t } from '../i18n';
import { colors, extraNutrientColors, space } from '../theme';
import { Txt } from '../ui/Txt';
import { Meter } from './Meter';

type ExtrasSummaryProps = { goal: CalorieGoal | null; totals: CalorieTotals };

/** Salt, saturated fat, and fiber of the day, smaller than the macros. */
export function ExtrasSummary({ goal, totals }: ExtrasSummaryProps) {
  if (!useShowExtraNutrients()) return null;

  return (
    <View style={styles.row}>
      {EXTRA_NUTRIENTS.map((key) => (
        <ExtraItem goal={goal?.[key] ?? null} key={key} nutrient={key} value={totals[key] ?? 0} />
      ))}
    </View>
  );
}

type ExtraItemProps = { goal: number | null; nutrient: ExtraNutrient; value: number };

function ExtraItem({ goal, nutrient, value }: ExtraItemProps) {
  const color = extraNutrientColors[nutrient];
  const format = (amount: number) =>
    formatNumber(amount, { maximumFractionDigits: EXTRA_NUTRIENT_FRACTION_DIGITS[nutrient] });
  // Fiber is a minimum to reach; the others are maximums, so only they can go over.
  const isMinimum = nutrient === 'fiber';
  const reached = goal !== null && value >= goal;
  const over = goal !== null && value > goal;
  const minimumTone = reached ? 'success' : 'strong';
  const maximumTone = over ? 'danger' : 'strong';

  return (
    <View accessibilityLabel={t(EXTRA_NUTRIENT_LABELS[nutrient])} accessible style={styles.item}>
      <View style={styles.label}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <Txt numberOfLines={1} size={12} style={{ color }} weight='600'>
          {t(EXTRA_NUTRIENT_SHORT_LABELS[nutrient])}
        </Txt>
      </View>
      <Txt numberOfLines={1} size={12} style={styles.value}>
        <Txt size={12} tone={isMinimum ? minimumTone : maximumTone} weight='600'>
          {format(value)}
        </Txt>
        {goal === null ? ' g' : ` / ${isMinimum ? '≥' : ''}${format(goal)} g`}
      </Txt>
      {goal === null ? null : (
        <Meter
          color={color}
          goal={goal}
          size='xs'
          value={isMinimum ? Math.min(value, goal) : value}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  dot: { borderRadius: 3, height: 6, width: 6 },
  item: { flex: 1, gap: 3 },
  label: { alignItems: 'center', flexDirection: 'row', gap: 5 },
  row: {
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: space.sm,
    paddingTop: space.sm,
  },
  value: { color: colors.mutedStrong, fontVariant: ['tabular-nums'] },
});
