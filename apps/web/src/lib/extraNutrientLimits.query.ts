import { useQuery } from '@tanstack/react-query';
import { useRouteContext } from '@tanstack/react-router';
import { todayLocalDate } from '@/lib/dateOnly';
import { getExtraNutrientLimits } from './extraNutrientLimits.api';

/** Today's targets; undefined while loading and for logged-out visitors. */
export function useExtraNutrientLimits() {
  const signedIn = useRouteContext({ from: '__root__', select: (context) => !!context.user });
  const date = todayLocalDate();

  return useQuery({
    enabled: signedIn,
    // Under the calorie dashboard key, so saving a goal refreshes the limits.
    queryKey: ['calorie-dashboard', 'extra-nutrient-limits', date],
    queryFn: () => getExtraNutrientLimits({ data: { date } }),
    staleTime: 5 * 60_000,
  }).data;
}
