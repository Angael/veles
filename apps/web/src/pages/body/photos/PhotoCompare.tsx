import { differenceInCalendarDays, parseISO } from 'date-fns';
import { useState } from 'react';
import { getChangeDirection } from '../chart/chartCalculations';
import { readingsNear, type MeasurementReading } from '../measurements/measurementReadings';
import { MeasurementTiles } from '../measurements/MeasurementTiles';
import { MEASUREMENT_SITE_KEYS } from '../measurements/measurementSites';
import css from './BodyPhotosPage.module.css';
import { PhotoDayCaption } from './PhotoDayCaption';
import type { PhotoSlide } from './photoSlides';
import { PhotoSwiper } from './PhotoSwiper';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { pluralEn, pluralPl } from '@/lib/i18n/locale';

const KG_DIGITS = { maximumFractionDigits: 1, minimumFractionDigits: 1 };

type PhotoCompareProps = {
  initialAfterIndex: number;
  measurements: MeasurementReading[];
  slides: PhotoSlide[];
};

/**
 * Two independent swipers, oldest photo on the left and the picked one on the right, with the
 * weight and tape change between their days underneath.
 */
export function PhotoCompare({ initialAfterIndex, measurements, slides }: PhotoCompareProps) {
  const { formatDate, formatNumber, t } = useI18n();
  const [beforeIndex, setBeforeIndex] = useState(0);
  const [afterIndex, setAfterIndex] = useState(initialAfterIndex);
  const before = slides[beforeIndex]?.day;
  const after = slides[afterIndex]?.day;

  if (!before || !after) {
    return null;
  }

  const days = Math.abs(differenceInCalendarDays(parseISO(after.date), parseISO(before.date)));
  const weightChange =
    before.weightKg === null || after.weightKg === null
      ? undefined
      : Math.round((after.weightKg - before.weightKg) * 10) / 10;
  const beforeReadings = readingsNear(measurements, before.date);
  const afterReadings = readingsNear(measurements, after.date);
  const shortDate = (date: string) => formatDate(date, { day: 'numeric', month: 'short' });
  // Each tile names the tape days it compares. When both photos borrow the same reading there
  // is no change to show, only the one value and its date.
  const tiles = MEASUREMENT_SITE_KEYS.flatMap((site) => {
    const from = beforeReadings[site];
    const to = afterReadings[site];

    if (!from || !to) {
      return [];
    }

    const sameReading = from.date === to.date;

    return [
      {
        change: sameReading ? undefined : Math.round((to.cm - from.cm) * 10) / 10,
        cm: to.cm,
        note: sameReading ? shortDate(to.date) : `${shortDate(from.date)} → ${shortDate(to.date)}`,
        site,
      },
    ];
  });
  const sides = [
    {
      day: before,
      index: beforeIndex,
      onChange: setBeforeIndex,
      label: { en: 'Before', pl: 'Przed' },
    },
    { day: after, index: afterIndex, onChange: setAfterIndex, label: { en: 'After', pl: 'Po' } },
  ];

  return (
    <>
      <div className={css.compare}>
        {sides.map((side) => (
          <div className={css.side} key={side.label.en}>
            <PhotoSwiper
              initialIndex={side.index}
              label={t(side.label)}
              onIndexChange={side.onChange}
              slides={slides}
            />
            <p className={css.captionText}>
              <PhotoDayCaption day={side.day} measurements={measurements} short />
            </p>
          </div>
        ))}
      </div>

      <section aria-live='polite' className={css.diff}>
        <p className={css.diffHeadline}>
          {weightChange === undefined ? null : (
            <strong data-direction={getChangeDirection(weightChange)}>
              {formatNumber(weightChange, { ...KG_DIGITS, signDisplay: 'exceptZero' })} kg
            </strong>
          )}
          {days === 0
            ? t({ en: 'Same day', pl: 'Ten sam dzień' })
            : t({
                en: `${days} ${pluralEn(days, 'day', 'days')} apart`,
                pl: `${days} ${pluralPl(days, 'dzień', 'dni', 'dni')} różnicy`,
              })}
        </p>
        {tiles.length > 0 ? <MeasurementTiles tiles={tiles} /> : null}
      </section>
    </>
  );
}
