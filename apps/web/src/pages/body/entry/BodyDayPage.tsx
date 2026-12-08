import { Link, useParams } from '@tanstack/react-router';
import { PencilIcon } from 'lucide-react';
import { Btn } from '@/components/ui/btn/Btn';
import { Card } from '@/components/ui/card/Card';
import type { BodyDay } from '../body.api';
import { getChangeDirection } from '../chart/chartCalculations';
import { MeasurementTiles } from '../measurements/MeasurementTiles';
import { MEASUREMENT_SITE_KEYS } from '../measurements/measurementSites';
import { DayPhotoGallery } from './DayPhotoGallery';
import css from './BodyDayPage.module.css';
import { useI18n } from '@/lib/i18n/I18nProvider';

const KG_DIGITS = { maximumFractionDigits: 1, minimumFractionDigits: 1 };

/** Route title: the day's date, so the header says which day the numbers belong to. */
export function useBodyDayLabel(): string {
  const { formatDate } = useI18n();
  const date: string = useParams({
    from: '/_authenticated/body_/$date',
    select: (params) => params.date,
  });

  return formatDate(date, { day: 'numeric', month: 'long', weekday: 'short', year: 'numeric' });
}

/** One day's weight, tape readings with their change since the previous reading, and photos. */
export function BodyDayPage({ day }: { day: BodyDay }) {
  const { formatNumber, t } = useI18n();
  const weightChange =
    day.weightKg !== null && day.previousWeightKg !== null
      ? Math.round((day.weightKg - day.previousWeightKg) * 10) / 10
      : undefined;
  const tiles = MEASUREMENT_SITE_KEYS.flatMap((site) => {
    const cm = day.measurements[site];
    const previous = day.previousMeasurements[site];

    if (cm === undefined) {
      return [];
    }

    const change = previous === undefined ? undefined : Math.round((cm - previous) * 10) / 10;

    return [{ change, cm, site }];
  });

  return (
    <main className={css.page}>
      <Card as='section' aria-label={t({ en: 'Weight', pl: 'Waga' })} className={css.summary}>
        <div className={css.weight}>
          {day.weightKg === null ? (
            <span className={css.empty}>{t({ en: 'No weight', pl: 'Bez wagi' })}</span>
          ) : (
            <strong>
              {formatNumber(day.weightKg, KG_DIGITS)}
              <span className={css.unit}> kg</span>
            </strong>
          )}
          {weightChange === undefined ? null : (
            <span className={css.change} data-direction={getChangeDirection(weightChange)}>
              {formatNumber(weightChange, { ...KG_DIGITS, signDisplay: 'exceptZero' })} kg
            </span>
          )}
        </div>
        <Btn
          icon={<PencilIcon aria-hidden='true' size={16} strokeWidth={1.9} />}
          isLink
          radius='pill'
          render={<Link params={{ date: day.date }} to='/body/$date/edit' />}
          size='sm'
          variant='outlineMain'
        >
          {t({ en: 'Edit', pl: 'Edytuj' })}
        </Btn>
      </Card>

      {tiles.length > 0 ? (
        <Card as='section' aria-labelledby='day-measurements-title' className={css.section}>
          <h2 className={css.title} id='day-measurements-title'>
            {t({ en: 'Measurements', pl: 'Obwody' })}
          </h2>
          <MeasurementTiles tiles={tiles} />
        </Card>
      ) : null}

      <Card as='section' aria-labelledby='day-photos-title' className={css.section}>
        <h2 className={css.title} id='day-photos-title'>
          {t({ en: 'Progress photos', pl: 'Zdjęcia postępów' })}
        </h2>
        {day.photos.length > 0 ? (
          <DayPhotoGallery date={day.date} photos={day.photos} />
        ) : (
          <p className={css.empty}>
            {t({ en: 'No photos for this day.', pl: 'Brak zdjęć z tego dnia.' })}
          </p>
        )}
      </Card>
    </main>
  );
}
