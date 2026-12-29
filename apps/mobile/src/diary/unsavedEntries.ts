import { jsonFile } from '../api/jsonFile';

export type UnsavedEntry = { ciphertext: string; entryDate: string };

const file = jsonFile('unsaved-diary.json');
const listeners = new Set<() => void>();
let entries: Record<string, UnsavedEntry> | undefined;

const read = () => (entries ??= (file.read() ?? {}) as Record<string, UnsavedEntry>);

function write(next: Record<string, UnsavedEntry>) {
  entries = next;
  if (Object.keys(next).length > 0) file.write(next);
  else file.remove();
  for (const listener of listeners) listener();
}

/**
 * Changes that the server does not have yet, already encrypted. They stay on the phone until they
 * are saved, also without a connection or when Android closes the app, and can be sent while the
 * diary is locked.
 */
export const unsavedEntries = {
  clear: () => write({}),
  get: read,
  remove(id: string) {
    if (!(id in read())) return;
    write(Object.fromEntries(Object.entries(read()).filter(([other]) => other !== id)));
  },
  set: (id: string, entry: UnsavedEntry) => write({ ...read(), [id]: entry }),
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
