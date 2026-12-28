import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatDate, formatNumber, t } from '../i18n';
import { colors } from '../theme';
import { WeightChart } from './WeightChart';
import { getChange, getTrend, inRange, type Range, RANGES, type WeightPoint } from './weightTrend';

const KG_DIGITS = { maximumFractionDigits: 1, minimumFractionDigits: 1 };
const RANGE_LABELS: Record<Range, { en: string; pl: string }> = {
  '1m': { en: '1 mo', pl: '1 mies.' },
  '3m': { en: '3 mo', pl: '3 mies.' },
  '1y': { en: '1 yr', pl: '1 rok' },
  all: { en: 'All', pl: 'Całość' },
};

/** Newest weight, change over the picked range, and the chart. */
export function WeightOverview({ points }: { points: WeightPoint[] }) {
  const [range, setRange] = useState<Range>('3m');
  // The trend needs the older readings too, so it is cut to the range afterwards.
  const trend = useMemo(() => getTrend(points), [points]);
  const visible = inRange(points, range);
  const change = getChange(visible);
  const latest = points.at(-1);
  if (!latest) return null;

  return (
    <View style={styles.card}>
      <View style={styles.headline}>
        <View>
          <Text style={styles.weight}>{formatNumber(latest.kg, KG_DIGITS)} kg</Text>
          <Text style={styles.caption}>
            {formatDate(latest.date, { day: 'numeric', month: 'short', weekday: 'short' })}
          </Text>
        </View>
        {change ? (
          <View style={styles.change}>
            <Text style={[styles.changeValue, change.kg < 0 ? styles.down : null]}>
              {signed(change.kg)} kg
            </Text>
            <Text style={styles.caption}>
              {signed(change.perWeek)} {t({ en: 'kg / week', pl: 'kg / tydz.' })}
            </Text>
          </View>
        ) : null}
      </View>
      <WeightChart points={visible} trend={inRange(trend, range)} />
      <View style={styles.ranges}>
        {RANGES.map((option) => (
          <Pressable
            accessibilityRole='button'
            accessibilityState={{ selected: option === range }}
            android_ripple={{ color: colors.ripple }}
            key={option}
            onPress={() => setRange(option)}
            style={[styles.range, option === range ? styles.rangeSelected : null]}
          >
            <Text style={option === range ? styles.rangeTextSelected : styles.rangeText}>
              {t(RANGE_LABELS[option])}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function signed(value: number) {
  return formatNumber(value, { ...KG_DIGITS, signDisplay: 'exceptZero' });
}

const styles = StyleSheet.create({
  caption: { color: colors.muted, fontSize: 14 },
  card: { backgroundColor: colors.surface, borderRadius: 24, gap: 16, padding: 16 },
  change: { alignItems: 'flex-end' },
  changeValue: { color: colors.text, fontSize: 20, fontWeight: '600' },
  down: { color: colors.success },
  headline: { alignItems: 'flex-end', flexDirection: 'row', justifyContent: 'space-between' },
  range: {
    alignItems: 'center',
    borderRadius: 12,
    flex: 1,
    justifyContent: 'center',
    minHeight: 44,
    overflow: 'hidden',
  },
  rangeSelected: { backgroundColor: colors.surfaceRaised },
  rangeText: { color: colors.muted, fontSize: 14 },
  rangeTextSelected: { color: colors.textStrong, fontSize: 14, fontWeight: '600' },
  ranges: { flexDirection: 'row', gap: 4 },
  weight: { color: colors.textStrong, fontSize: 34, fontWeight: '700' },
});
