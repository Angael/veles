import { queryOptions, useMutation } from '@tanstack/react-query';
import { type ApiInput, callApi } from '../api/callApi';
import { t } from '../i18n';
import { calorieDashboardKey } from './dashboard.query';

export const shareRecipientsQueryOptions = queryOptions({
  queryFn: () => callApi('getFoodShareRecipients', undefined),
  queryKey: ['food-share-recipients'],
  staleTime: 30_000,
});

export const receivedSharesQueryOptions = queryOptions({
  queryFn: () => callApi('getReceivedFoodLogShares', undefined),
  queryKey: ['received-food-log-shares'],
  staleTime: 30_000,
});

export function sharedDayQueryOptions(userId: string, date: string) {
  return queryOptions({
    // A friend can stop sharing at any time, so their diary is not kept on this phone.
    gcTime: 0,
    queryFn: () => callApi('getSharedCalorieDay', { date, userId }),
    queryKey: ['shared-calorie-day', userId, date],
  });
}

export function useShareLogsMutation() {
  return useMutation({
    meta: {
      error: t({ en: 'Could not share products', pl: 'Nie udało się udostępnić produktów' }),
    },
    mutationFn: (data: ApiInput<'shareFoodLogs'>) => callApi('shareFoodLogs', data),
  });
}

export function useAcceptShareMutation() {
  return useMutation({
    meta: {
      error: t({
        en: 'Could not add shared products',
        pl: 'Nie udało się dodać udostępnionych produktów',
      }),
      invalidate: [calorieDashboardKey, receivedSharesQueryOptions.queryKey],
    },
    mutationFn: (id: string) => callApi('acceptFoodLogShare', { id }),
  });
}

export function useDeclineShareMutation() {
  return useMutation({
    meta: {
      error: t({
        en: 'Could not decline shared products',
        pl: 'Nie udało się odrzucić udostępnionych produktów',
      }),
      invalidate: [receivedSharesQueryOptions.queryKey],
    },
    mutationFn: (id: string) => callApi('declineFoodLogShare', { id }),
  });
}
