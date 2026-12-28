import { queryOptions, useMutation } from '@tanstack/react-query';
import type { WeightHistoryEntry } from '@/pages/body/body.api';
import { callApi } from '../api/callApi';
import { queryClient } from '../api/queryClient';

export const bodyOverviewQueryOptions = queryOptions({
  queryFn: () => callApi('getBodyOverview', undefined),
  queryKey: ['body', 'overview'],
});

type WeightInput = { date: string; weightKg: number };

/** Saves one day. The list and chart change at once and go back if the server refuses. */
export function useSaveWeightMutation() {
  const { queryKey } = bodyOverviewQueryOptions;

  return useMutation({
    // Fail at once without internet; a paused save would look saved and then disappear.
    networkMode: 'always',
    mutationFn: (entry: WeightInput) => callApi('saveWeights', { entries: [entry] }),
    onMutate: async (entry) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData(queryKey);
      if (previous) {
        queryClient.setQueryData(queryKey, {
          ...previous,
          weights: withWeight(previous.weights, entry),
        });
      }
      return { previous };
    },
    onError: (_error, _entry, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });
}

function withWeight(weights: WeightHistoryEntry[], { date, weightKg }: WeightInput) {
  const photoCount = weights.find((entry) => entry.date === date)?.photoCount ?? 0;
  return [
    ...weights.filter((entry) => entry.date !== date),
    { date, photoCount, weightKg },
  ].toSorted((a, b) => a.date.localeCompare(b.date));
}
