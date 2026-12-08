import type { BodyMeasurementSite } from '@veles/db/schema';
import type { Localized } from '@/lib/i18n/locale';

type SiteInfo = { label: Localized; hint: Localized };

/** Tape sites in form and chart order, most tracked first, with where to place the tape. */
export const MEASUREMENT_SITES: Record<BodyMeasurementSite, SiteInfo> = {
  waist: {
    label: { en: 'Waist', pl: 'Talia' },
    hint: { en: 'Narrowest point', pl: 'Najwęższe miejsce' },
  },
  belly: {
    label: { en: 'Belly', pl: 'Brzuch' },
    hint: { en: 'At the navel', pl: 'Na wysokości pępka' },
  },
  hips: {
    label: { en: 'Hips', pl: 'Biodra' },
    hint: { en: 'Widest point', pl: 'Najszersze miejsce' },
  },
  chest: {
    label: { en: 'Chest', pl: 'Klatka' },
    hint: { en: 'Across the nipples', pl: 'Na wysokości sutków' },
  },
  arm: {
    label: { en: 'Arm', pl: 'Ramię' },
    hint: { en: 'Relaxed, widest point', pl: 'Rozluźnione, najszersze miejsce' },
  },
  thigh: {
    label: { en: 'Thigh', pl: 'Udo' },
    hint: { en: 'Widest point', pl: 'Najszersze miejsce' },
  },
  calf: {
    label: { en: 'Calf', pl: 'Łydka' },
    hint: { en: 'Widest point', pl: 'Najszersze miejsce' },
  },
  neck: {
    label: { en: 'Neck', pl: 'Szyja' },
    hint: { en: 'Below the larynx', pl: 'Pod krtanią' },
  },
};

export const MEASUREMENT_SITE_KEYS = Object.keys(MEASUREMENT_SITES) as BodyMeasurementSite[];

export const MIN_MEASUREMENT_CM = 10;
export const MAX_MEASUREMENT_CM = 300;

/** Circumferences per site in cm; a missing site was not measured. */
export type MeasurementsCm = Partial<Record<BodyMeasurementSite, number>>;

export const CM_DIGITS = { maximumFractionDigits: 1 };
