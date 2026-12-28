import { dehydrate, focusManager, hydrate, QueryClient } from '@tanstack/react-query';
import { AppState } from 'react-native';
import { jsonFile } from './jsonFile';

/** Change the number when saved data no longer fits the screens. */
const file = jsonFile('queries-v1.json');
const SAVE_DELAY_MS = 500;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { gcTime: Number.POSITIVE_INFINITY, networkMode: 'always', retry: 1 },
  },
});

// The last seen data shows at once; fresh data replaces it when the server answers.
hydrate(queryClient, file.read() ?? {});

let saveTimer: ReturnType<typeof setTimeout> | undefined;

function saveQueries() {
  clearTimeout(saveTimer);
  saveTimer = undefined;
  file.write(dehydrate(queryClient, { shouldDehydrateMutation: () => false }));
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
