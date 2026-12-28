import { type QueryClient, queryOptions, useMutation } from '@tanstack/react-query';
import { productCountText } from '@/pages/calories/calorieHelpers';
import type { CalorieDashboardDay, CalorieLog } from '@/pages/calories/calories.api';
import { type ApiInput, callApi } from '../api/callApi';
import { formatDate, t } from '../i18n';
import type { PickedPhoto } from '../ui/photos';
import { showToast } from '../ui/toast';
import { calorieDashboardKey, calorieDashboardQueryOptions, patchDay } from './dashboard.query';
import { toFoodForm } from './foodForm';

const invalidate = [calorieDashboardKey];
const TOTAL_FIELDS = ['kcal', 'protein', 'fat', 'carbs', 'saturatedFat', 'salt', 'fiber'] as const;

function withoutLogs(day: CalorieDashboardDay, ids: string[]): CalorieDashboardDay {
  const removed = day.logs.filter((log) => ids.includes(log.id));
  const totals = { ...day.totals };
  for (const field of TOTAL_FIELDS) {
    const sum = removed.reduce((total, log) => total + (log[field] ?? 0), 0);
    totals[field] = Math.max(0, (totals[field] ?? 0) - sum);
  }
  const logs = day.logs.filter((log) => !ids.includes(log.id));
  return { ...day, hasLogs: logs.length > 0, logs, totals };
}

/** Removes the rows and their kcal at once and returns the week for a rollback. */
async function removeFromDay(client: QueryClient, date: string, ids: string[]) {
  const { queryKey } = calorieDashboardQueryOptions(date);
  await client.cancelQueries({ queryKey });
  const before = client.getQueryData(queryKey);
  patchDay(client, date, (day) => withoutLogs(day, ids));
  return { before };
}

type LogsVariables = { date: string; ids: string[] };

/** Deletes logs; the rows disappear at once and come back only when the server refuses. */
export function useDeleteLogsMutation() {
  return useMutation({
    meta: {
      error: t({ en: 'Could not delete products', pl: 'Nie udało się usunąć produktów' }),
      invalidate,
    },
    mutationFn: ({ ids }: LogsVariables) => callApi('deleteFoodLogs', { ids }),
    onMutate: ({ date, ids }, { client }) => removeFromDay(client, date, ids),
    onError: (_error, { date }, context, { client }) => {
      if (context?.before) {
        client.setQueryData(calorieDashboardQueryOptions(date).queryKey, context.before);
      }
    },
  });
}

export function useMultiplyLogsMutation() {
  return useMutation({
    meta: {
      error: t({ en: 'Could not multiply products', pl: 'Nie udało się pomnożyć produktów' }),
      invalidate,
    },
    mutationFn: (data: { factor: number; ids: string[] }) => callApi('multiplyFoodLogs', data),
  });
}

export type LogsDateMode = 'copy' | 'move';

/** Moves or copies logs to another day. */
export function useLogsDateMutation(mode: LogsDateMode) {
  return useMutation({
    meta: {
      error:
        mode === 'move'
          ? t({ en: 'Could not move products', pl: 'Nie udało się przenieść produktów' })
          : t({ en: 'Could not copy products', pl: 'Nie udało się skopiować produktów' }),
      invalidate,
    },
    mutationFn: (data: LogsVariables) =>
      callApi(mode === 'move' ? 'moveFoodLogs' : 'copyFoodLogs', data),
    onSuccess: (_data, { date, ids }) => {
      const products = t(productCountText(ids.length));
      const day = formatDate(date, { day: 'numeric', month: 'short', weekday: 'short' });
      showToast(
        mode === 'move'
          ? t({ en: `Moved ${products} to ${day}`, pl: `Przeniesiono ${products} na ${day}` })
          : t({ en: `Copied ${products} to ${day}`, pl: `Skopiowano ${products} na ${day}` }),
      );
    },
  });
}

export function useRecordFoodMutation() {
  return useMutation({
    meta: { invalidate },
    mutationFn: (values: { date: string; grams: number; productId: string }) =>
      callApi('recordFood', toFoodForm(values)),
  });
}

export type NutritionInput = {
  carbs?: number;
  fat?: number;
  fiber?: number;
  kcal: number;
  protein?: number;
  salt?: number;
  saturatedFat?: number;
};

export type ImageChange = { imageAction: 'keep' | 'remove' | 'replace'; photo?: PickedPhoto };

export function useRecordCustomMutation() {
  return useMutation({
    meta: { invalidate },
    mutationFn: ({
      image,
      ...values
    }: NutritionInput & { date: string; image: ImageChange; name: string }) =>
      callApi('recordCustomCalories', toFoodForm(values, image)),
  });
}

export function foodLogQueryOptions(id: string) {
  return queryOptions({
    queryFn: () => callApi('getFoodLog', { id }),
    queryKey: [...calorieDashboardKey, 'log', id],
  });
}

export function useUpdateLogMutation() {
  return useMutation({
    meta: { invalidate },
    mutationFn: ({
      image,
      ...values
    }: NutritionInput & {
      date: string;
      grams?: number;
      id: string;
      image: ImageChange;
      name: string;
    }) => callApi('updateFoodLog', toFoodForm(values, image)),
  });
}

export function useLogRecipeMutation() {
  return useMutation({
    meta: { invalidate },
    mutationFn: (data: ApiInput<'logRecipe'>) => callApi('logRecipe', data),
  });
}

/** Finds a log in the weeks that are already loaded, so its editor opens without waiting. */
export function findCachedLog(client: QueryClient, id: string): CalorieLog | undefined {
  for (const [, week] of client.getQueriesData<{ days?: CalorieDashboardDay[] }>({
    queryKey: calorieDashboardKey,
  })) {
    for (const day of week?.days ?? []) {
      const log = day.logs.find((entry) => entry.id === id);
      if (log) return log;
    }
  }
  return undefined;
}
