import { addDays, parseLocalDate } from '../i18n';

export type WeightPoint = { date: string; kg: number };

export const RANGE_DAYS = { '1m': 30, '3m': 91, '1y': 365, all: null } as const;
export type Range = keyof typeof RANGE_DAYS;
export const RANGES: Range[] = ['1m', '3m', '1y', 'all'];

const DAY_MS = 24 * 60 * 60 * 1_000;
/** Days over which the trend forgets about two thirds of older readings; same as the website. */
const TREND_DAYS = 7;

/** Whole or part days since 1970, for the horizontal position in the chart. */
export function dayNumber(date: string) {
  return parseLocalDate(date).getTime() / DAY_MS;
}

/** Smooths daily water and food swings, so the line shows the real direction. */
export function getTrend(points: WeightPoint[]): WeightPoint[] {
  let trend = points[0]?.kg ?? 0;
  let previousDay = points[0] ? dayNumber(points[0].date) : 0;

  return points.map((point) => {
    const day = dayNumber(point.date);
    trend += (point.kg - trend) * (1 - Math.exp((previousDay - day) / TREND_DAYS));
    previousDay = day;
    return { date: point.date, kg: trend };
  });
}

/** Keeps the points in the range, which ends at the newest reading. */
export function inRange(points: WeightPoint[], range: Range) {
  const days = RANGE_DAYS[range];
  const newest = points.at(-1);
  if (days === null || !newest) return points;
  const start = addDays(newest.date, -days);
  return points.filter((point) => point.date >= start);
}

/** Change over the visible readings and its pace per week. */
export function getChange(points: WeightPoint[]) {
  const first = points[0];
  const last = points.at(-1);
  if (!first || !last || first.date === last.date) return null;
  const kg = last.kg - first.kg;
  return { kg, perWeek: (kg / (dayNumber(last.date) - dayNumber(first.date))) * 7 };
}
