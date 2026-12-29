import { useSyncExternalStore } from 'react';
import { jsonFile } from '../api/jsonFile';
import type { SectionKey } from './sections';

/** Five sections and More still fit a 384 dp wide phone. */
export const MAX_PINNED = 5;

export type DockPrefs = {
  /** Every section, in the user's order. */
  order: SectionKey[];
  /** Sections in the bottom bar; the others open from More. */
  pinned: SectionKey[];
};

const DEFAULT: DockPrefs = {
  order: ['Diary', 'Notes', 'Recipes', 'Body', 'Workouts', 'Calories'],
  pinned: ['Notes', 'Recipes', 'Body', 'Workouts', 'Calories'],
};

const file = jsonFile('dock.json');
const listeners = new Set<() => void>();
let prefs = read();

/** Unknown sections in an old file are dropped, and new ones go to the end. */
function read(): DockPrefs {
  const saved = file.read();
  if (typeof saved !== 'object' || saved === null) return DEFAULT;
  if (!('order' in saved) || !('pinned' in saved)) return DEFAULT;
  const order = keys(saved.order);
  return {
    order: [...new Set([...order, ...DEFAULT.order])],
    pinned: keys(saved.pinned).slice(0, MAX_PINNED),
  };
}

function keys(value: unknown) {
  if (!Array.isArray(value)) return [];
  const names: unknown[] = value;
  return DEFAULT.order
    .filter((key) => names.includes(key))
    .toSorted((a, b) => names.indexOf(a) - names.indexOf(b));
}

/** Null brings back the default bar. */
export function setDockPrefs(next: DockPrefs | null) {
  prefs = next ?? DEFAULT;
  if (next) file.write(next);
  else file.remove();
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useDockPrefs() {
  return useSyncExternalStore(subscribe, () => prefs);
}
