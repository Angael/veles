import { ClientOnly } from '@tanstack/react-router';
import { parseISO } from 'date-fns';
import { useState } from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Skeleton } from '@/components/ui/skeleton/Skeleton';
import { type BodyMetric, metricColor, metricUnit } from './bodyMetrics';
import css from './TrendChart.module.css';
import {
  BODY_CHART_RANGE_MONTHS,
  type BodyChartRange,
  type SeriesPoint,
} from './chartCalculations';
import { buildRows, getXAxisTicks, getXDomain, overlayDomain, YEAR_IN_MS } from './trendChartData';
import { TrendTooltip } from './TrendTooltip';
import { useI18n } from '@/lib/i18n/I18nProvider';

type TrendChartProps = {
  activeMetric: BodyMetric;
  /** Every reading per metric, so the tooltip can estimate metrics not read on a day. */
  allSeries: Map<BodyMetric, SeriesPoint[]>;
  /** Newest reading of any metric; the visible window ends here. */
  endDate: string;
  range: BodyChartRange;
  /** Readings inside the window per metric, the active one included. */
  series: Map<BodyMetric, SeriesPoint[]>;
  /** Smoothed trend of the active metric over all its entries; omit for raw readings only. */
  trend?: SeriesPoint[];
};

/**
 * The active metric on a labelled axis, every other tracked metric drawn faintly behind it on its
 * own hidden scale. Shapes compare across metrics; exact values come from the axis and tooltip.
 */
export function TrendChart({
  activeMetric,
  allSeries,
  endDate,
  range,
  series,
  trend,
}: TrendChartProps) {
  const { formatDate, formatNumber } = useI18n();
  const [chartWidth, setChartWidth] = useState(0);
  const rows = buildRows(series, activeMetric, trend);
  const activePoints = series.get(activeMetric) ?? [];
  const values = rows.flatMap((row) => {
    const value = row[activeMetric];
    return value === undefined ? [] : [value, row.trend ?? value];
  });
  const domain = [Math.floor(Math.min(...values)), Math.ceil(Math.max(...values))];
  const unit = metricUnit(activeMetric);
  const color = metricColor(activeMetric);
  const endTimestamp = parseISO(endDate).getTime();
  const months = BODY_CHART_RANGE_MONTHS[range];
  const xDomain = getXDomain(rows.at(0)?.timestamp ?? endTimestamp, endTimestamp, months);
  const usesLongRangeTicks = xDomain[1] - xDomain[0] >= YEAR_IN_MS;
  const xTicks = getXAxisTicks(xDomain, chartWidth, usesLongRangeTicks);
  const overlays = [...series].filter(
    ([metric, points]) => metric !== activeMetric && points.length > 0,
  );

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
            data={rows}
            margin={{ bottom: 0, left: 4, right: 18, top: 8 }}
          >
            <defs>
              <linearGradient id='body-chart-fill' x1='0' x2='0' y1='0' y2='1'>
                <stop offset='0%' stopColor={color} stopOpacity={0.16} />
                <stop offset='100%' stopColor={color} stopOpacity={0} />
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
              yAxisId='active'
            />
            {overlays.map(([metric, points]) => (
              <YAxis domain={overlayDomain(points)} hide key={metric} yAxisId={metric} />
            ))}
            <Tooltip
              animationDuration={0}
              content={(props) => (
                <TrendTooltip
                  {...props}
                  activeMetric={activeMetric}
                  allSeries={allSeries}
                  metrics={[...series.keys()]}
                  rows={rows}
                />
              )}
              cursor={{ stroke: 'var(--c-border-strong)' }}
            />
            {overlays.map(([metric]) => (
              <Line
                activeDot={false}
                connectNulls
                dataKey={metric}
                dot={{ fill: metricColor(metric), fillOpacity: 0.35, r: 1.5, strokeWidth: 0 }}
                isAnimationActive={false}
                key={metric}
                stroke={metricColor(metric)}
                strokeOpacity={0.22}
                strokeWidth={1.5}
                type='linear'
                yAxisId={metric}
              />
            ))}
            {activePoints.length > 0 ? (
              <Area
                activeDot={{ fill: color, r: 4, strokeWidth: 0 }}
                connectNulls
                dataKey={activeMetric}
                dot={trend ? false : { fill: color, r: 3, strokeWidth: 0 }}
                fill='url(#body-chart-fill)'
                isAnimationActive={false}
                stroke={color}
                strokeOpacity={trend ? 0.45 : 1}
                strokeWidth={trend ? 1.5 : 2.5}
                type='linear'
                yAxisId='active'
              />
            ) : null}
            {trend ? (
              <Line
                activeDot={false}
                connectNulls
                dataKey='trend'
                dot={false}
                isAnimationActive={false}
                stroke={color}
                strokeLinecap='round'
                strokeWidth={3}
                type='monotone'
                yAxisId='active'
              />
            ) : null}
          </ComposedChart>
        </ResponsiveContainer>
      </ClientOnly>
    </div>
  );
}
