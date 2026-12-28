import { type EventSubscription, requireNativeModule } from 'expo';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import { jsonFile } from '../../api/jsonFile';
import { t } from '../../i18n';

type NativeRest = { endsAt: number; total: number };
type RestTimerModule = {
  addListener: (event: 'onChange', listener: () => void) => EventSubscription;
  askToNotify: () => Promise<unknown>;
  canNotify: () => boolean;
  get: () => NativeRest | null;
  setOnScreen: (onScreen: boolean) => void;
  start: (
    rest: NativeRest & {
      body: string;
      channel: string;
      doneChannel: string;
      doneTitle: string;
      skip: string;
      title: string;
      url: string;
    },
  ) => void;
  stop: () => void;
};

/** `endsAt` is a timestamp and `total` a length, both in milliseconds. */
export type Rest = NativeRest & {
  /** Next set, e.g. "Bench press · set 3". */
  label: string;
  workoutId: string;
};

/** Kotlin code: `modules/rest-timer`. It shows the notification and rings at the end. */
const native = requireNativeModule<RestTimerModule>('VelesRestTimer');
/** The label and workout of the rest; the time itself lives in the Kotlin code. */
const file = jsonFile('rest-timer.json');
const listeners = new Set<() => void>();
let rest = readRest();

function readRest(): Rest | null {
  const time = native.get();
  if (!time) return null;
  const saved = file.read();
  if (typeof saved !== 'object' || saved === null) return null;
  if (!('label' in saved) || typeof saved.label !== 'string') return null;
  if (!('workoutId' in saved) || typeof saved.workoutId !== 'string') return null;
  return { ...time, label: saved.label, workoutId: saved.workoutId };
}

function refresh() {
  rest = readRest();
  for (const listener of listeners) listener();
}

// The notification buttons change the rest while the app is open or in the background.
native.addListener('onChange', refresh);
native.setOnScreen(AppState.currentState === 'active');
AppState.addEventListener('change', (state) => {
  if (state === 'active') refresh();
});

function run(next: Rest) {
  file.write({ label: next.label, workoutId: next.workoutId });
  native.start({
    body: next.label,
    channel: t({ en: 'Rest countdown', pl: 'Odliczanie przerwy' }),
    doneChannel: t({ en: 'End of rest', pl: 'Koniec przerwy' }),
    doneTitle: t({ en: 'Rest is over', pl: 'Koniec przerwy' }),
    endsAt: next.endsAt,
    skip: t({ en: 'Skip', pl: 'Pomiń' }),
    title: t({ en: 'Rest', pl: 'Przerwa' }),
    total: next.total,
    url: `veles://workout/${next.workoutId}`,
  });
  refresh();
}

/** One rest for the whole app. It continues, and rings at the end, when the app is closed. */
export const restTimer = {
  adjust(seconds: number) {
    if (!rest) return;
    const change = seconds * 1000;
    run({ ...rest, endsAt: rest.endsAt + change, total: Math.max(1000, rest.total + change) });
  },
  get: () => rest,
  start({ label, seconds, workoutId }: { label: string; seconds: number; workoutId: string }) {
    run({ endsAt: Date.now() + seconds * 1000, label, total: seconds * 1000, workoutId });
    // Asked at the first rest, when the reason is clear. The timer works without it too.
    if (!native.canNotify()) {
      void native.askToNotify().then(() => {
        if (native.canNotify() && rest) run(rest);
      });
    }
  },
  stop() {
    native.stop();
    refresh();
  },
};

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The running rest, or null. `remaining` is in seconds, negative when the rest is over. */
export function useRest() {
  const current = useSyncExternalStore(subscribe, restTimer.get);
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    if (!current) return undefined;
    setNow(Date.now());
    const interval = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(interval);
  }, [current]);

  // `now` can be older than a rest that has just started.
  const left = current ? current.endsAt - Math.max(now, current.endsAt - current.total) : 0;
  return current ? { ...current, remaining: left / 1000 } : null;
}
