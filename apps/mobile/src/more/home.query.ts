import { queryOptions } from '@tanstack/react-query';
import { callApi } from '../api/callApi';

/** One short summary of every section, the same as on the website's start page. */
export function homeQueryOptions(date: string) {
  return queryOptions({
    queryFn: () => callApi('getHomeDashboard', { date }),
    queryKey: ['home', date],
  });
}
