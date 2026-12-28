import type { SeriesPoint } from '@/pages/body/chart/chartCalculations';
import type { BodyValues } from '@/pages/body/entry/bodyLogState';
import { groupReadingsBySite } from '@/pages/body/measurements/measurementReadings';
import type { MeasurementsCm } from '@/pages/body/measurements/measurementSites';
import type { ApiOutput } from '../api/callApi';
import type { BodyMetric } from './bodyMetrics';

type Overview = ApiOutput<'getBodyOverview'>;

/** Oldest-first readings per metric; photo-only days have no weight and stay out. */
export function toSeriesByMetric({ measurements, weights }: Overview) {
  const weightSeries = weights.flatMap(({ date, weightKg }) =>
    weightKg === null ? [] : [{ date, value: weightKg }],
  );
  const series = new Map<BodyMetric, SeriesPoint[]>(
    weightSeries.length > 0 ? [['weight', weightSeries]] : [],
  );
  for (const [site, points] of groupReadingsBySite(measurements)) series.set(site, points);
  return series;
}

/** Newest weight and newest reading per site; the log form starts at these. */
export function latestValues(series: Map<BodyMetric, SeriesPoint[]>): BodyValues {
  const measurements: MeasurementsCm = {};
  for (const [metric, points] of series) {
    const point = points.at(-1);
    if (metric !== 'weight' && point) measurements[metric] = point.value;
  }
  return { measurements, weightKg: series.get('weight')?.at(-1)?.value ?? null };
}

/** What one date already has saved. */
export function valuesOn(date: string, overview: Overview): BodyValues {
  const measurements: MeasurementsCm = {};
  for (const reading of overview.measurements) {
    if (reading.date === date) measurements[reading.site] = reading.cm;
  }
  return {
    measurements,
    weightKg: overview.weights.find((entry) => entry.date === date)?.weightKg ?? null,
  };
}
