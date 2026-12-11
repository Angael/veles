import type { CalorieGoal, CalorieTotals } from '../calories.api';
import { NutritionMeter } from './NutritionMeter';
import css from './ExtraNutrientsSummary.module.css';
import { useShowExtraNutrients } from '@/lib/extraNutrientsVisibility';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { EXTRA_NUTRIENTS, type ExtraNutrient } from '@/lib/nutrition';
import {
  EXTRA_NUTRIENT_FRACTION_DIGITS,
  EXTRA_NUTRIENT_LABELS,
  EXTRA_NUTRIENT_SHORT_LABELS,
} from '@/lib/nutritionLabels';

/** Fiber is a minimum to reach; the others are maximums, so only they can go over. */
const MINIMUM_TARGETS = new Set<ExtraNutrient>(['fiber']);

/** Compact day row of saturated fat, salt, and fiber under the macros, with their own goals. */
export function ExtraNutrientsSummary({
  goal,
  totals,
}: {
  goal: CalorieGoal | null;
  totals: CalorieTotals;
}) {
  const { t } = useI18n();
  const visible = useShowExtraNutrients();
  if (!visible) return null;

  return (
    <dl
      aria-label={t({
        en: 'Saturated fat, salt, and fiber',
        pl: 'Tłuszcze nasycone, sól i błonnik',
      })}
      className={css.extras}
    >
      {EXTRA_NUTRIENTS.map((key) => (
        <ExtraNutrientItem
          goal={goal?.[key] ?? null}
          key={key}
          nutrient={key}
          value={totals[key] ?? 0}
        />
      ))}
    </dl>
  );
}

function ExtraNutrientItem({
  goal,
  nutrient,
  value,
}: {
  goal: number | null;
  nutrient: ExtraNutrient;
  value: number;
}) {
  const { formatNumber, t } = useI18n();
  const format = (amount: number) =>
    formatNumber(amount, { maximumFractionDigits: EXTRA_NUTRIENT_FRACTION_DIGITS[nutrient] });
  const isMinimum = MINIMUM_TARGETS.has(nutrient);
  const isOver = goal !== null && !isMinimum && value > goal;
  const isReached = goal !== null && isMinimum && value >= goal;

  return (
    <div
      className={css.item}
      data-nutrient={nutrient}
      data-over={isOver || undefined}
      data-reached={isReached || undefined}
    >
      <dt title={t(EXTRA_NUTRIENT_LABELS[nutrient])}>{t(EXTRA_NUTRIENT_SHORT_LABELS[nutrient])}</dt>
      <dd className={css.value}>
        <strong>{format(value)}</strong>
        {goal === null ? null : ` / ${isMinimum ? '≥' : ''}${format(goal)}`} g
      </dd>
      {goal === null ? null : (
        <dd className={css.meter}>
          <NutritionMeter goal={goal} size='xs' value={isMinimum ? Math.min(value, goal) : value} />
        </dd>
      )}
    </div>
  );
}
