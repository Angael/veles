import { useState } from 'react';

/** Pull-to-refresh state for `Screen`. Background refetches must not show the pull spinner. */
export function useRefresh(...refetches: (() => Promise<unknown>)[]) {
  const [refreshing, setRefreshing] = useState(false);

  return {
    onRefresh: () => {
      setRefreshing(true);
      void Promise.allSettled(refetches.map((refetch) => refetch())).then(() =>
        setRefreshing(false),
      );
    },
    refreshing,
  };
}
