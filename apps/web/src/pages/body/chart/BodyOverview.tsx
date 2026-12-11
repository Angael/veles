import { TrendingDownIcon, TrendingUpIcon } from 'lucide-react';
import { useMemo } from 'react';
import { CM_DIGITS } from '../measurements/measurementSites';
import css from './BodyOverview.module.css';
import { type BodyMetric, metricLabel, metricUnit } from './bodyMetrics';
import {
  BODY_CHART_RANGE_COOKIE,
  type BodyChartRange,
  getChangeDirection,
  getChartRange,
  getRangeChange,
  getTrend,
  type SeriesPoint,
} from './chartCalculations';
import { MetricPicker } from './MetricPicker';
import { RANGE_OPTIONS, RangePicker } from './RangePicker';
import { TrendChart } from './TrendChart';
import { useCookieState } from './useCookieState';
import { useI18n } from '@/lib/i18n/I18nProvider';

const KG_DIGITS = { maximumFractionDigits: 1, minimumFractionDigits: 1 };

type BodyOverviewProps = {
  initialRange: BodyChartRange;
  metric: BodyMetric;
  onMetricChange: (metric: BodyMetric) => void;
  /** Every metric that has readings, in legend order, oldest reading first. */
  seriesByMetric: Map<BodyMetric, SeriesPoint[]>;
};

/**
 * Headline value and change for the active metric over the picked range, with every tracked
 * metric overlaid on the chart. Weight gets a smoothed trend and weekly pace; tape sites are
 * measured less often, so they show raw readings.
 */
export function BodyOverview({
  initialRange,
  metric,
  onMetricChange,
  seriesByMetric,
}: BodyOverviewProps) {
  const { formatDate, formatNumber, t } = useI18n();
  const [range, setRange] = useCookieState(BODY_CHART_RANGE_COOKIE, initialRange);
  const isWeight = metric === 'weight';
  const unit = metricUnit(metric);
  const digits = isWeight ? KG_DIGITS : CM_DIGITS;
  const series = seriesByMetric.get(metric) ?? [];
  const trend = useMemo(() => (isWeight ? getTrend(series) : undefined), [isWeight, series]);
  const endDate = [...seriesByMetric.values()].reduce((newest, points) => {
    const date = points.at(-1)?.date ?? '';
    return date > newest ? date : newest;
  }, '');
  const visibleByMetric = new Map(
    [...seriesByMetric].map(([key, points]) => [key, getChartRange(points, range, endDate)]),
  );
  const change = getRangeChange(visibleByMetric.get(metric) ?? []);
  const latest = series.at(-1);
  // oxlint-disable-next-line typescript/no-non-null-assertion -- every BodyChartRange has an option.
  const rangeLabel = t(RANGE_OPTIONS.find((option) => option.value === range)!.label);
  const label = t(metricLabel(metric));
  const signed = (value: number) => formatNumber(value, { ...digits, signDisplay: 'exceptZero' });
  const TrendIcon = change && change.change > 0 ? TrendingUpIcon : TrendingDownIcon;

  if (!latest) {
    return null;
  }

  return (
    <section
      aria-label={t({
        en: `${label} over ${rangeLabel.toLowerCase()}`,
        pl: `${label} – ${rangeLabel.toLowerCase()}`,
      })}
      className={css.overview}
    >
      {seriesByMetric.size > 1 ? (
        <MetricPicker
          metrics={[...seriesByMetric.keys()]}
          onChange={onMetricChange}
          value={metric}
        />
      ) : null}

      <div className={css.headline}>
        <div className={css.current}>
          <strong>
            {formatNumber(latest.value, digits)}
            <span className={css.unit}> {unit}</span>
          </strong>
          <span className={css.caption}>
            {formatDate(latest.date, { day: 'numeric', month: 'short', weekday: 'short' })}
          </span>
        </div>

        {change ? (
          <div
            className={css.change}
            data-direction={isWeight ? getChangeDirection(change.change) : 'flat'}
          >
            <strong>
              {change.change === 0 ? null : <TrendIcon aria-hidden='true' />}
              {signed(change.change)} {unit}
            </strong>
            <span className={css.caption}>
              {isWeight
                ? t({
                    en: `${signed(change.perWeek)} kg / week`,
                    pl: `${signed(change.perWeek)} kg / tydz.`,
                  })
                : t({
                    en: `since ${formatDate(change.from, { day: 'numeric', month: 'short' })}`,
                    pl: `od ${formatDate(change.from, { day: 'numeric', month: 'short' })}`,
                  })}
            </span>
          </div>
        ) : null}
      </div>

      <TrendChart
        activeMetric={metric}
        endDate={endDate}
        range={range}
        series={visibleByMetric}
        trend={trend}
      />
      <RangePicker onChange={setRange} value={range} />
    </section>
  );
}
