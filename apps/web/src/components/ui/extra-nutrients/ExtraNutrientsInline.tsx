import clsx from 'clsx';
import { useExtraNutrientLimits } from '@/lib/extraNutrientLimits.query';
import { useShowExtraNutrients } from '@/lib/extraNutrientsVisibility';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { EXTRA_NUTRIENTS, type ExtraNutrients } from '@/lib/nutrition';
import { EXTRA_NUTRIENT_FRACTION_DIGITS, EXTRA_NUTRIENT_SHORT_LABELS } from '@/lib/nutritionLabels';
import css from './ExtraNutrientsInline.module.css';

type ExtraNutrientsInlineProps = {
  className?: string;
  values: ExtraNutrients | null | undefined;
};

/** How much of the daily limit one amount uses; drives the number's color. */
function limitLevel(value: number, limit: number) {
  if (value > limit) return 'over';
  const share = limit > 0 ? value / limit : 0;
  if (share < 0.15) return 'low';
  return share < 0.35 ? 'medium' : 'high';
}

/**
 * Plain secondary text of salt, saturated fat, and fiber under the macros. Numbers of maximums are
 * colored by their share of the daily limit; fiber is a minimum, so it stays neutral. Untracked (null) nutrients are left out; nothing renders when the user hides them.
 */
export function ExtraNutrientsInline({ className, values }: ExtraNutrientsInlineProps) {
  const { formatNumber, t } = useI18n();
  const visible = useShowExtraNutrients();
  const limits = useExtraNutrientLimits();
  const tracked = EXTRA_NUTRIENTS.filter(
    (key) => values?.[key] !== null && values?.[key] !== undefined,
  );

  if (!visible || !values || tracked.length === 0) return null;

  return (
    <ul className={clsx(css.root, className)}>
      {tracked.map((key) => {
        const value = values[key] ?? 0;
        const limit = key === 'fiber' ? null : limits?.[key];

        return (
          <li key={key}>
            <span
              className={css.value}
              data-level={
                limit === null || limit === undefined ? undefined : limitLevel(value, limit)
              }
            >
              {formatNumber(value, {
                maximumFractionDigits: EXTRA_NUTRIENT_FRACTION_DIGITS[key],
              })}
            </span>{' '}
            g {t(EXTRA_NUTRIENT_SHORT_LABELS[key])}
          </li>
        );
      })}
    </ul>
  );
}
