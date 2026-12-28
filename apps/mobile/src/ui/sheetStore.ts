import type { ReactNode } from 'react';

export type SheetEntry = {
  content: ReactNode;
  id: string;
  /** Asks the owner to close; the owner may refuse, e.g. while saving. */
  onClose: () => void;
  open: boolean;
  title?: string;
};

let entries: SheetEntry[] = [];
const listeners = new Set<() => void>();

function set(next: SheetEntry[]) {
  entries = next;
  for (const listener of listeners) listener();
}

/** Open sheets, drawn by `SheetHost` above every screen and the dock. */
export const sheetStore = {
  get: () => entries,
  remove: (id: string) => {
    if (entries.some((entry) => entry.id === id)) set(entries.filter((entry) => entry.id !== id));
  },
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  /** Adds or updates a sheet. A closed sheet keeps its last content for the exit animation. */
  upsert(next: SheetEntry) {
    const current = entries.find((entry) => entry.id === next.id);
    if (!current) {
      if (next.open) set([...entries, next]);
      return;
    }
    const merged = next.open ? next : { ...current, open: false };
    if (!next.open && !current.open) return;
    set(entries.map((entry) => (entry.id === next.id ? merged : entry)));
  },
};
