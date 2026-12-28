import type { CalorieDashboardDay } from '@/pages/calories/calories.api';
import { isSignedIn } from '../api/session';
import { queryClient } from '../api/queryClient';
import { calorieDashboardQueryOptions } from '../calories/dashboard.query';
import { toLocalDate } from '../i18n';

export type WidgetDay = Pick<CalorieDashboardDay, 'goal' | 'totals'>;

/** What a widget can show: a day, or the reason why there is none. */
export type WidgetState = { day: WidgetDay; status: 'ready' } | { status: 'noData' | 'signedOut' };

/** Today from the data that the phone already has. */
export function savedWidgetState(): WidgetState {
  if (!isSignedIn()) return { status: 'signedOut' };
  const today = toLocalDate(new Date());
  const week = queryClient.getQueryData(calorieDashboardQueryOptions(today).queryKey);
  const day = week?.days.find(({ date }) => date === today);
  return day ? { day, status: 'ready' } : { status: 'noData' };
}

/** Today from the server; without a connection, the last data on the phone. */
export async function loadWidgetState(): Promise<WidgetState> {
  if (!isSignedIn()) return { status: 'signedOut' };
  const today = toLocalDate(new Date());
  await queryClient
    .fetchQuery({ ...calorieDashboardQueryOptions(today), staleTime: 0 })
    .catch(() => undefined);
  return savedWidgetState();
}
