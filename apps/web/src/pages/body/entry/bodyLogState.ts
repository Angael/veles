import type { BodyMeasurementSite } from '@veles/db/schema';
import { useState } from 'react';
import type { BodyMetric } from '../chart/bodyMetrics';
import type { MeasurementValues } from '../measurements/MeasurementFields';
import { MEASUREMENT_SITE_KEYS, type MeasurementsCm } from '../measurements/measurementSites';

export type BodyValues = { measurements: MeasurementsCm; weightKg: number | null };

/**
 * Field state for quick logging. Every field starts at the latest saved value, but only fields the
 * user focused or changed ("touched") are saved, so logging weight never copies old tape readings.
 * Values already saved for the date start touched.
 */
export function useBodyLogState(
  latest: BodyValues,
  saved: BodyValues,
  trackedSites: BodyMeasurementSite[],
) {
  const [weightKg, setWeightKg] = useState(saved.weightKg ?? latest.weightKg);
  const [measurements, setMeasurements] = useState<MeasurementValues>(() => ({
    ...latest.measurements,
    ...saved.measurements,
  }));
  const [touched, setTouched] = useState<ReadonlySet<BodyMetric>>(
    () =>
      new Set<BodyMetric>([
        ...(saved.weightKg === null ? [] : ['weight' as const]),
        ...MEASUREMENT_SITE_KEYS.filter((site) => saved.measurements[site] !== undefined),
      ]),
  );
  const [addedSites, setAddedSites] = useState<BodyMeasurementSite[]>([]);
  const [dirty, setDirty] = useState(false);
  const sites = MEASUREMENT_SITE_KEYS.filter(
    (site) => trackedSites.includes(site) || addedSites.includes(site),
  );

  function touch(metric: BodyMetric) {
    if (!touched.has(metric)) {
      setTouched(new Set([...touched, metric]));
      setDirty(true);
    }
  }

  return {
    addSite: (site: BodyMeasurementSite) => setAddedSites((current) => [...current, site]),
    dirty,
    measurements,
    setMeasurement(site: BodyMeasurementSite, cm: number | null) {
      setMeasurements((current) => ({ ...current, [site]: cm }));
      touch(site);
      setDirty(true);
    },
    setWeight(value: number | null) {
      setWeightKg(value);
      touch('weight');
      setDirty(true);
    },
    sites,
    touch,
    touched,
    untouchedSites: new Set(sites.filter((site) => !touched.has(site))),
    weightKg,
  };
}
