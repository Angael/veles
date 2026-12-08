import { format, parseISO, subDays } from 'date-fns';
import type { BodyMeasurementSite } from '@veles/db/schema';
import type { SeriesPoint } from '../chart/chartCalculations';
import { MEASUREMENT_SITE_KEYS } from './measurementSites';

/** One saved tape reading, as loaded for the owner. */
export type MeasurementReading = { cm: number; date: string; site: BodyMeasurementSite };

export type SiteSummary = {
  latest: SeriesPoint;
  /** Change from the reading before the latest one; undefined with a single reading. */
  change: number | undefined;
};

/** Oldest-first series per site, keeping only sites that have readings. */
export function groupReadingsBySite(readings: MeasurementReading[]) {
  const bySite = new Map<BodyMeasurementSite, SeriesPoint[]>();

  for (const site of MEASUREMENT_SITE_KEYS) {
    const series = readings
      .filter((reading) => reading.site === site)
      .map((reading) => ({ date: reading.date, value: reading.cm }));

    if (series.length > 0) {
      bySite.set(site, series);
    }
  }

  return bySite;
}

/** Latest reading per site with its change since the previous reading of the same site. */
export function summarizeSites(bySite: Map<BodyMeasurementSite, SeriesPoint[]>) {
  return [...bySite].flatMap(([site, series]) => {
    const latest = series.at(-1);
    const previous = series.at(-2);

    if (!latest) {
      return [];
    }

    const change = previous ? Math.round((latest.value - previous.value) * 10) / 10 : undefined;

    return [{ change, latest, site }];
  });
}

/** How far back a photo day may borrow a tape reading; older ones no longer match the photo. */
const NEARBY_READING_DAYS = 14;

export type DatedReading = Pick<MeasurementReading, 'cm' | 'date'>;

/**
 * Latest reading per site within two weeks up to a date, so a photo day taken a few days after
 * measuring still shows the tape. Each reading keeps its own date, so callers can say when it
 * was taken instead of presenting it as measured on the photo day. Expects oldest-first readings.
 */
export function readingsNear(
  readings: MeasurementReading[],
  date: string,
): Partial<Record<BodyMeasurementSite, DatedReading>> {
  const earliest = format(subDays(parseISO(date), NEARBY_READING_DAYS), 'yyyy-MM-dd');
  const result: Partial<Record<BodyMeasurementSite, DatedReading>> = {};

  for (const reading of readings) {
    if (reading.date >= earliest && reading.date <= date) {
      result[reading.site] = { cm: reading.cm, date: reading.date };
    }
  }

  return result;
}
