import { differenceInCalendarDays } from 'date-fns/differenceInCalendarDays';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { pluralEn, pluralPl } from '@/lib/i18n/locale';
import {
  type MeasurementReading,
  readingsNear,
} from '@/pages/body/measurements/measurementReadings';
import { MEASUREMENT_SITE_KEYS } from '@/pages/body/measurements/measurementSites';
import type { PhotoSlide } from '@/pages/body/photos/photoSlides';
import { formatDate, parseLocalDate, t } from '../i18n';
import { space } from '../theme';
import { Txt } from '../ui/Txt';
import { WeightChange } from './ChangeText';
import { MeasurementTiles } from './MeasurementTiles';
import { PhotoDayCaption } from './PhotoDayCaption';
import { PhotoSwiper } from './PhotoSwiper';

type PhotoCompareProps = {
  initialAfterIndex: number;
  measurements: MeasurementReading[];
  slides: PhotoSlide[];
};

const shortDate = (date: string) => formatDate(date, { day: 'numeric', month: 'short' });

/** Two photos side by side, each with its own swipe, and what changed between their days. */
export function PhotoCompare({ initialAfterIndex, measurements, slides }: PhotoCompareProps) {
  const [beforeIndex, setBeforeIndex] = useState(0);
  const [afterIndex, setAfterIndex] = useState(initialAfterIndex);
  const before = slides[beforeIndex]?.day;
  const after = slides[afterIndex]?.day;
  if (!before || !after) return null;

  const days = Math.abs(
    differenceInCalendarDays(parseLocalDate(after.date), parseLocalDate(before.date)),
  );
  const beforeReadings = readingsNear(measurements, before.date);
  const afterReadings = readingsNear(measurements, after.date);
  // When both photos use the same reading there is no change to show, only the value and its date.
  const tiles = MEASUREMENT_SITE_KEYS.flatMap((site) => {
    const from = beforeReadings[site];
    const to = afterReadings[site];
    if (!from || !to) return [];
    const same = from.date === to.date;
    return [
      {
        change: same ? undefined : Math.round((to.cm - from.cm) * 10) / 10,
        cm: to.cm,
        note: same ? shortDate(to.date) : `${shortDate(from.date)} → ${shortDate(to.date)}`,
        site,
      },
    ];
  });

  return (
    <>
      <View style={styles.sides}>
        <View style={styles.side}>
          <Txt size={13} tone='muted'>
            {t({ en: 'Before', pl: 'Przed' })}
          </Txt>
          <PhotoSwiper index={beforeIndex} onIndexChange={setBeforeIndex} slides={slides} />
          <PhotoDayCaption day={before} measurements={measurements} short />
        </View>
        <View style={styles.side}>
          <Txt size={13} tone='muted'>
            {t({ en: 'After', pl: 'Po' })}
          </Txt>
          <PhotoSwiper index={afterIndex} onIndexChange={setAfterIndex} slides={slides} />
          <PhotoDayCaption day={after} measurements={measurements} short />
        </View>
      </View>
      <View style={styles.headline}>
        {before.weightKg === null || after.weightKg === null ? null : (
          <WeightChange
            change={Math.round((after.weightKg - before.weightKg) * 10) / 10}
            suffix=' kg'
          />
        )}
        <Txt tone='muted'>
          {days === 0
            ? t({ en: 'Same day', pl: 'Ten sam dzień' })
            : t({
                en: `${days} ${pluralEn(days, 'day', 'days')} apart`,
                pl: `${days} ${pluralPl(days, 'dzień', 'dni', 'dni')} różnicy`,
              })}
        </Txt>
      </View>
      {tiles.length > 0 ? <MeasurementTiles tiles={tiles} /> : null}
    </>
  );
}

const styles = StyleSheet.create({
  headline: { alignItems: 'center', flexDirection: 'row', gap: space.sm },
  side: { flex: 1, gap: 6 },
  sides: { flexDirection: 'row', gap: space.xs },
});
