import { Link } from '@tanstack/react-router';
import { ChevronRightIcon, ImageIcon, RulerIcon } from 'lucide-react';
import { useState } from 'react';
import { Btn } from '@/components/ui/btn/Btn';
import { Card } from '@/components/ui/card/Card';
import css from './BodyHistory.module.css';
import type { BodyHistoryDay } from './bodyHistoryDays';
import { getChangeDirection } from './chart/chartCalculations';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { pluralEn, pluralPl } from '@/lib/i18n/locale';
import { useTodayLocalDate } from '@/lib/useTodayLocalDate';

const PAGE_SIZE = 10;
const KG_DIGITS = { maximumFractionDigits: 1, minimumFractionDigits: 1 };

/**
 * Newest-first log of days with a weight or tape measurements. Each row is one tap target to the
 * day, and older days load in place because the page already has the whole history.
 */
export function BodyHistory({ days }: { days: BodyHistoryDay[] }) {
  const { formatDate, formatNumber, t } = useI18n();
  const today = useTodayLocalDate();
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const remaining = days.length - visibleCount;

  return (
    <Card as='section' aria-label={t({ en: 'History', pl: 'Historia' })} className={css.card}>
      <ol className={css.list}>
        {days.slice(0, visibleCount).map((entry) => {
          const change = entry.weightChange;
          const sameYear = entry.date.slice(0, 4) === today.slice(0, 4);

          return (
            <li key={entry.date}>
              <Link className={css.row} params={{ date: entry.date }} to='/body/$date'>
                <span className={css.when}>
                  <time dateTime={entry.date}>
                    {entry.date === today
                      ? t({ en: 'Today', pl: 'Dziś' })
                      : formatDate(entry.date, {
                          day: 'numeric',
                          month: 'short',
                          weekday: 'short',
                          ...(sameYear ? {} : { year: 'numeric' }),
                        })}
                  </time>
                  {entry.photoCount > 0 ? (
                    <span
                      aria-label={t({
                        en: `${entry.photoCount} ${pluralEn(entry.photoCount, 'photo', 'photos')}`,
                        pl: `${entry.photoCount} ${pluralPl(entry.photoCount, 'zdjęcie', 'zdjęcia', 'zdjęć')}`,
                      })}
                      className={css.photoBadge}
                    >
                      <ImageIcon aria-hidden='true' />
                      {entry.photoCount}
                    </span>
                  ) : null}
                  {entry.measurementCount > 0 ? (
                    <span
                      aria-label={t({
                        en: `${entry.measurementCount} ${pluralEn(entry.measurementCount, 'measurement', 'measurements')}`,
                        pl: `${entry.measurementCount} ${pluralPl(entry.measurementCount, 'obwód', 'obwody', 'obwodów')}`,
                      })}
                      className={css.photoBadge}
                    >
                      <RulerIcon aria-hidden='true' />
                      {entry.measurementCount}
                    </span>
                  ) : null}
                </span>
                <span className={css.weight}>
                  {entry.weightKg === null ? '' : `${formatNumber(entry.weightKg, KG_DIGITS)} kg`}
                </span>
                <span className={css.change} data-direction={getChangeDirection(change)}>
                  {change === undefined
                    ? ''
                    : formatNumber(change, { ...KG_DIGITS, signDisplay: 'exceptZero' })}
                </span>
                <ChevronRightIcon aria-hidden='true' className={css.chevron} />
              </Link>
            </li>
          );
        })}
      </ol>

      {remaining > 0 ? (
        <Btn
          className={css.more}
          onClick={() => setVisibleCount((count) => count + PAGE_SIZE * 2)}
          size='sm'
          variant='ghost'
        >
          {t({
            en: `Show older (${remaining})`,
            pl: `Pokaż starsze (${remaining})`,
          })}
        </Btn>
      ) : null}
    </Card>
  );
}
