import { queryOptions, useMutation, useQuery } from '@tanstack/react-query';
import { t } from '../i18n';
import { callApi } from './callApi';

export const sessionUserQueryOptions = queryOptions({
  queryFn: () => callApi('getSessionUser', undefined),
  queryKey: ['session-user'],
  staleTime: 60_000,
});

/** Salt, saturated fat, and fiber show unless the user turned them off in the settings. */
export function useShowExtraNutrients() {
  return useQuery(sessionUserQueryOptions).data?.showExtraNutrients ?? true;
}

export function useSetShowExtraNutrientsMutation() {
  return useMutation({
    meta: {
      error: t({ en: 'Could not save the setting', pl: 'Nie udało się zapisać ustawienia' }),
      invalidate: [sessionUserQueryOptions.queryKey],
    },
    mutationFn: (showExtraNutrients: boolean) =>
      callApi('updateNutritionSettings', { showExtraNutrients }),
    onMutate: (showExtraNutrients, { client }) => {
      client.setQueryData(sessionUserQueryOptions.queryKey, (user) =>
        user ? { ...user, showExtraNutrients } : user,
      );
    },
    // Offline there is no refetch to correct the switch.
    onError: (_error, showExtraNutrients, _result, { client }) => {
      client.setQueryData(sessionUserQueryOptions.queryKey, (user) =>
        user ? { ...user, showExtraNutrients: !showExtraNutrients } : user,
      );
    },
  });
}
