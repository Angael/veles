import type { BodyMeasurementSite } from '@veles/db/schema';
import { CircleCheckIcon } from 'lucide-react';
import { Card } from '@/components/ui/card/Card';
import { useI18n } from '@/lib/i18n/I18nProvider';
import css from './BodyPage.module.css';
import { BodyLogForm } from './entry/BodyLogForm';
import type { BodyValues } from './entry/bodyLogState';

type TodayLogCardProps = {
  latest: BodyValues;
  /** What today already has; empty when nothing is logged yet. */
  saved: BodyValues;
  trackedSites: BodyMeasurementSite[];
  onOpenSheet: () => void;
};

/**
 * Daily logging in one place: weight plus the tape sites the user tracks, each starting at the
 * last value so a stepper nudge is usually all it takes.
 */
export function TodayLogCard({ latest, onOpenSheet, saved, trackedSites }: TodayLogCardProps) {
  const { t } = useI18n();
  const savedSomething = saved.weightKg !== null || Object.keys(saved.measurements).length > 0;

  return (
    <Card as='section' aria-labelledby='body-today-title' className={css.capture}>
      <div className={css.captureLabel}>
        <h2 id='body-today-title'>{t({ en: 'Today', pl: 'Dzisiaj' })}</h2>
        {savedSomething ? (
          <span className={css.savedBadge}>
            <CircleCheckIcon aria-hidden='true' />
            {t({ en: 'Saved', pl: 'Zapisano' })}
          </span>
        ) : null}
      </div>
      <BodyLogForm
        latest={latest}
        onOpenSheet={onOpenSheet}
        saved={saved}
        trackedSites={trackedSites}
        variant='today'
      />
    </Card>
  );
}
