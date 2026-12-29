import { getLocales } from 'expo-localization';
import type { I18n } from '@/lib/i18n/I18nProvider';
import { jsonFile } from './api/jsonFile';

type Localized<T> = { en: T; pl: T };
export type Locale = 'en' | 'pl';

const languageFile = jsonFile('language.json');

function readChosenLocale(): Locale | null {
  const saved = languageFile.read();
  return saved === 'en' || saved === 'pl' ? saved : null;
}

/** The language chosen in the settings; null follows the phone. */
export const chosenLocale = readChosenLocale();
/** Polish phones get Polish, all others get English. */
export const phoneLocale: Locale = getLocales()[0].languageCode === 'pl' ? 'pl' : 'en';
/** Fixed while the app runs, because many texts are read only once; see `account/language.ts`. */
export const locale = chosenLocale ?? phoneLocale;

/** Takes effect at the next start of the app's JavaScript. */
export function saveChosenLocale(next: Locale | null) {
  if (next) languageFile.write(next);
  else languageFile.remove();
}

/** English dates stay day-first, as on the website. */
const dateLocale = locale === 'pl' ? 'pl' : 'en-GB';

export function t<T = string>(text: Localized<T>): T {
  return text[locale];
}

/** Creating an Intl formatter is slow on phones, so each set of options is created once. */
const numberFormats = new Map<string, Intl.NumberFormat>();
const dateFormats = new Map<string, Intl.DateTimeFormat>();

export function formatNumber(value: number, options?: Intl.NumberFormatOptions) {
  // Polish groups digits from 10 000 up: "1900", but "12 500". Android does not follow that rule.
  const useGrouping = locale !== 'pl' || Math.abs(value) >= 10_000;
  const key = JSON.stringify({ ...options, useGrouping });
  const format =
    numberFormats.get(key) ?? new Intl.NumberFormat(locale, { useGrouping, ...options });
  numberFormats.set(key, format);
  return format.format(value);
}

/** Rounds first: kcal, macros, and food grams show as whole numbers. */
export function formatWhole(value: number, options?: Intl.NumberFormatOptions) {
  return formatNumber(Math.round(value), options);
}

/** Formats a `Date` or a `YYYY-MM-DD` calendar date. */
export function formatDate(date: Date | string, options: Intl.DateTimeFormatOptions) {
  const key = JSON.stringify(options);
  const format = dateFormats.get(key) ?? new Intl.DateTimeFormat(dateLocale, options);
  dateFormats.set(key, format);
  return format.format(typeof date === 'string' ? parseLocalDate(date) : date);
}

/** The part of the web `I18n` object that shared web helpers use. */
export const i18n = { formatDate, formatNumber, formatWhole, locale, t } satisfies Omit<
  I18n,
  'dateLocale'
>;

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
