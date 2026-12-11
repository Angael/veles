import type { BodyMeasurementSite } from '@veles/db/schema';
import { Card } from '@/components/ui/card/Card';
import type { SeriesPoint } from '../chart/chartCalculations';
import css from '../BodyPage.module.css';
import { summarizeSites } from './measurementReadings';
import { MeasurementTiles } from './MeasurementTiles';
import { useI18n } from '@/lib/i18n/I18nProvider';

/** Latest tape reading per tracked site with its last change; only sites the user measures. */
export function MeasurementsCard({ bySite }: { bySite: Map<BodyMeasurementSite, SeriesPoint[]> }) {
  const { formatDate, t } = useI18n();
  const sites = summarizeSites(bySite);
  const lastDate = sites.reduce<string | undefined>(
    (latest, { latest: reading }) => (!latest || reading.date > latest ? reading.date : latest),
    undefined,
  );

  return (
    <Card as='section' aria-labelledby='body-measurements-title' className={css.section}>
      <div className={css.sectionHeader}>
        <h2 id='body-measurements-title'>{t({ en: 'Measurements', pl: 'Obwody' })}</h2>
        {lastDate ? (
          <time className={css.sectionMeta} dateTime={lastDate}>
            {formatDate(lastDate, { day: 'numeric', month: 'short', weekday: 'short' })}
          </time>
        ) : null}
      </div>
      <MeasurementTiles
        tiles={sites.map(({ change, latest, site }) => ({ change, cm: latest.value, site }))}
      />
    </Card>
  );
}
