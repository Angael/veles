import type { TooltipContentProps } from 'recharts';
import { type BodyMetric, metricColor, metricLabel, metricUnit } from './bodyMetrics';
import { estimateAtDate, type SeriesPoint } from './chartCalculations';
import css from './TrendChart.module.css';
import { useI18n } from '@/lib/i18n/I18nProvider';

/** One chart row: every metric read on this date, plus the weight trend when weight leads. */
export type ChartRow = { date: string; timestamp: number; trend?: number } & Partial<
  Record<BodyMetric, number>
>;

const DIGITS = {
  cm: { maximumFractionDigits: 1 },
  kg: { maximumFractionDigits: 1, minimumFractionDigits: 1 },
};

type TrendTooltipProps = TooltipContentProps & {
  activeMetric: BodyMetric;
  allSeries: Map<BodyMetric, SeriesPoint[]>;
  metrics: BodyMetric[];
  rows: ChartRow[];
};

/**
 * Date, the leading metric first, then every other charted metric. Metrics not read that day show
 * an estimate from the nearest readings, greyed and marked with `~`.
 */
export function TrendTooltip(props: TrendTooltipProps) {
  const { active, activeMetric, allSeries, label, metrics, rows } = props;
  const { formatDate, formatNumber, t } = useI18n();
  const row = rows.find((entry) => entry.timestamp === Number(label));

  if (!active || !row) {
    return null;
  }

  const format = (metric: BodyMetric, value: number) =>
    `${formatNumber(value, DIGITS[metricUnit(metric)])} ${metricUnit(metric)}`;
  const shown = [activeMetric, ...metrics.filter((metric) => metric !== activeMetric)];

  return (
    <div className={css.tooltip}>
      <span className={css.tooltipDate}>
        {formatDate(new Date(row.timestamp), { day: 'numeric', month: 'short' })}
      </span>
      {shown.map((metric) => {
        const measured = row[metric];
        const value = measured ?? estimateAtDate(allSeries.get(metric) ?? [], row.date);

        if (value === undefined) {
          return null;
        }

        return (
          <span
            className={css.tooltipRow}
            data-active={metric === activeMetric ? '' : undefined}
            data-estimated={measured === undefined ? '' : undefined}
            key={metric}
          >
            <span className={css.dot} style={{ background: metricColor(metric) }} />
            {t(metricLabel(metric))}{' '}
            <strong>
              {measured === undefined ? '~' : null}
              {format(metric, value)}
            </strong>
          </span>
        );
      })}
      {row.trend === undefined ? null : (
        <span className={css.tooltipTrend}>
          {t({ en: 'Trend', pl: 'Trend' })} {format(activeMetric, row.trend)}
        </span>
      )}
    </div>
  );
}
