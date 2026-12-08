import type { PhotoDay } from '../body.api';
import { readingsNear, type MeasurementReading } from '../measurements/measurementReadings';
import { CM_DIGITS, MEASUREMENT_SITES } from '../measurements/measurementSites';
import { useI18n } from '@/lib/i18n/I18nProvider';

const KG_DIGITS = { maximumFractionDigits: 1, minimumFractionDigits: 1 };

type PhotoDayCaptionProps = {
  day: PhotoDay;
  measurements: MeasurementReading[];
  short?: boolean;
};

/**
 * Date, weight, and waist under a photo. A waist measured on an earlier day names that day, so
 * an older reading never looks like it was taken with the photo.
 */
export function PhotoDayCaption({ day, measurements, short = false }: PhotoDayCaptionProps) {
  const { formatDate, formatNumber, t } = useI18n();
  const waist = readingsNear(measurements, day.date).waist;
  const numbers = day.weightKg === null ? [] : [`${formatNumber(day.weightKg, KG_DIGITS)} kg`];

  if (waist) {
    const value = `${t(MEASUREMENT_SITES.waist.label)} ${formatNumber(waist.cm, CM_DIGITS)} cm`;
    numbers.push(
      waist.date === day.date
        ? value
        : `${value} (${formatDate(waist.date, { day: 'numeric', month: 'short' })})`,
    );
  }

  return (
    <>
      <strong>
        <time dateTime={day.date}>
          {formatDate(
            day.date,
            short
              ? { day: 'numeric', month: 'short', year: '2-digit' }
              : { day: 'numeric', month: 'long', weekday: 'short', year: 'numeric' },
          )}
        </time>
      </strong>
      {numbers.length > 0 ? <span>{numbers.join(' · ')}</span> : null}
    </>
  );
}
