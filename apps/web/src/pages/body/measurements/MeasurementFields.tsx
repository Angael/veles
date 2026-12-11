import type { BodyMeasurementSite } from '@veles/db/schema';
import type { KeyboardEvent } from 'react';
import { NumberInput } from '@/components/ui/number-input/NumberInput';
import css from './MeasurementFields.module.css';
import {
  CM_DIGITS,
  MAX_MEASUREMENT_CM,
  MEASUREMENT_SITES,
  type MeasurementsCm,
  MIN_MEASUREMENT_CM,
} from './measurementSites';
import { useI18n } from '@/lib/i18n/I18nProvider';

export type MeasurementValues = Partial<Record<BodyMeasurementSite, number | null>>;

type MeasurementFieldsProps = {
  /** Rows to show: the sites the user tracks plus any added in this form. */
  sites: BodyMeasurementSite[];
  values: MeasurementValues;
  onChange: (site: BodyMeasurementSite, cm: number | null) => void;
  /** Called when a row gets focus, so a prefilled value counts as measured. */
  onTouch?: (site: BodyMeasurementSite) => void;
  /** Saved readings shown as placeholders when a field is blank. */
  placeholders?: MeasurementsCm;
  /** Prefilled rows not confirmed yet; they look muted and are not saved. */
  untouched?: ReadonlySet<BodyMeasurementSite>;
};

/**
 * One row per tape site with its placement hint and −/+ steppers. Focus selects the value so a
 * new reading replaces the old one, and Enter jumps to the next site like a paper form.
 */
export function MeasurementFields({
  onChange,
  onTouch,
  placeholders = {},
  sites,
  untouched,
  values,
}: MeasurementFieldsProps) {
  const { formatNumber, t } = useI18n();

  if (sites.length === 0) {
    return null;
  }

  return (
    <fieldset className={css.fieldset}>
      <legend>{t({ en: 'Measurements', pl: 'Obwody' })}</legend>
      <div className={css.rows} onKeyDown={focusNextOnEnter}>
        {sites.map((site) => {
          const info = MEASUREMENT_SITES[site];
          const placeholder = placeholders[site];

          return (
            <label
              className={css.row}
              data-untouched={untouched?.has(site) ? '' : undefined}
              key={site}
              onFocus={() => onTouch?.(site)}
            >
              <span className={css.name}>
                <span>{t(info.label)}</span>
                <span className={css.hint}>{t(info.hint)}</span>
              </span>
              <NumberInput
                enterKeyHint='next'
                inputClassName={css.input}
                max={MAX_MEASUREMENT_CM}
                min={MIN_MEASUREMENT_CM}
                onValueChange={(cm) => onChange(site, cm)}
                placeholder={placeholder === undefined ? '' : formatNumber(placeholder, CM_DIGITS)}
                selectOnFocus
                stepperStep={0.1}
                suffix='cm'
                value={values[site] ?? null}
              />
            </label>
          );
        })}
      </div>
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
