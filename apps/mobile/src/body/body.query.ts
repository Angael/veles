import { queryOptions, useMutation } from '@tanstack/react-query';
import { callApi } from '../api/callApi';
import { t } from '../i18n';

/** Every body query; any saved change can move the chart, the tiles, and the photos. */
const bodyKey = ['body'] as const;
/** The goal calculator starts at the last weight. */
const invalidate = [bodyKey, ['latest-weight']];

export const bodyOverviewQueryOptions = queryOptions({
  queryFn: () => callApi('getBodyOverview', undefined),
  queryKey: [...bodyKey, 'overview'],
});

export const bodyPhotosQueryOptions = queryOptions({
  queryFn: () => callApi('getBodyPhotos', undefined),
  queryKey: [...bodyKey, 'photos'],
});

/** One day, or null when nothing is saved for it any more. */
export function bodyDayQueryOptions(date: string) {
  return queryOptions({
    queryFn: () => callApi('getBodyDay', { date }),
    queryKey: [...bodyKey, 'day', date],
  });
}

const saveError = t({ en: 'Could not save', pl: 'Nie udało się zapisać' });

/** Adds values and photos to a day; what the form leaves out stays as it is. */
export function useAddBodyEntryMutation() {
  return useMutation({
    meta: { error: saveError, invalidate, success: t({ en: 'Saved', pl: 'Zapisano' }) },
    mutationFn: (form: FormData) => callApi('addBodyEntry', form),
  });
}

/** Replaces a whole day; `dayExists` is false when nothing was left. */
export function useUpdateBodyEntryMutation() {
  return useMutation({
    meta: { error: saveError, invalidate, success: t({ en: 'Saved', pl: 'Zapisano' }) },
    mutationFn: (form: FormData) => callApi('updateBodyEntry', form),
  });
}

export function useDeleteBodyDayMutation() {
  return useMutation({
    meta: {
      error: t({ en: 'Could not delete the day', pl: 'Nie udało się usunąć dnia' }),
      invalidate,
      success: t({ en: 'Day deleted', pl: 'Usunięto dzień' }),
    },
    mutationFn: (date: string) => callApi('deleteBodyDay', { date }),
  });
}

export function useImportWeightsMutation() {
  return useMutation({
    meta: {
      error: t({ en: 'Could not import', pl: 'Nie udało się zaimportować' }),
      invalidate,
      success: t({ en: 'Weight imported', pl: 'Zaimportowano wagę' }),
    },
    mutationFn: (entries: { date: string; weightKg: number }[]) =>
      callApi('saveWeights', { entries }),
  });
}
