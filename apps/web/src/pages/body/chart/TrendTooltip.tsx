import type { TooltipContentProps } from 'recharts';
import { type BodyMetric, metricColor, metricLabel, metricUnit } from './bodyMetrics';
import css from './TrendChart.module.css';
import { useI18n } from '@/lib/i18n/I18nProvider';

/** One chart row: every metric read at this timestamp, plus the weight trend when weight leads. */
export type ChartRow = { timestamp: number; trend?: number } & Partial<Record<BodyMetric, number>>;

const DIGITS = {
  cm: { maximumFractionDigits: 1 },
  kg: { maximumFractionDigits: 1, minimumFractionDigits: 1 },
};

type TrendTooltipProps = TooltipContentProps & {
  activeMetric: BodyMetric;
  metrics: BodyMetric[];
  rows: ChartRow[];
};

/** Date, the charted metric first, then any other metric read on the same day. */
export function TrendTooltip({ active, activeMetric, label, metrics, rows }: TrendTooltipProps) {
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
        const value = row[metric];

        if (value === undefined) {
          return null;
        }

        return (
          <span
            className={css.tooltipRow}
            data-active={metric === activeMetric ? '' : undefined}
            key={metric}
          >
            <span className={css.dot} style={{ background: metricColor(metric) }} />
            {t(metricLabel(metric))} <strong>{format(metric, value)}</strong>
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
