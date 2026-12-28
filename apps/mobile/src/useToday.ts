import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import { toLocalDate } from './i18n';

const CHECK_MS = 30_000;

/** Today as `YYYY-MM-DD`; changes by itself at midnight and when the app opens on a new day. */
export function useToday() {
  return useSyncExternalStore(subscribe, () => toLocalDate(new Date()));
}

function subscribe(listener: () => void) {
  const timer = setInterval(listener, CHECK_MS);
  const subscription = AppState.addEventListener('change', listener);
  return () => {
    clearInterval(timer);
    subscription.remove();
  };
}
