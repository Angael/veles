import type { DiaryEntryContent } from '@/pages/diary/diaryCrypto';
import { decryptDiaryEntry } from './diaryCrypto';

type Decrypted = {
  ciphertext: string | null;
  /** Null when the entry could not be decrypted. */
  content: DiaryEntryContent | null;
};

/** Decrypted text lives only here, in memory. Never put it in a query: those are saved on disk. */
let contents = new Map<string, Decrypted>();
let contentsKey: string | null = null;
let version = 0;
const listeners = new Set<() => void>();

function changed() {
  version += 1;
  for (const listener of listeners) listener();
}

export const decryptedEntries = {
  clear() {
    contents = new Map();
    contentsKey = null;
    changed();
  },
  get: (id: string) => contents.get(id),
  getVersion: () => version,
  /** Remembers what was just encrypted, unless the diary was locked meanwhile. */
  set(key: string, id: string, ciphertext: string, content: DiaryEntryContent) {
    if (contentsKey !== key) return;
    contents.set(id, { ciphertext, content });
    changed();
  },
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

type EncryptedText = { ciphertext: string | null; id: string };

/** Decrypts the entries that are new or changed since the last time. */
export async function decryptMissing(key: string, entries: readonly EncryptedText[]) {
  if (contentsKey !== key) {
    contents = new Map();
    contentsKey = key;
  }
  const missing = entries.filter(
    ({ ciphertext, id }) => ciphertext !== null && contents.get(id)?.ciphertext !== ciphertext,
  );
  if (missing.length === 0) return;

  const decrypted = await Promise.all(
    missing.map(({ ciphertext, id }) => decryptDiaryEntry(key, id, ciphertext).catch(() => null)),
  );
  // Locked, or unlocked with another key, in the meantime.
  if (contentsKey !== key) return;
  missing.forEach(({ ciphertext, id }, index) => {
    contents.set(id, { ciphertext, content: decrypted[index] ?? null });
  });
  changed();
}
