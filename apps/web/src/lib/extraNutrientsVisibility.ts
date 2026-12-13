import { useRouteContext } from '@tanstack/react-router';

/**
 * Whether the signed-in user wants saturated fat, salt, and fiber shown. Logged-out pages (e.g. a
 * shared recipe) use the default: shown.
 */
export function useShowExtraNutrients(): boolean {
  return useRouteContext({
    from: '__root__',
    select: (context) => context.user?.showExtraNutrients ?? true,
  });
}
