import { useEffect, useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ChevronUpIcon, GoalIcon } from 'lucide-react';
import { Btn } from '@/components/ui/btn/Btn';
import { Card } from '@/components/ui/card/Card';
import type { CalorieGoal, CalorieTotals } from '../calories.api';
import { ExtraNutrientsSummary } from './ExtraNutrientsSummary';
import { NutritionMeter } from './NutritionMeter';
import { useCountUp } from './useCountUp';
import css from './DailySummary.module.css';
import { useI18n } from '@/lib/i18n/I18nProvider';

type DailySummaryProps = {
  goal: CalorieGoal | null;
  totals: CalorieTotals;
};

export function DailySummary({ goal, totals }: DailySummaryProps) {
  const { formatWhole, t } = useI18n();
  const shownKcal = useCountUp(totals.kcal);

  const summaryRef = useRef<HTMLDivElement>(null);
  const macrosRef = useRef<HTMLDListElement>(null);
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    const row = macrosRef.current;
    if (!row) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setPinned(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
    });
    observer.observe(row);
    return () => observer.disconnect();
  }, []);

  const macros = (compact: boolean) => (
    <>
      <Macro
        compact={compact}
        goal={goal?.protein}
        label={t({ en: 'Protein', pl: 'Białko' })}
        tone='protein'
        value={totals.protein ?? 0}
      />
      <Macro
        compact={compact}
        goal={goal?.fat}
        label={t({ en: 'Fat', pl: 'Tłuszcz' })}
        tone='fat'
        value={totals.fat ?? 0}
      />
      <Macro
        compact={compact}
        goal={goal?.carbs}
        label={t({ en: 'Carbs', pl: 'Węglowodany' })}
        tone='carbs'
        value={totals.carbs ?? 0}
      />
    </>
  );

  return (
    <>
      <Card
        aria-label={t({
          en: 'Daily nutrition summary',
          pl: 'Dzienne podsumowanie wartości odżywczych',
        })}
        as='section'
        className={css.summary}
        data-appear='1'
        ref={summaryRef}
        tabIndex={-1}
        tone='sky'
      >
        <div className={css.energy}>
          <div className={css.energyTop}>
            <p className={css.energyAmount}>
              <strong>{formatWhole(shownKcal)}</strong>
              <span>
                {goal
                  ? `/ ${formatWhole(goal.kcal)} kcal`
                  : t({ en: 'kcal eaten', pl: 'kcal zjedzone' })}
              </span>
            </p>
            <Btn
              aria-label={goal ? t({ en: 'Edit goals', pl: 'Edytuj cele' }) : undefined}
              className={css.goalAction}
              icon={<GoalIcon aria-hidden='true' />}
              iconOnly={Boolean(goal)}
              isLink
              radius='pill'
              render={<Link to='/calories/goals' />}
              size='sm'
              variant='ghost'
            >
              {goal ? null : t({ en: 'Set goals', pl: 'Ustaw cele' })}
            </Btn>
          </div>
          {goal ? (
            <>
              <NutritionMeter goal={goal.kcal} size='lg' value={totals.kcal} />
              <EnergyStatus consumed={totals.kcal} goal={goal.kcal} />
            </>
          ) : (
            <p className={css.energyHint}>
              {t({
                en: 'Set a daily goal to see how much is left.',
                pl: 'Ustaw dzienny cel, aby zobaczyć, ile zostało.',
              })}
            </p>
          )}
        </div>

        <dl className={css.macros} ref={macrosRef}>
          {macros(false)}
        </dl>
        <ExtraNutrientsSummary goal={goal} totals={totals} />
      </Card>
      <div className={css.pinnedBar} data-visible={pinned || undefined} inert={!pinned}>
        <div
          className={css.pinnedEnergy}
          data-over={(goal && totals.kcal > goal.kcal) || undefined}
        >
          {goal ? <NutritionMeter goal={goal.kcal} size='overlay' value={totals.kcal} /> : null}
          <span className={css.macroValue}>
            <strong>{formatWhole(totals.kcal)}</strong>
            {goal ? `/${formatWhole(goal.kcal)}` : null} kcal
          </span>
          <ChevronUpIcon aria-hidden='true' size={16} />
        </div>
        <dl className={css.macros}>{macros(true)}</dl>
        <button
          aria-label={t({ en: 'Return to daily summary', pl: 'Wróć do podsumowania dnia' })}
          className={css.returnButton}
          onClick={() => {
            const summary = summaryRef.current;
            summary?.focus({ preventScroll: true });
            summary?.scrollIntoView({
              behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
                ? 'instant'
                : 'smooth',
              block: 'start',
            });
          }}
          type='button'
        />
      </div>
    </>
  );
}

function EnergyStatus({ consumed, goal }: { consumed: number; goal: number }) {
  const { formatNumber, formatWhole, t } = useI18n();
  const isOver = consumed > goal;

  return (
    <p className={css.energyStatus} data-over={isOver || undefined}>
      <span>
        <strong>{formatWhole(Math.abs(goal - consumed))}</strong> kcal{' '}
        {isOver ? t({ en: 'over goal', pl: 'ponad cel' }) : t({ en: 'left', pl: 'zostało' })}
      </span>
      {goal > 0 ? (
        <span>{formatNumber(consumed / goal, { maximumFractionDigits: 0, style: 'percent' })}</span>
      ) : null}
    </p>
  );
}

function Macro({
  compact,
  goal,
  label,
  tone,
  value,
}: {
  compact: boolean;
  goal: number | null | undefined;
  label: string;
  tone: 'protein' | 'fat' | 'carbs';
  value: number;
}) {
  const { formatWhole } = useI18n();
  const hasGoal = goal !== null && goal !== undefined;

  return (
    <div className={css.macro} data-over={(hasGoal && value > goal) || undefined} data-tone={tone}>
      <dt>{label}</dt>
      <dd className={css.macroValue}>
        <strong>{formatWhole(value)}</strong>
        {hasGoal ? `${compact ? '/' : ' / '}${formatWhole(goal)}` : null}
        {compact ? 'g' : ' g'}
      </dd>
      {hasGoal ? (
        <dd className={css.macroMeter}>
          <NutritionMeter goal={goal} size={compact ? 'overlay' : 'sm'} value={value} />
        </dd>
      ) : null}
    </div>
  );
}
