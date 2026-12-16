import { type } from 'arktype';
import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { CaloriesPage, TodayButton } from '@/pages/calories/dashboard/CaloriesPage';
import { calorieDashboardQueryOptions } from '@/pages/calories/calories.query';
import { receivedFoodLogSharesQueryOptions } from '@/pages/calories/dashboard/foodLogShares.query';
import { calorieWeekStart, normalizeCalorieDate } from '@/pages/calories/calorieHelpers';
import { translate } from '@/lib/i18n/getLocale';
import { useTodayLocalDate } from '@/lib/useTodayLocalDate';

export const Route = createFileRoute('/_authenticated/calories')({
  validateSearch: type({ 'date?': 'string', 'foodId?': 'string', 'sheet?': "'search'" }),
  loaderDeps: ({ search }) => ({
    weekStart: calorieWeekStart(normalizeCalorieDate(search.date)),
  }),
  loader: ({ context, deps }) =>
    Promise.all([
      context.queryClient.ensureQueryData({
        ...calorieDashboardQueryOptions(deps.weekStart),
        revalidateIfStale: true,
      }),
      // Shares are secondary: prefetch never throws, so a failure can't block the diary.
      context.queryClient.prefetchQuery(receivedFoodLogSharesQueryOptions()),
    ]),
  component: RouteComponent,
  head: () => ({ meta: [{ title: translate({ en: 'Food diary', pl: 'Dziennik jedzenia' }) }] }),
  staticData: { navbar: { Actions: CaloriesActions, label: { en: 'Calories', pl: 'Kalorie' } } },
});
function CaloriesActions() {
  const { date } = Route.useSearch();
  const today = useTodayLocalDate();
  return <TodayButton current={!date || normalizeCalorieDate(date) === today} mobile />;
}

function RouteComponent() {
  const search = Route.useSearch();
  // Without `?date=` the diary follows today, also when a frozen PWA resumes on a new day.
  const today = useTodayLocalDate();
  const date = search.date ? normalizeCalorieDate(search.date) : today;
  const { data: dashboard } = useSuspenseQuery(calorieDashboardQueryOptions(date));

  return (
    <CaloriesPage
      dashboard={dashboard}
      date={date}
      linkedFoodId={search.foodId}
      searchOpen={search.sheet === 'search'}
      today={today}
    />
  );
}
