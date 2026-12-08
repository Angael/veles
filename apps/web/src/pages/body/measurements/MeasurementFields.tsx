import type { BodyMeasurementSite } from '@veles/db/schema';
import { ChevronDownIcon } from 'lucide-react';
import { type KeyboardEvent, useState } from 'react';
import { Btn } from '@/components/ui/btn/Btn';
import { NumberInput } from '@/components/ui/number-input/NumberInput';
import css from './MeasurementFields.module.css';
import {
  CM_DIGITS,
  MAX_MEASUREMENT_CM,
  MEASUREMENT_SITE_KEYS,
  MEASUREMENT_SITES,
  type MeasurementsCm,
  MIN_MEASUREMENT_CM,
} from './measurementSites';
import { useI18n } from '@/lib/i18n/I18nProvider';

/** Sites a first-time user sees before opening the rest; the ones that change most with diet. */
const STARTER_SITES: BodyMeasurementSite[] = ['waist', 'belly', 'hips', 'chest'];

export type MeasurementValues = Partial<Record<BodyMeasurementSite, number | null>>;

type MeasurementFieldsProps = {
  onChange: (site: BodyMeasurementSite, cm: number | null) => void;
  /** Latest saved readings, shown as placeholders so the user knows what to beat. */
  previous: MeasurementsCm;
  values: MeasurementValues;
};

/**
 * One row per tape site with its placement hint. Shows the sites the user already tracks (or a
 * starter set), keeps the rest one tap away, and lets Enter jump to the next site.
 */
export function MeasurementFields({ onChange, previous, values }: MeasurementFieldsProps) {
  const { formatNumber, t } = useI18n();
  const [tracked] = useState(() => {
    const used = MEASUREMENT_SITE_KEYS.filter(
      (site) => previous[site] !== undefined || typeof values[site] === 'number',
    );
    return used.length > 0 ? used : STARTER_SITES;
  });
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? MEASUREMENT_SITE_KEYS : tracked;
  const hiddenCount = MEASUREMENT_SITE_KEYS.length - tracked.length;

  return (
    <fieldset className={css.fieldset}>
      <legend>{t({ en: 'Measurements', pl: 'Obwody' })}</legend>
      <div className={css.rows} onKeyDown={focusNextOnEnter}>
        {visible.map((site) => {
          const info = MEASUREMENT_SITES[site];
          const last = previous[site];

          return (
            <label className={css.row} key={site}>
              <span className={css.name}>
                <span>{t(info.label)}</span>
                <span className={css.hint}>{t(info.hint)}</span>
              </span>
              <NumberInput
                enterKeyHint='next'
                max={MAX_MEASUREMENT_CM}
                min={MIN_MEASUREMENT_CM}
                onValueChange={(cm) => onChange(site, cm)}
                placeholder={last === undefined ? '' : formatNumber(last, CM_DIGITS)}
                stepperStep={0.1}
                steppers={false}
                suffix='cm'
                value={values[site] ?? null}
              />
            </label>
          );
        })}
      </div>
      {hiddenCount > 0 && !showAll ? (
        <Btn
          className={css.more}
          icon={<ChevronDownIcon aria-hidden='true' />}
          onClick={() => setShowAll(true)}
          size='sm'
          variant='ghost'
        >
          {t({ en: `More sites (${hiddenCount})`, pl: `Więcej miejsc (${hiddenCount})` })}
        </Btn>
      ) : null}
    </fieldset>
  );
}

/** Moves focus down the list like a paper form; the last field keeps Enter for submitting. */
function focusNextOnEnter(event: KeyboardEvent<HTMLDivElement>) {
  if (event.key !== 'Enter' || !(event.target instanceof HTMLInputElement)) {
    return;
  }

  const inputs = [...event.currentTarget.querySelectorAll('input:not([type="hidden"])')];
  const next = inputs[inputs.indexOf(event.target) + 1];

  if (next instanceof HTMLInputElement) {
    event.preventDefault();
    next.focus();
  }
}
