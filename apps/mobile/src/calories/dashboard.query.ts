import { type QueryClient, queryOptions, useMutation, useQuery } from '@tanstack/react-query';
import { calorieWeekStart } from '@/pages/calories/calorieHelpers';
import type { CalorieDashboardDay } from '@/pages/calories/calories.api';
import { type ApiInput, callApi } from '../api/callApi';
import { t } from '../i18n';
import { useToday } from '../useToday';

/** Every query that a food log or goal changes. */
export const calorieDashboardKey = ['calorie-dashboard'] as const;

/** The whole Monday to Sunday week that has `date`. */
export function calorieDashboardQueryOptions(date: string) {
  const weekStart = calorieWeekStart(date);
  return queryOptions({
    queryFn: () => callApi('getCalorieDashboard', { date: weekStart }),
    queryKey: [...calorieDashboardKey, weekStart],
    staleTime: 30_000,
  });
}

/** One day out of its week; undefined until the week is loaded. */
export function useCalorieDay(date: string) {
  const query = useQuery(calorieDashboardQueryOptions(date));
  return { ...query, day: query.data?.days.find((day) => day.date === date) };
}

/** Daily limits that color the salt and saturated fat of one food. */
export function useExtraNutrientLimits() {
  const date = useToday();
  return useQuery({
    queryFn: () => callApi('getExtraNutrientLimits', { date }),
    queryKey: [...calorieDashboardKey, 'extra-nutrient-limits', date],
    staleTime: 5 * 60_000,
  }).data;
}

export const latestWeightQueryOptions = queryOptions({
  queryFn: () => callApi('getLatestWeightKg', undefined),
  queryKey: ['latest-weight'],
});

export function patchDay(
  client: QueryClient,
  date: string,
  patch: (day: CalorieDashboardDay) => CalorieDashboardDay,
) {
  client.setQueryData(calorieDashboardQueryOptions(date).queryKey, (week) =>
    week ? { ...week, days: week.days.map((day) => (day.date === date ? patch(day) : day)) } : week,
  );
}

type DayNoteVariables = { date: string; note?: string; offPlan?: boolean };

/** Saves the note or the cheat-day flag; the screen shows the change before the server answers. */
export function useSetDayNoteMutation() {
  return useMutation({
    meta: {
      error: t({ en: 'Could not save the day note', pl: 'Nie udało się zapisać notatki dnia' }),
    },
    mutationFn: (data: DayNoteVariables) => callApi('setFoodDayNote', data),
    onMutate: async ({ date, note, offPlan }, { client }) => {
      await client.cancelQueries({ queryKey: calorieDashboardQueryOptions(date).queryKey });
      patchDay(client, date, (day) => ({
        ...day,
        ...(note === undefined ? {} : { note: note.trim() || null }),
        ...(offPlan === undefined ? {} : { offPlan }),
      }));
    },
    onError: (_error, { date }, _result, { client }) =>
      client.invalidateQueries({ queryKey: calorieDashboardQueryOptions(date).queryKey }),
  });
}

export function useSetGoalMutation() {
  return useMutation({
    meta: {
      invalidate: [calorieDashboardKey],
      success: t({ en: 'Goals saved', pl: 'Zapisano cele' }),
    },
    mutationFn: (data: ApiInput<'setDailyCalorieGoal'>) => callApi('setDailyCalorieGoal', data),
  });
}
