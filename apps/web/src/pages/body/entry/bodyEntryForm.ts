import type { BodyMeasurementSite } from '@veles/db/schema';
import type { I18n } from '@/lib/i18n/I18nProvider';

export const BODY_PHOTO_MAX_COUNT = 6;

/** Form field that carries one site's circumference in cm; blank means not measured. */
export function measurementFieldName(site: BodyMeasurementSite) {
  return `cm.${site}`;
}

/** Asks before a day's weight, measurements, and photos are deleted together. */
export function confirmDayDelete(t: I18n['t']) {
  return window.confirm(
    t({
      en: 'Delete this day’s weight, measurements, and photos?',
      pl: 'Usunąć wagę, obwody i zdjęcia z tego dnia?',
    }),
  );
}
