import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import clsx from 'clsx';
import { addDays, format, isAfter, isBefore, parseISO } from 'date-fns';
import { CalendarDaysIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import type { CalorieDashboard, CalorieDashboardDay } from '../calories.api';
import { calorieDashboardQueryOptions } from '../calories.query';
import { CalorieOverview } from './CalorieOverview';
import { useCaloriesReturnScrollOrigin } from '../caloriesReturnScroll';
import { CALORIE_DATE_FORMAT, calorieWeekDates, calorieWeekStart } from '../calorieHelpers';
import { Btn } from '@/components/ui/btn/Btn';
import css from './CaloriesPage.module.css';
import { useI18n } from '@/lib/i18n/I18nProvider';

type CaloriesPageProps = {
  dashboard: CalorieDashboard;
  date: string;
  linkedFoodId?: string;
  /** The phone search takeover is open; kept in the URL so back closes it. */
  searchOpen: boolean;
  today: string;
};

export function CaloriesPage({
  dashboard,
  date,
  linkedFoodId,
  searchOpen,
  today: todayDate,
}: CaloriesPageProps) {
  const { dateLocale, t } = useI18n();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  useCaloriesReturnScrollOrigin();
  const today = parseISO(todayDate);
  const selectedDay = dashboard.days.find((day) => day.date === date);

  if (!selectedDay) {
    throw new Error(`Calorie dashboard does not contain selected date ${date}.`);
  }

  /** Previous week lands on its Sunday, next week on its Monday — the days adjacent to the current week. */
  function adjacentWeekDate(direction: -1 | 1) {
    const weekStart = parseISO(calorieWeekStart(date));
    return format(addDays(weekStart, direction === -1 ? -1 : 7), CALORIE_DATE_FORMAT);
  }

  function prefetchWeek(direction: -1 | 1) {
    void queryClient.prefetchQuery(calorieDashboardQueryOptions(adjacentWeekDate(direction)));
  }

  function shiftWeek(direction: -1 | 1) {
    void navigate({
      replace: true,
      search: { date: adjacentWeekDate(direction) },
      to: '/calories',
    });
  }
  return (
    <main className={css.page}>
      <div className={css.dateControls} data-appear>
        <TodayButton current={date === todayDate} />

        <div className={css.dayStrip}>
          <Btn
            aria-label={t({ en: 'Previous week', pl: 'Poprzedni tydzień' })}
            className={css.dayNav}
            icon={<ChevronLeftIcon aria-hidden='true' />}
            iconOnly
            onClick={() => shiftWeek(-1)}
            onFocus={() => prefetchWeek(-1)}
            onPointerEnter={() => prefetchWeek(-1)}
            onTouchStart={() => prefetchWeek(-1)}
            size='sm'
            variant='ghost'
          />
          <ToggleGroup
            aria-label={t({ en: 'Diary week', pl: 'Tydzień dziennika' })}
            className={css.dayOptions}
            onValueChange={(values) => {
              const selected = values[0];
              if (selected)
                void navigate({ replace: true, search: { date: selected }, to: '/calories' });
            }}
            value={[date]}
          >
            {calorieWeekDates(date).map((day) => {
              const parsedDay = parseISO(day);
              const dayStatus = dashboard.days.find((status) => status.date === day);
              const isFuture = isAfter(parsedDay, today);
              const isToday = day === todayDate;
              const isPast = isBefore(parsedDay, today);
              const statusClass = getDayStatusClass(isPast, dayStatus);

              return (
                <Toggle
                  className={clsx(
                    css.day,
                    isFuture && css.futureDay,
                    isToday && css.todayDay,
                    statusClass,
                    dayStatus?.offPlan && css.offPlanDay,
                  )}
                  key={day}
                  value={day}
                >
                  <span className={css.compactDay}>
                    {format(parsedDay, 'EEEEE', { locale: dateLocale })}
                  </span>
                  <span className={css.expandedDay}>
                    {format(parsedDay, 'EEEE', { locale: dateLocale })}
                  </span>
                  <strong className={css.compactDay}>{format(parsedDay, 'd')}</strong>
                  <strong className={css.expandedDay}>{format(parsedDay, 'dd.MM')}</strong>
                  <DayProgress
                    dayStatus={dayStatus}
                    isFuture={isFuture}
                    isPast={isPast}
                    isToday={isToday}
                  />
                </Toggle>
              );
            })}
          </ToggleGroup>
          <Btn
            aria-label={t({ en: 'Next week', pl: 'Następny tydzień' })}
            className={css.dayNav}
            icon={<ChevronRightIcon aria-hidden='true' />}
            iconOnly
            onClick={() => shiftWeek(1)}
            onFocus={() => prefetchWeek(1)}
            onPointerEnter={() => prefetchWeek(1)}
            onTouchStart={() => prefetchWeek(1)}
            size='sm'
            variant='ghost'
          />
        </div>
      </div>

      <CalorieOverview
        day={selectedDay}
        key={date}
        linkedFoodId={linkedFoodId}
        searchOpen={searchOpen}
      />
    </main>
  );
}

export function TodayButton({ current, mobile = false }: { current: boolean; mobile?: boolean }) {
  const { t } = useI18n();
  const navigate = useNavigate();

  return (
    <Btn
      className={mobile ? css.mobileToday : css.todayButton}
      disabled={current}
      icon={<CalendarDaysIcon aria-hidden='true' />}
      onClick={() => void navigate({ replace: true, search: {}, to: '/calories' })}
      variant={current ? 'outlineMain' : 'main'}
    >
      {t({ en: 'Today', pl: 'Dzisiaj' })}
    </Btn>
  );
}

/** Shows kcal goal progress while keeping today's state neutral. */
function DayProgress({
  dayStatus,
  isFuture,
  isPast,
  isToday,
}: {
  dayStatus: CalorieDashboardDay | undefined;
  isFuture: boolean;
  isPast: boolean;
  isToday: boolean;
}) {
  const { formatWhole, t } = useI18n();
  if (!dayStatus?.goal) return null;

  const goalKcal = dayStatus.goal.kcal;
  const consumedKcal = dayStatus.totals.kcal;
  const progress = progressFor(consumedKcal, goalKcal);
  const overProgress =
    isPast && consumedKcal > goalKcal ? progressFor(consumedKcal - goalKcal, goalKcal) : null;
  const fillClass = getDayProgressClass(isToday, isFuture, dayStatus.withinKcalGoal);

  return (
    <span
      aria-label={t({
        en: `${formatWhole(consumedKcal)} of ${formatWhole(goalKcal)} kcal`,
        pl: `${formatWhole(consumedKcal)} z ${formatWhole(goalKcal)} kcal`,
      })}
      aria-valuemax={goalKcal}
      aria-valuemin={0}
      aria-valuenow={Math.min(consumedKcal, goalKcal)}
      className={css.dayProgress}
      role='progressbar'
    >
      <span
        aria-hidden='true'
        className={clsx(css.dayProgressFill, fillClass)}
        style={{ width: `${progress}%` }}
      />
      {overProgress === null ? null : (
        <span
          aria-hidden='true'
          className={css.dayProgressOver}
          style={{ width: `${overProgress}%` }}
        />
      )}
    </span>
  );
}

function getDayStatusClass(isPast: boolean, dayStatus: CalorieDashboardDay | undefined) {
  if (!isPast || !dayStatus?.hasLogs) return undefined;
  if (dayStatus.withinKcalGoal === true) return css.dayWithinGoal;
  if (dayStatus.overKcalGoal) return css.dayOverGoal;
  return css.dayLogged;
}

function getDayProgressClass(isToday: boolean, isFuture: boolean, withinKcalGoal: boolean | null) {
  if (isToday) return css.dayProgressToday;
  if (isFuture) return css.dayProgressFuture;
  if (withinKcalGoal) return css.dayProgressSuccess;
  return css.dayProgressFill;
}

function progressFor(value: number, goal: number) {
  if (goal <= 0) return value > 0 ? 100 : 0;
  return Math.min(Math.max((value / goal) * 100, 0), 100);
}
