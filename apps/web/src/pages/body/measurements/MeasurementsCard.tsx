import type { BodyMeasurementSite } from '@veles/db/schema';
import { Link } from '@tanstack/react-router';
import { PlusIcon } from 'lucide-react';
import { Btn } from '@/components/ui/btn/Btn';
import { Card } from '@/components/ui/card/Card';
import type { SeriesPoint } from '../chart/chartCalculations';
import css from '../BodyPage.module.css';
import { summarizeSites } from './measurementReadings';
import { MeasurementTiles } from './MeasurementTiles';
import { useI18n } from '@/lib/i18n/I18nProvider';

type MeasurementsCardProps = {
  bySite: Map<BodyMeasurementSite, SeriesPoint[]>;
  onSelect: (site: BodyMeasurementSite) => void;
  selected: BodyMeasurementSite | null;
};

/** Latest tape reading per site with its last change; a tile tap charts that site. */
export function MeasurementsCard({ bySite, onSelect, selected }: MeasurementsCardProps) {
  const { formatDate, t } = useI18n();
  const sites = summarizeSites(bySite);
  const lastDate = sites.reduce<string | undefined>(
    (latest, { latest: reading }) => (!latest || reading.date > latest ? reading.date : latest),
    undefined,
  );

  return (
    <Card as='section' aria-labelledby='body-measurements-title' className={css.section}>
      <div className={css.sectionHeader}>
        <div>
          <h2 id='body-measurements-title'>{t({ en: 'Measurements', pl: 'Obwody' })}</h2>
          {lastDate ? (
            <time className={css.sectionMeta} dateTime={lastDate}>
              {formatDate(lastDate, { day: 'numeric', month: 'short', weekday: 'short' })}
            </time>
          ) : null}
        </div>
        <Btn
          icon={<PlusIcon aria-hidden='true' />}
          isLink
          radius='pill'
          render={<Link to='/body/add' />}
          size='sm'
          variant='outlineMain'
        >
          {t({ en: 'Measure', pl: 'Zmierz' })}
        </Btn>
      </div>
      {sites.length > 0 ? (
        <MeasurementTiles
          onSelect={onSelect}
          selected={selected}
          tiles={sites.map(({ change, latest, site }) => ({ change, cm: latest.value, site }))}
        />
      ) : (
        <p className={css.sectionEmpty}>
          {t({
            en: 'A tape measure shows fat loss and muscle gain that the scale hides.',
            pl: 'Centymetr pokaże spadek tłuszczu i przyrost mięśni, których nie widać na wadze.',
          })}
        </p>
      )}
    </Card>
  );
}
