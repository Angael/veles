import { isMatch } from 'date-fns/isMatch';
import { toLocalDate } from '../i18n';

/** Replaces `apps/web/src/lib/dateOnly.ts`, which loads ArkType. */
export function todayLocalDate() {
  return toLocalDate(new Date());
}

export const dateOnlyType = {
  allows: (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && isMatch(value, 'yyyy-MM-dd'),
};
