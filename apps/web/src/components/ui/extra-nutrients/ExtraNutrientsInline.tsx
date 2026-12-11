import clsx from 'clsx';
import { useShowExtraNutrients } from '@/lib/extraNutrientsVisibility';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { EXTRA_NUTRIENTS, type ExtraNutrients } from '@/lib/nutrition';
import { EXTRA_NUTRIENT_FRACTION_DIGITS, EXTRA_NUTRIENT_SHORT_LABELS } from '@/lib/nutritionLabels';
import css from './ExtraNutrientsInline.module.css';

type ExtraNutrientsInlineProps = {
  className?: string;
  values: ExtraNutrients | null | undefined;
};

/**
 * Compact secondary row of saturated fat, salt, and fiber, shown under the macros and smaller than
 * them. Untracked (null) nutrients are left out; nothing renders when the user hides them.
 */
export function ExtraNutrientsInline({ className, values }: ExtraNutrientsInlineProps) {
  const { formatNumber, t } = useI18n();
  const visible = useShowExtraNutrients();
  const tracked = EXTRA_NUTRIENTS.filter(
    (key) => values?.[key] !== null && values?.[key] !== undefined,
  );

  if (!visible || !values || tracked.length === 0) return null;

  return (
    <ul className={clsx(css.root, className)}>
      {tracked.map((key) => (
        <li className={css.item} data-nutrient={key} key={key}>
          <strong>
            {formatNumber(values[key] ?? 0, {
              maximumFractionDigits: EXTRA_NUTRIENT_FRACTION_DIGITS[key],
            })}
            <span className={css.unit}>g</span>
          </strong>
          <span className={css.label}>{t(EXTRA_NUTRIENT_SHORT_LABELS[key])}</span>
        </li>
      ))}
    </ul>
  );
}
