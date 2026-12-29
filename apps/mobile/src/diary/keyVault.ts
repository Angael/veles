import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';

/** `wrappedKey` says which key record the key belongs to, as in the web vault. */
type UnlockedKey = { key: string; wrappedKey: string };

const STORE_KEY = 'veles-diary-key';
const listeners = new Set<() => void>();
/** Undefined until the phone's secure storage was read. */
let unlocked: UnlockedKey | null | undefined;

function set(next: UnlockedKey | null) {
  unlocked = next;
  for (const listener of listeners) listener();
}

function readRemembered(): UnlockedKey | null {
  try {
    const saved: unknown = JSON.parse(SecureStore.getItem(STORE_KEY) ?? 'null');
    if (typeof saved !== 'object' || saved === null) return null;
    if (!('key' in saved && typeof saved.key === 'string')) return null;
    if (!('wrappedKey' in saved && typeof saved.wrappedKey === 'string')) return null;
    return { key: saved.key, wrappedKey: saved.wrappedKey };
  } catch {
    // Android may drop its keys, e.g. after a restore from a backup; the passphrase still works.
    return null;
  }
}

function getKey(wrappedKey: string | null) {
  if (wrappedKey === null) return null;
  if (unlocked === undefined) unlocked = readRemembered();
  return unlocked?.wrappedKey === wrappedKey ? unlocked.key : null;
}

/**
 * Keeps the diary key while the app runs. With `remember` it also stays on the phone, encrypted by
 * Android, so the diary opens without the passphrase.
 */
export async function saveDiaryKey(wrappedKey: string, key: string, remember: boolean) {
  if (remember) await SecureStore.setItemAsync(STORE_KEY, JSON.stringify({ key, wrappedKey }));
  else await SecureStore.deleteItemAsync(STORE_KEY);
  set({ key, wrappedKey });
}

/** Locks the diary, also for the next start of the app. */
export function clearDiaryKey() {
  set(null);
  void SecureStore.deleteItemAsync(STORE_KEY).catch(() => undefined);
}

/** The key that opens this record, or null while the diary is locked. */
export function useDiaryKey(wrappedKey: string | null) {
  return useSyncExternalStore(subscribe, () => getKey(wrappedKey));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
