import type { PhotoDay } from '@/pages/body/body.api';
import {
  type MeasurementReading,
  readingsNear,
} from '@/pages/body/measurements/measurementReadings';
import { MEASUREMENT_SITES } from '@/pages/body/measurements/measurementSites';
import { formatDate, t } from '../i18n';
import { Txt } from '../ui/Txt';
import { formatMetric } from './bodyMetrics';

type PhotoDayCaptionProps = { day: PhotoDay; measurements: MeasurementReading[]; short?: boolean };

/** Date, weight, and waist under a photo. A waist from an earlier day shows its own date. */
export function PhotoDayCaption({ day, measurements, short = false }: PhotoDayCaptionProps) {
  const { waist } = readingsNear(measurements, day.date);
  const numbers = day.weightKg === null ? [] : [formatMetric('weight', day.weightKg)];

  if (waist) {
    const value = `${t(MEASUREMENT_SITES.waist.label)} ${formatMetric('waist', waist.cm)}`;
    numbers.push(
      waist.date === day.date
        ? value
        : `${value} (${formatDate(waist.date, { day: 'numeric', month: 'short' })})`,
    );
  }

  return (
    <>
      <Txt size={short ? 14 : 16} tone='strong' weight='600'>
        {formatDate(
          day.date,
          short
            ? { day: 'numeric', month: 'short', year: '2-digit' }
            : { day: 'numeric', month: 'long', weekday: 'short', year: 'numeric' },
        )}
      </Txt>
      {numbers.length > 0 ? (
        <Txt size={13} tone='muted'>
          {numbers.join(' · ')}
        </Txt>
      ) : null}
    </>
  );
}
