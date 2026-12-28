import { memo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import type { BodyHistoryDay } from '@/pages/body/bodyHistoryDays';
import { formatDate, formatNumber } from '../i18n';
import { colors } from '../theme';

const KG_DIGITS = { maximumFractionDigits: 1, minimumFractionDigits: 1 };

type WeightHistoryRowProps = { day: BodyHistoryDay; onSelect: (date: string) => void };

/** One weigh-in; a tap opens that day in the entry card. */
export const WeightHistoryRow = memo(function WeightHistoryRow({
  day,
  onSelect,
}: WeightHistoryRowProps) {
  const change = day.weightChange;

  return (
    <Pressable
      accessibilityRole='button'
      android_ripple={{ color: colors.ripple }}
      onPress={() => onSelect(day.date)}
      style={styles.row}
    >
      <Text style={styles.date}>
        {formatDate(day.date, {
          day: 'numeric',
          month: 'short',
          weekday: 'short',
          year: 'numeric',
        })}
      </Text>
      <Text style={styles.weight}>
        {day.weightKg === null ? '' : `${formatNumber(day.weightKg, KG_DIGITS)} kg`}
      </Text>
      <Text style={[styles.change, change !== undefined && change < 0 ? styles.down : null]}>
        {change === undefined
          ? ''
          : formatNumber(change, { ...KG_DIGITS, signDisplay: 'exceptZero' })}
      </Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  change: { color: colors.muted, fontSize: 14, textAlign: 'right', width: 52 },
  date: { color: colors.muted, flex: 1, fontSize: 15 },
  down: { color: colors.success },
  row: {
    alignItems: 'center',
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    minHeight: 52,
    paddingHorizontal: 8,
  },
  weight: { color: colors.text, fontSize: 16, fontWeight: '600' },
});
