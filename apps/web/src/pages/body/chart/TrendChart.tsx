import { ClientOnly } from '@tanstack/react-router';
import { parseISO, subMonths } from 'date-fns';
import { useState } from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  type TooltipContentProps,
  XAxis,
  YAxis,
} from 'recharts';
import { Skeleton } from '@/components/ui/skeleton/Skeleton';
import css from './TrendChart.module.css';
import {
  BODY_CHART_RANGE_MONTHS,
  type BodyChartRange,
  getValueAtDate,
  type SeriesPoint,
} from './chartCalculations';
import { useI18n } from '@/lib/i18n/I18nProvider';

type TrendChartProps = {
  /** Smoothed trend over all entries, looked up by date for the visible points; omit for raw only. */
  trend?: SeriesPoint[];
  range: BodyChartRange;
  unit: 'cm' | 'kg';
  visibleEntries: SeriesPoint[];
};

type ChartPoint = { timestamp: number; trend?: number; value: number };

const DIGITS = {
  cm: { maximumFractionDigits: 1 },
  kg: { maximumFractionDigits: 1, minimumFractionDigits: 1 },
};
const DAY_IN_MS = 24 * 60 * 60 * 1_000;
const YEAR_IN_MS = 365 * DAY_IN_MS;
const MAX_X_TICKS = 6;
const SHORT_TICK_SPACING = 64;
const LONG_TICK_SPACING = 80;
const X_AXIS_INSET = 80;

/** Creates width-limited ticks instead of relying on Recharts' browser text measurement. */
function getXAxisTicks(domain: [number, number], chartWidth: number, usesLongRangeTicks: boolean) {
  const availableWidth = Math.max(0, chartWidth - X_AXIS_INSET);
  const tickSpacing = usesLongRangeTicks ? LONG_TICK_SPACING : SHORT_TICK_SPACING;
  const tickCount = Math.max(
    2,
    Math.min(MAX_X_TICKS, Math.floor(availableWidth / tickSpacing) + 1),
  );
  const step = (domain[1] - domain[0]) / (tickCount - 1);

  return Array.from({ length: tickCount }, (_, index) => domain[0] + step * index);
}

function TrendTooltip({
  active,
  label,
  points,
  unit,
}: TooltipContentProps & { points: ChartPoint[]; unit: TrendChartProps['unit'] }) {
  const { formatDate, formatNumber, t } = useI18n();
  const point = points.find((entry) => entry.timestamp === Number(label));

  if (!active || !point) {
    return null;
  }

  const format = (value: number) => `${formatNumber(value, DIGITS[unit])} ${unit}`;

  return (
    <div className={css.tooltip}>
      <span className={css.tooltipDate}>
        {formatDate(new Date(point.timestamp), { day: 'numeric', month: 'short' })}
      </span>
      <strong>{format(point.value)}</strong>
      {point.trend === undefined ? null : (
        <span className={css.tooltipTrend}>
          {t({ en: 'Trend', pl: 'Trend' })} {format(point.trend)}
        </span>
      )}
    </div>
  );
}

/** Readings over the picked range; weight adds a smoothed trend, sparse tape readings show dots. */
export function TrendChart({ range, trend, unit, visibleEntries }: TrendChartProps) {
  const { formatDate, formatNumber } = useI18n();
  const [chartWidth, setChartWidth] = useState(0);
  const chartEntries: ChartPoint[] = visibleEntries.map((entry) => ({
    timestamp: parseISO(entry.date).getTime(),
    trend: trend ? getValueAtDate(trend, entry.date) : undefined,
    value: entry.value,
  }));
  const values = chartEntries.flatMap((entry) => [entry.value, entry.trend ?? entry.value]);
  const domain = [Math.floor(Math.min(...values)), Math.ceil(Math.max(...values))];
  const firstTimestamp = chartEntries.at(0)?.timestamp;
  const lastTimestamp = chartEntries.at(-1)?.timestamp;
  const months = BODY_CHART_RANGE_MONTHS[range];
  const xDomain: [number, number] = (() => {
    if (lastTimestamp === undefined) {
      return [0, 1];
    }

    if (months !== undefined) {
      return [subMonths(lastTimestamp, months).getTime(), lastTimestamp];
    }

    if (firstTimestamp === undefined || firstTimestamp === lastTimestamp) {
      return [lastTimestamp - DAY_IN_MS, lastTimestamp + DAY_IN_MS];
    }

    return [firstTimestamp, lastTimestamp];
  })();
  const usesLongRangeTicks = xDomain[1] - xDomain[0] >= YEAR_IN_MS;
  const xTicks = getXAxisTicks(xDomain, chartWidth, usesLongRangeTicks);

  return (
    <div className={css.chartFrame}>
      <ClientOnly fallback={<Skeleton className={css.chartSkeleton} />}>
        <ResponsiveContainer
          height='100%'
          minWidth={0}
          onResize={(width: number) => setChartWidth(width)}
          width='100%'
        >
          <ComposedChart
            accessibilityLayer={false}
            data={chartEntries}
            margin={{ bottom: 0, left: 4, right: 18, top: 8 }}
          >
            <defs>
              <linearGradient id='body-chart-fill' x1='0' x2='0' y1='0' y2='1'>
                <stop offset='0%' stopColor='var(--c-accent)' stopOpacity={0.16} />
                <stop offset='100%' stopColor='var(--c-accent)' stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke='var(--c-border)' strokeDasharray='3 7' vertical={false} />
            <XAxis
              axisLine={false}
              dataKey='timestamp'
              domain={xDomain}
              interval={0}
              padding={{ right: 24 }}
              scale='time'
              tick={{ className: css.dateTick }}
              tickFormatter={(value: number) =>
                formatDate(
                  new Date(value),
                  usesLongRangeTicks
                    ? { month: 'short', year: 'numeric' }
                    : { day: 'numeric', month: 'short' },
                )
              }
              tickMargin={8}
              tickLine={false}
              ticks={xTicks}
              type='number'
            />
            <YAxis
              allowDecimals={false}
              axisLine={false}
              domain={domain}
              tickFormatter={(value: number) => `${formatNumber(value)} ${unit}`}
              tickLine={false}
              width={58}
            />
            <Tooltip
              animationDuration={0}
              content={(props) => <TrendTooltip {...props} points={chartEntries} unit={unit} />}
              cursor={{ stroke: 'var(--c-border-strong)' }}
            />
            <Area
              activeDot={{ fill: 'var(--c-accent)', r: 4, strokeWidth: 0 }}
              dataKey='value'
              dot={trend ? false : { fill: 'var(--c-accent)', r: 3, strokeWidth: 0 }}
              fill='url(#body-chart-fill)'
              isAnimationActive={false}
              stroke='var(--c-accent)'
              strokeOpacity={trend ? 0.45 : 1}
              strokeWidth={trend ? 1.5 : 2.5}
              type='linear'
            />
            {trend ? (
              <Line
                activeDot={false}
                dataKey='trend'
                dot={false}
                isAnimationActive={false}
                stroke='var(--c-accent)'
                strokeLinecap='round'
                strokeWidth={3}
                type='monotone'
              />
            ) : null}
          </ComposedChart>
        </ResponsiveContainer>
      </ClientOnly>
    </div>
  );
}
