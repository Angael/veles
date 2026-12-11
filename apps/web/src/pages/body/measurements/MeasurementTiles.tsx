import type { BodyMeasurementSite } from '@veles/db/schema';
import css from './MeasurementTiles.module.css';
import { metricColor } from '../chart/bodyMetrics';
import { CM_DIGITS, MEASUREMENT_SITES } from './measurementSites';
import { useI18n } from '@/lib/i18n/I18nProvider';

export type MeasurementTile = {
  site: BodyMeasurementSite;
  cm: number;
  /** Change since the previous reading of this site; undefined when there is none. */
  change: number | undefined;
  /** Which tape days the value and change come from, when that is not obvious from context. */
  note?: string;
};

/** Compact grid of tape readings with their change; the dot matches the site's chart line. */
export function MeasurementTiles({ tiles }: { tiles: MeasurementTile[] }) {
  const { formatNumber, t } = useI18n();

  return (
    <ul className={css.grid}>
      {tiles.map(({ change, cm, note, site }) => {
        return (
          <li className={css.tile} key={site}>
            <span className={css.label}>
              <span className={css.dot} style={{ background: metricColor(site) }} />
              {t(MEASUREMENT_SITES[site].label)}
            </span>
            <span className={css.value}>
              {formatNumber(cm, CM_DIGITS)}
              <span className={css.unit}> cm</span>
            </span>
            <span className={css.change} data-flat={change ? undefined : ''}>
              {change === undefined
                ? '—'
                : formatNumber(change, { ...CM_DIGITS, signDisplay: 'exceptZero' })}
            </span>
            {note ? <span className={css.note}>{note}</span> : null}
          </li>
        );
      })}
    </ul>
  );
}
