import {
  type FoodPhotoScanFailure,
  foodPhotoScanMaxAttempts,
} from '@veles/db/food-photo-scan-retry';
import type { Localized } from '@/lib/i18n/locale';
import type { FoodPhotoScan } from '../photo-scan/foodPhotoScans.server';

const failureText: Record<FoodPhotoScanFailure, Localized> = {
  account: { en: 'AI account refused the request', pl: 'Konto AI odrzuciło zapytanie' },
  busy: { en: 'AI is overloaded', pl: 'AI jest przeciążone' },
  noFood: { en: 'No food in the photos', pl: 'Na zdjęciach nie widać jedzenia' },
  noNutrition: { en: 'No nutrition values found', pl: 'Nie znaleziono wartości odżywczych' },
  noPhotos: { en: 'Photos are missing', pl: 'Brak zdjęć' },
  other: { en: 'Something went wrong', pl: 'Coś poszło nie tak' },
  unavailable: { en: 'AI is not responding', pl: 'AI nie odpowiada' },
  unreadable: { en: 'AI could not read the label', pl: 'AI nie odczytało etykiety' },
};

/** The failure while a scan waits for a retry or has given up; otherwise what happens now. */
export function photoScanTitle(scan: FoodPhotoScan | undefined): Localized {
  if (!scan) return { en: 'Sending photos…', pl: 'Wysyłanie zdjęć…' };
  if (scan.status === 'failed') return failureText[scan.failure ?? 'other'];
  if (scan.retryInSeconds !== null && scan.failure) return failureText[scan.failure];
  return { en: 'AI is reading the photos…', pl: 'AI czyta zdjęcia…' };
}

/** Which attempt runs or comes next. The first attempt is the normal case and stays silent. */
export function photoScanAttemptText(scan: FoodPhotoScan | undefined): Localized | null {
  if (!scan) return null;
  const max = foodPhotoScanMaxAttempts;
  if (scan.status === 'failed') {
    return scan.attempts > 1
      ? { en: `${scan.attempts} attempts failed`, pl: `Nieudane próby: ${scan.attempts}` }
      : null;
  }
  if (scan.retryInSeconds !== null) {
    const next = Math.min(scan.attempts + 1, max);
    return {
      en: `Attempt ${next} of ${max} in ${scan.retryInSeconds} s`,
      pl: `Próba ${next} z ${max} za ${scan.retryInSeconds} s`,
    };
  }
  if (scan.status !== 'processing' || scan.attempts < 2) return null;
  return {
    en: `Attempt ${scan.attempts} of ${max}`,
    pl: `Próba ${scan.attempts} z ${max}`,
  };
}
