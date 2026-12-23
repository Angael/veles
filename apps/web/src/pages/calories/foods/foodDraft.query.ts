import { queryOptions } from '@tanstack/react-query';
import { loadFoodDraft } from './foodDraftStore';

export const foodDraftKey = ['food-draft'] as const;

/** Read once per app start, and again only when an upload fails. */
export function foodDraftQueryOptions(userId: string) {
  return queryOptions({
    queryKey: [...foodDraftKey, userId],
    queryFn: () => loadFoodDraft(userId),
    networkMode: 'always',
    refetchOnMount: false,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    staleTime: Infinity,
  });
}
