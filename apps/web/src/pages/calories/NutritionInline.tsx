import clsx from 'clsx';
import type { ReactNode } from 'react';
import { ExtraNutrientsInline } from '@/components/ui/extra-nutrients/ExtraNutrientsInline';
import type { ExtraNutrients } from '@/lib/nutrition';
import css from './NutritionInline.module.css';
import { useI18n } from '@/lib/i18n/I18nProvider';

type NutritionInlineProps = {
  kcal: number;
  /** Untracked macros (null) show as 0. */
  protein: number | null;
  fat: number | null;
  carbs: number | null;
  energyDisplay?: 'always' | 'phone';
  /** Shown beside kcal, e.g. the portion weight. */
  energyMeta?: ReactNode;
  /** Saturated fat, salt, and fiber; a smaller row under the macros. */
  extras?: ExtraNutrients | null;
  /** Hides protein, fat, carbs, and extras for kcal-only rows. */
  hideMacros?: boolean;
  stacked?: boolean;
};

export function NutritionInline({
  kcal,
  protein,
  fat,
  carbs,
  energyDisplay = 'always',
  energyMeta,
  extras,
  hideMacros = false,
  stacked = false,
}: NutritionInlineProps) {
  const { formatWhole } = useI18n();

  return (
    <div className={clsx(css.root, stacked && css.stacked)}>
      <div className={energyDisplay === 'phone' ? css.energyPhoneOnly : css.energy}>
        <strong>{formatWhole(kcal)}</strong>
        <span>kcal</span>
        {energyMeta ? <span className={css.energyMeta}>{energyMeta}</span> : null}
      </div>
      {hideMacros ? null : (
        <div className={css.macros}>
          <div className={css.macro}>
            {formatWhole(protein ?? 0)}
            <span className={css.unit}>g</span>
          </div>
          <div className={css.macro}>
            {formatWhole(fat ?? 0)}
            <span className={css.unit}>g</span>
          </div>
          <div className={css.macro}>
            {formatWhole(carbs ?? 0)}
            <span className={css.unit}>g</span>
          </div>
        </div>
      )}
      {hideMacros ? null : <ExtraNutrientsInline className={css.extras} values={extras} />}
    </div>
  );
}
