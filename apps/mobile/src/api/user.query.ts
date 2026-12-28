import { queryOptions, useQuery } from '@tanstack/react-query';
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
