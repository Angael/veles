import { formatISO, parseISO, subMonths } from 'date-fns';

/** One dated reading of a body metric: kg for weight, cm for tape measurements. */
export type SeriesPoint = { date: string; value: number };

// Keeps its original name so ranges picked before the rename survive.
export const BODY_CHART_RANGE_COOKIE = 'weight-chart-range';
export const DEFAULT_BODY_CHART_RANGE = '1m' as const;

export const BODY_CHART_RANGES = ['1m', '3m', '6m', '1y', '2y', '3y', 'all'] as const;

export type BodyChartRange = (typeof BODY_CHART_RANGES)[number];

export const BODY_CHART_RANGE_MONTHS: Partial<Record<BodyChartRange, number>> = {
  '1m': 1,
  '3m': 3,
  '6m': 6,
  '1y': 12,
  '2y': 24,
  '3y': 36,
};

/**
 * Returns entries in the selected window, adding an interpolated value at its cutoff when possible.
 * `endDate` lets overlaid series share one window that ends at the newest reading of any metric.
 */
export function getChartRange(
  entries: SeriesPoint[],
  range: BodyChartRange,
  endDate = entries.at(-1)?.date,
) {
  const months = BODY_CHART_RANGE_MONTHS[range];

  if (!endDate || months === undefined) {
    return entries;
  }

  const cutoff = formatISO(subMonths(parseISO(endDate), months), {
    representation: 'date',
  });
  const firstVisibleIndex = entries.findIndex((entry) => entry.date >= cutoff);

  if (firstVisibleIndex <= 0) {
    return firstVisibleIndex === -1 ? [] : entries.slice(firstVisibleIndex);
  }

  const value = getValueAtDate(entries, cutoff);

  if (value === undefined) {
    return entries.slice(firstVisibleIndex);
  }

  return [{ date: cutoff, value }, ...entries.slice(firstVisibleIndex)];
}

/** Returns the measured or linearly interpolated value for a date inside the known range. */
export function getValueAtDate(entries: SeriesPoint[], date: string) {
  const afterIndex = entries.findIndex((entry) => entry.date >= date);
  const after = entries[afterIndex];

  if (!after || after.date === date) {
    return after?.value;
  }

  const before = entries[afterIndex - 1];

  if (!before) {
    return undefined;
  }

  const beforeTime = parseISO(before.date).getTime();
  const afterTime = parseISO(after.date).getTime();
  const progress = (parseISO(date).getTime() - beforeTime) / (afterTime - beforeTime);

  return before.value + (after.value - before.value) * progress;
}

/**
 * Value at a date even outside the measured range: interpolated between readings, otherwise the
 * nearest reading held flat. Lets the tooltip show every metric on any day.
 */
export function estimateAtDate(entries: SeriesPoint[], date: string) {
  const first = entries.at(0);
  const last = entries.at(-1);

  if (!first || !last) {
    return undefined;
  }

  if (date <= first.date) {
    return first.value;
  }

  return date >= last.date ? last.value : getValueAtDate(entries, date);
}

/** Days over which the smoothed trend forgets roughly two thirds of older readings. */
const TREND_TIME_CONSTANT_DAYS = 7;
const DAY_IN_MS = 24 * 60 * 60 * 1_000;

/**
 * Smooths daily water and food swings with a time-weighted moving average, so the chart shows the
 * real direction instead of noise. Gaps between entries weigh the new reading more.
 */
export function getTrend(entries: SeriesPoint[]): SeriesPoint[] {
  let trend: number | undefined;
  let previousTime = 0;

  return entries.map((entry) => {
    const time = parseISO(entry.date).getTime();

    if (trend === undefined) {
      trend = entry.value;
    } else {
      const days = (time - previousTime) / DAY_IN_MS;
      const pull = 1 - Math.exp(-days / TREND_TIME_CONSTANT_DAYS);
      trend += (entry.value - trend) * pull;
    }

    previousTime = time;

    return { date: entry.date, value: trend };
  });
}

/** Change from the first to the last visible reading, plus the matching pace per week. */
export function getRangeChange(visibleEntries: SeriesPoint[]) {
  const first = visibleEntries.at(0);
  const last = visibleEntries.at(-1);

  if (!first || !last || first.date === last.date) {
    return undefined;
  }

  const days = (parseISO(last.date).getTime() - parseISO(first.date).getTime()) / DAY_IN_MS;
  const change = last.value - first.value;

  return {
    change: Math.round(change * 10) / 10,
    from: first.date,
    perWeek: Math.round((change / days) * 7 * 10) / 10,
  };
}

/** Direction label for styling a change; losing weight is styled as progress. */
export function getChangeDirection(change: number | undefined) {
  if (change === undefined || change === 0) {
    return 'flat';
  }

  return change < 0 ? 'down' : 'up';
}
