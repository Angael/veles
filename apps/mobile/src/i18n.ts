import { getLocales } from 'expo-localization';

type Localized = { en: string; pl: string };

/** The app follows the phone language: Polish phones get Polish, all others get English. */
export const locale = getLocales()[0].languageCode === 'pl' ? 'pl' : 'en';
/** English dates stay day-first, as on the website. */
const dateLocale = locale === 'pl' ? 'pl' : 'en-GB';

export function t(text: Localized) {
  return text[locale];
}

/** Creating an Intl formatter is slow on phones, so each set of options is created once. */
const numberFormats = new Map<string, Intl.NumberFormat>();
const dateFormats = new Map<string, Intl.DateTimeFormat>();

export function formatNumber(value: number, options?: Intl.NumberFormatOptions) {
  const key = JSON.stringify(options);
  const format = numberFormats.get(key) ?? new Intl.NumberFormat(locale, options);
  numberFormats.set(key, format);
  return format.format(value);
}

/** Formats a `YYYY-MM-DD` calendar date. */
export function formatDate(date: string, options: Intl.DateTimeFormatOptions) {
  const key = JSON.stringify(options);
  const format = dateFormats.get(key) ?? new Intl.DateTimeFormat(dateLocale, options);
  dateFormats.set(key, format);
  return format.format(parseLocalDate(date));
}

export function parseLocalDate(date: string) {
  return new Date(`${date}T00:00:00`);
}

export function toLocalDate(value: Date) {
  const month = String(value.getMonth() + 1).padStart(2, '0');
  return `${value.getFullYear()}-${month}-${String(value.getDate()).padStart(2, '0')}`;
}

export function addDays(date: string, days: number) {
  const value = parseLocalDate(date);
  value.setDate(value.getDate() + days);
  return toLocalDate(value);
}
