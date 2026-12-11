import type { WeightHistoryEntry } from './body.api';
import type { MeasurementReading } from './measurements/measurementReadings';

export type BodyHistoryDay = {
  date: string;
  measurementCount: number;
  photoCount: number;
  /** Change since the previous weigh-in; undefined without a weight or an earlier one. */
  weightChange: number | undefined;
  weightKg: number | null;
};

/** Merges weigh-ins and tape days into one newest-first list, one row per date. */
export function buildHistoryDays(
  weights: WeightHistoryEntry[],
  readings: MeasurementReading[],
): BodyHistoryDay[] {
  const days = new Map<string, BodyHistoryDay>();
  let previousKg: number | undefined;

  for (const entry of weights) {
    const { weightKg } = entry;
    days.set(entry.date, {
      date: entry.date,
      measurementCount: 0,
      photoCount: entry.photoCount,
      weightChange:
        weightKg === null || previousKg === undefined
          ? undefined
          : Math.round((weightKg - previousKg) * 10) / 10,
      weightKg,
    });
    // Photo-only days have no weight, so the next change compares with the last weigh-in.
    previousKg = weightKg ?? previousKg;
  }

  for (const reading of readings) {
    const day = days.get(reading.date) ?? {
      date: reading.date,
      measurementCount: 0,
      photoCount: 0,
      weightChange: undefined,
      weightKg: null,
    };
    day.measurementCount += 1;
    days.set(reading.date, day);
  }

  return [...days.values()].toSorted((a, b) => b.date.localeCompare(a.date));
}
