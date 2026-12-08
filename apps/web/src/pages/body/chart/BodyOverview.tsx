import type { BodyMeasurementSite } from '@veles/db/schema';
import { TrendingDownIcon, TrendingUpIcon } from 'lucide-react';
import { useMemo } from 'react';
import { CM_DIGITS, MEASUREMENT_SITES } from '../measurements/measurementSites';
import css from './BodyOverview.module.css';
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

export type BodyMetric = 'weight' | BodyMeasurementSite;

const KG_DIGITS = { maximumFractionDigits: 1, minimumFractionDigits: 1 };

type BodyOverviewProps = {
  initialRange: BodyChartRange;
  metric: BodyMetric;
  /** Metrics that have readings, in picker order. */
  metrics: BodyMetric[];
  onMetricChange: (metric: BodyMetric) => void;
  series: SeriesPoint[];
};

/**
 * Headline value, the change over the picked range, and the chart for one metric. Weight gets a
 * smoothed trend and weekly pace; tape sites are measured less often, so they show raw readings.
 */
export function BodyOverview({
  initialRange,
  metric,
  metrics,
  onMetricChange,
  series,
}: BodyOverviewProps) {
  const { formatDate, formatNumber, t } = useI18n();
  const [range, setRange] = useCookieState(BODY_CHART_RANGE_COOKIE, initialRange);
  const isWeight = metric === 'weight';
  const unit = isWeight ? 'kg' : 'cm';
  const digits = isWeight ? KG_DIGITS : CM_DIGITS;
  const trend = useMemo(() => (isWeight ? getTrend(series) : undefined), [isWeight, series]);
  const visibleEntries = getChartRange(series, range);
  const change = getRangeChange(visibleEntries);
  const latest = series.at(-1);
  // oxlint-disable-next-line typescript/no-non-null-assertion -- every BodyChartRange has an option.
  const rangeLabel = t(RANGE_OPTIONS.find((option) => option.value === range)!.label);
  const metricLabel = isWeight
    ? t({ en: 'Weight', pl: 'Waga' })
    : t(MEASUREMENT_SITES[metric].label);
  const signed = (value: number) => formatNumber(value, { ...digits, signDisplay: 'exceptZero' });
  const TrendIcon = change && change.change > 0 ? TrendingUpIcon : TrendingDownIcon;

  if (!latest) {
    return null;
  }

  return (
    <section
      aria-label={t({
        en: `${metricLabel} over ${rangeLabel.toLowerCase()}`,
        pl: `${metricLabel} – ${rangeLabel.toLowerCase()}`,
      })}
      className={css.overview}
    >
      {metrics.length > 1 ? (
        <MetricPicker metrics={metrics} onChange={onMetricChange} value={metric} />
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

      <TrendChart range={range} trend={trend} unit={unit} visibleEntries={visibleEntries} />
      <RangePicker onChange={setRange} value={range} />
    </section>
  );
}
