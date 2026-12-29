import { pluralEn, pluralPl } from '@/lib/i18n/locale';
import { formatDate, t } from '../i18n';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** "5 minutes ago"; older than a month shows the date. */
export function relativeTime(date: Date) {
  const age = Math.max(0, Date.now() - date.valueOf());
  if (age < MINUTE) return t({ en: 'just now', pl: 'przed chwilą' });
  if (age < HOUR) {
    const count = Math.floor(age / MINUTE);
    return t({
      en: `${count} ${pluralEn(count, 'minute', 'minutes')} ago`,
      pl: `${count} ${pluralPl(count, 'minutę', 'minuty', 'minut')} temu`,
    });
  }
  if (age < DAY) {
    const count = Math.floor(age / HOUR);
    return t({
      en: `${count} ${pluralEn(count, 'hour', 'hours')} ago`,
      pl: `${count} ${pluralPl(count, 'godzinę', 'godziny', 'godzin')} temu`,
    });
  }
  if (age < 30 * DAY) {
    const count = Math.floor(age / DAY);
    return t({
      en: `${count} ${pluralEn(count, 'day', 'days')} ago`,
      pl: `${count} ${pluralPl(count, 'dzień', 'dni', 'dni')} temu`,
    });
  }
  return formatDate(date, { day: 'numeric', month: 'short', year: 'numeric' });
}
