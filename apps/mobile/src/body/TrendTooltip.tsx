import { StyleSheet, View } from 'react-native';
import { estimateAtDate, type SeriesPoint } from '@/pages/body/chart/chartCalculations';
import { formatDate, t } from '../i18n';
import { colors, radius } from '../theme';
import { Txt } from '../ui/Txt';
import { type BodyMetric, formatMetric, metricColors, metricLabel } from './bodyMetrics';

type TrendTooltipProps = {
  activeMetric: BodyMetric;
  allSeries: Map<BodyMetric, SeriesPoint[]>;
  metrics: BodyMetric[];
  row: { date: string; trend?: number } & Partial<Record<BodyMetric, number>>;
  /** The side away from the finger. */
  side: 'left' | 'right';
};

/** Values of one day, the leading metric first. A `~` marks an estimate from the nearest readings. */
export function TrendTooltip({ activeMetric, allSeries, metrics, row, side }: TrendTooltipProps) {
  const shown = [activeMetric, ...metrics.filter((metric) => metric !== activeMetric)];

  return (
    <View
      pointerEvents='none'
      style={[styles.tooltip, side === 'left' ? styles.left : styles.right]}
    >
      <Txt size={12} tone='muted'>
        {formatDate(row.date, { day: 'numeric', month: 'short', weekday: 'short' })}
      </Txt>
      {shown.map((metric) => {
        const measured = row[metric];
        const value = measured ?? estimateAtDate(allSeries.get(metric) ?? [], row.date);
        if (value === undefined) return null;
        const estimated = measured === undefined;

        return (
          <View key={metric} style={[styles.row, estimated ? styles.estimated : null]}>
            <View style={[styles.dot, { backgroundColor: metricColors[metric] }]} />
            <Txt size={13} style={styles.label}>
              {metricLabel(metric)}
            </Txt>
            <Txt size={13} tone='strong' weight='600'>
              {estimated ? '~' : ''}
              {formatMetric(metric, value)}
            </Txt>
          </View>
        );
      })}
      {row.trend === undefined ? null : (
        <Txt size={12} tone='muted'>
          {t({ en: 'Trend', pl: 'Trend' })} {formatMetric(activeMetric, row.trend)}
        </Txt>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  dot: { borderRadius: 4, height: 8, width: 8 },
  estimated: { opacity: 0.62 },
  label: { flex: 1 },
  left: { left: 54 },
  right: { right: 4 },
  row: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  tooltip: {
    backgroundColor: 'rgba(13, 16, 21, 0.96)',
    borderColor: colors.borderStrong,
    borderRadius: radius.sm,
    borderWidth: 1,
    gap: 3,
    minWidth: 150,
    paddingHorizontal: 10,
    paddingVertical: 8,
    position: 'absolute',
    top: 0,
  },
});
