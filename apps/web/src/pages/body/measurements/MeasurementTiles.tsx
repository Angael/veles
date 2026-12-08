import type { BodyMeasurementSite } from '@veles/db/schema';
import clsx from 'clsx';
import css from './MeasurementTiles.module.css';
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

type MeasurementTilesProps = {
  tiles: MeasurementTile[];
  /** Makes tiles buttons that pick a site, e.g. to chart it. */
  onSelect?: (site: BodyMeasurementSite) => void;
  selected?: BodyMeasurementSite | null;
};

/** Compact grid of tape readings with their change; tappable when a site can be charted. */
export function MeasurementTiles({ onSelect, selected, tiles }: MeasurementTilesProps) {
  const { formatNumber, t } = useI18n();

  return (
    <ul className={css.grid}>
      {tiles.map(({ change, cm, note, site }) => {
        const label = t(MEASUREMENT_SITES[site].label);
        const content = (
          <>
            <span className={css.label}>{label}</span>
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
          </>
        );

        return (
          <li key={site}>
            {onSelect ? (
              <button
                aria-pressed={selected === site}
                className={clsx(css.tile, css.button)}
                onClick={() => onSelect(site)}
                type='button'
              >
                {content}
              </button>
            ) : (
              <div className={css.tile}>{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
