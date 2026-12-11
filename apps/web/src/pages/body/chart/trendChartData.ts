import { parseISO, subMonths } from 'date-fns';
import type { BodyMetric } from './bodyMetrics';
import { getValueAtDate, type SeriesPoint } from './chartCalculations';
import type { ChartRow } from './TrendTooltip';

const DAY_IN_MS = 24 * 60 * 60 * 1_000;
export const YEAR_IN_MS = 365 * DAY_IN_MS;
const MAX_X_TICKS = 6;
const SHORT_TICK_SPACING = 64;
const LONG_TICK_SPACING = 80;
const X_AXIS_INSET = 80;

/** Creates width-limited ticks instead of relying on Recharts' browser text measurement. */
export function getXAxisTicks(
  domain: [number, number],
  chartWidth: number,
  usesLongRangeTicks: boolean,
) {
  const availableWidth = Math.max(0, chartWidth - X_AXIS_INSET);
  const tickSpacing = usesLongRangeTicks ? LONG_TICK_SPACING : SHORT_TICK_SPACING;
  const tickCount = Math.max(
    2,
    Math.min(MAX_X_TICKS, Math.floor(availableWidth / tickSpacing) + 1),
  );
  const step = (domain[1] - domain[0]) / (tickCount - 1);

  return Array.from({ length: tickCount }, (_, index) => domain[0] + step * index);
}

/** Merges every metric into one row per date so Recharts can draw them on a shared time axis. */
export function buildRows(
  series: Map<BodyMetric, SeriesPoint[]>,
  active: BodyMetric,
  trend?: SeriesPoint[],
) {
  const rows = new Map<number, ChartRow>();

  for (const [metric, points] of series) {
    for (const point of points) {
      const timestamp = parseISO(point.date).getTime();
      const row = rows.get(timestamp) ?? { date: point.date, timestamp };
      row[metric] = point.value;

      if (metric === active && trend) {
        row.trend = getValueAtDate(trend, point.date);
      }

      rows.set(timestamp, row);
    }
  }

  return [...rows.values()].toSorted((a, b) => a.timestamp - b.timestamp);
}

/** Time window: the picked months back from the end, or all readings with a day of room for one. */
export function getXDomain(
  first: number,
  end: number,
  months: number | undefined,
): [number, number] {
  if (months !== undefined) {
    return [subMonths(end, months).getTime(), end];
  }

  return first === end ? [end - DAY_IN_MS, end + DAY_IN_MS] : [first, end];
}

/** Padded value range for a background metric's hidden axis, so its line uses the chart height. */
export function overlayDomain(points: SeriesPoint[]): [number, number] {
  const values = points.map((point) => point.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = Math.max((max - min) * 0.15, 0.5);

  return [min - pad, max + pad];
}
