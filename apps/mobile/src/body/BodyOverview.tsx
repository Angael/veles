import TrendingDownIcon from 'lucide-react-native/icons/trending-down';
import TrendingUpIcon from 'lucide-react-native/icons/trending-up';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  BODY_CHART_RANGES,
  type BodyChartRange,
  getChangeDirection,
  getChartRange,
  getRangeChange,
  getTrend,
  type SeriesPoint,
} from '@/pages/body/chart/chartCalculations';
import { jsonFile } from '../api/jsonFile';
import { formatDate, formatNumber, t } from '../i18n';
import { colors, radius, space } from '../theme';
import { Chip } from '../ui/Chip';
import { Segmented } from '../ui/Segmented';
import { Txt } from '../ui/Txt';
import {
  type BodyChartView,
  type BodyMetric,
  formatChange,
  metricColors,
  metricDigits,
  metricLabel,
  metricUnit,
} from './bodyMetrics';
import { TrendChart } from './TrendChart';

const rangeLabels: Record<BodyChartRange, string> = {
  '1m': '1M',
  '3m': '3M',
  '6m': '6M',
  '1y': t({ en: '1Y', pl: '1R' }),
  '2y': t({ en: '2Y', pl: '2L' }),
  '3y': t({ en: '3Y', pl: '3L' }),
  all: t({ en: 'All', pl: 'Całość' }),
};

const settingsFile = jsonFile('body-chart.json');
type ChartSettings = { range: BodyChartRange; view: BodyChartView };

function readSettings(): ChartSettings {
  const saved = settingsFile.read() as Partial<ChartSettings> | null;
  return { range: saved?.range ?? '1m', view: saved?.view ?? 'all' };
}

type BodyOverviewProps = {
  /** Every metric that has readings, weight first, oldest reading first. */
  seriesByMetric: Map<BodyMetric, SeriesPoint[]>;
};

/**
 * Newest value and its change over the picked range, then the chart. "All" shows every metric behind
 * the first one; one metric alone gets the whole chart. The choice is remembered.
 */
export function BodyOverview({ seriesByMetric }: BodyOverviewProps) {
  const [settings, setSettings] = useState(readSettings);
  const { range } = settings;
  const metrics = [...seriesByMetric.keys()];
  // A remembered metric without readings any more falls back to everything.
  const view = settings.view !== 'all' && seriesByMetric.has(settings.view) ? settings.view : 'all';
  const metric = view === 'all' ? (metrics[0] ?? 'weight') : view;
  const isWeight = metric === 'weight';
  const series = seriesByMetric.get(metric);
  const latest = series?.at(-1);

  const { endDate, trend, visible } = chartData(seriesByMetric, view, metric, range);

  function change(next: Partial<ChartSettings>) {
    const merged = { ...settings, ...next };
    setSettings(merged);
    settingsFile.write(merged);
  }

  if (!latest) return null;
  const rangeChange = getRangeChange(visible.get(metric) ?? []);
  const direction = isWeight ? getChangeDirection(rangeChange?.change) : 'flat';
  const TrendIcon = rangeChange && rangeChange.change > 0 ? TrendingUpIcon : TrendingDownIcon;
  const changeColor = direction === 'down' ? colors.success : colors.text;

  return (
    <View style={styles.overview}>
      {metrics.length > 1 ? (
        <ScrollView
          contentContainerStyle={styles.chips}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipRow}
        >
          <Chip active={view === 'all'} onPress={() => change({ view: 'all' })}>
            {t({ en: 'All', pl: 'Wszystko' })}
          </Chip>
          {metrics.map((key) => (
            <Chip
              active={view === key}
              dot={metricColors[key]}
              key={key}
              onPress={() => change({ view: key })}
            >
              {metricLabel(key)}
            </Chip>
          ))}
        </ScrollView>
      ) : null}

      <View style={styles.headline}>
        <View>
          <Txt size={34} style={styles.numbers} tone='strong' weight='700'>
            {formatNumber(latest.value, metricDigits(metric))}
            <Txt size={18} tone='muted' weight='500'>
              {' '}
              {metricUnit(metric)}
            </Txt>
          </Txt>
          <Txt size={13} tone='muted'>
            {formatDate(latest.date, { day: 'numeric', month: 'short', weekday: 'short' })}
          </Txt>
        </View>
        {rangeChange ? (
          <View style={styles.change}>
            <View style={[styles.pill, direction === 'down' ? styles.pillDown : null]}>
              {rangeChange.change === 0 ? null : <TrendIcon color={changeColor} size={16} />}
              <Txt style={[styles.numbers, { color: changeColor }]} weight='600'>
                {formatChange(metric, rangeChange.change)} {metricUnit(metric)}
              </Txt>
            </View>
            <Txt size={13} tone='muted'>
              {isWeight
                ? t({
                    en: `${formatChange(metric, rangeChange.perWeek)} kg / week`,
                    pl: `${formatChange(metric, rangeChange.perWeek)} kg / tydz.`,
                  })
                : t({
                    en: `since ${formatDate(rangeChange.from, { day: 'numeric', month: 'short' })}`,
                    pl: `od ${formatDate(rangeChange.from, { day: 'numeric', month: 'short' })}`,
                  })}
            </Txt>
          </View>
        ) : null}
      </View>

      <TrendChart
        activeMetric={metric}
        allSeries={seriesByMetric}
        endDate={endDate}
        range={range}
        series={visible}
        trend={trend}
      />
      <Segmented
        label={t({ en: 'Chart time range', pl: 'Zakres czasu wykresu' })}
        onChange={(value) => change({ range: value })}
        options={BODY_CHART_RANGES.map((value) => ({ label: rangeLabels[value], value }))}
        value={range}
      />
    </View>
  );
}

/** Readings inside the picked range, and the smoothed trend when weight leads. */
function chartData(
  seriesByMetric: Map<BodyMetric, SeriesPoint[]>,
  view: BodyChartView,
  metric: BodyMetric,
  range: BodyChartRange,
) {
  const endDate = [...seriesByMetric.values()]
    .map((points) => points.at(-1)?.date ?? '')
    .reduce((a, b) => (a > b ? a : b), '');
  const weights = metric === 'weight' ? seriesByMetric.get('weight') : undefined;

  return {
    endDate,
    trend: weights ? getTrend(weights) : undefined,
    visible: new Map(
      [...seriesByMetric]
        .filter(([key]) => view === 'all' || key === view)
        .map(([key, points]) => [key, getChartRange(points, range, endDate)] as const),
    ),
  };
}

const styles = StyleSheet.create({
  change: { alignItems: 'flex-end', gap: 4 },
  chipRow: { flexGrow: 0, marginHorizontal: -space.sm },
  chips: { gap: space.xs, paddingHorizontal: space.sm },
  headline: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  numbers: { fontVariant: ['tabular-nums'] },
  overview: { gap: space.sm },
  pill: {
    alignItems: 'center',
    backgroundColor: 'rgba(153, 165, 177, 0.14)',
    borderRadius: radius.pill,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  pillDown: { backgroundColor: colors.successSurface },
});
