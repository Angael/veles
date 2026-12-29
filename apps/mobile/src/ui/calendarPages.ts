import { addDays, parseLocalDate, toLocalDate } from '../i18n';

const DAY_MS = 86_400_000;
const FIRST_MONDAY = '1970-01-05';

/** Weeks and months as plain numbers, so a `Pager` can count them. */
export function weekIndex(date: string) {
  return Math.floor((Date.parse(date) - Date.parse(FIRST_MONDAY)) / (7 * DAY_MS));
}

/** Monday of the week. */
export function weekStart(index: number) {
  return addDays(FIRST_MONDAY, index * 7);
}

export function monthIndex(date: string) {
  const day = parseLocalDate(date);
  return day.getFullYear() * 12 + day.getMonth();
}

/** First day of the month. */
export function monthStart(index: number) {
  return toLocalDate(new Date(Math.floor(index / 12), index % 12, 1));
}
