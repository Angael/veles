import {
  dehydrate,
  focusManager,
  hydrate,
  MutationCache,
  QueryClient,
  type QueryKey,
} from '@tanstack/react-query';
import { AppState } from 'react-native';
import { showError, showToast } from '../ui/toast';
import { jsonFile } from './jsonFile';

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: {
      /** Title of the error message; the reason from the server is added to it. */
      error?: string;
      /** Queries that show other data after this change. */
      invalidate?: QueryKey[];
      success?: string;
    };
  }
}

/** Change the number when saved data no longer fits the screens. */
const file = jsonFile('queries-v1.json');
const SAVE_DELAY_MS = 500;
/** Weeks and days that were not opened for this long are not kept on the phone. */
const KEEP_MS = 14 * 24 * 60 * 60 * 1000;

export const queryClient = new QueryClient({
  defaultOptions: {
    // Fail at once without internet; a paused save would look saved and then disappear.
    mutations: { networkMode: 'always' },
    queries: { gcTime: KEEP_MS, networkMode: 'always', retry: 1, staleTime: 5_000 },
  },
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      if (mutation.meta?.error) showError(mutation.meta.error, error);
    },
    onSettled: (_data, _error, _variables, _context, mutation) => {
      for (const queryKey of mutation.meta?.invalidate ?? []) {
        void queryClient.invalidateQueries({ queryKey });
      }
    },
    onSuccess: (_data, _variables, _context, mutation) => {
      if (mutation.meta?.success) showToast(mutation.meta.success);
    },
  }),
});

// The last seen data shows at once; fresh data replaces it when the server answers.
hydrate(queryClient, file.read() ?? {});

let saveTimer: ReturnType<typeof setTimeout> | undefined;

function saveQueries() {
  clearTimeout(saveTimer);
  saveTimer = undefined;
  const oldest = Date.now() - KEEP_MS;
  file.write(
    dehydrate(queryClient, {
      shouldDehydrateMutation: () => false,
      shouldDehydrateQuery: ({ state }) =>
        state.status === 'success' && state.dataUpdatedAt > oldest,
    }),
  );
}

queryClient.getQueryCache().subscribe((event) => {
  if (event.type !== 'updated' || event.action.type !== 'success') return;
  saveTimer ??= setTimeout(saveQueries, SAVE_DELAY_MS);
});

AppState.addEventListener('change', (state) => {
  focusManager.setFocused(state === 'active');
  if (state !== 'active' && saveTimer) saveQueries();
});

/** Removes one user's data from memory and from the phone. */
export function clearSavedQueries() {
  clearTimeout(saveTimer);
  saveTimer = undefined;
  queryClient.clear();
  file.remove();
}
