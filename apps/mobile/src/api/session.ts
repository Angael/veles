import { useSyncExternalStore } from 'react';
import { jsonFile } from './jsonFile';
import { clearSavedQueries } from './queryClient';

const file = jsonFile('session.json');
const listeners = new Set<() => void>();
/** Only a hint for the first screen; the server checks the real session on every request. */
let signedIn = file.read() !== null;

function setSignedIn(next: boolean) {
  if (next === signedIn) return;
  signedIn = next;
  if (next) {
    file.write({ signedIn: true });
  } else {
    file.remove();
    clearSavedQueries();
  }
  for (const listener of listeners) listener();
}

export function useSignedIn() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => signedIn,
  );
}

/** Opens Google sign-in in the system browser. Resolves to false when the user closes it. */
export async function signIn() {
  const { authClient } = await import('./authClient');
  const result = await authClient.signIn.social({ callbackURL: '/', provider: 'google' });
  if (result.error) throw new Error(result.error.message);
  const session = await authClient.getSession();
  if (session.error) throw new Error(session.error.message);
  setSignedIn(session.data !== null);
  return session.data !== null;
}

/** Ends the session here even when the phone is offline. */
export async function signOut() {
  const { authClient } = await import('./authClient');
  await authClient.signOut().catch(() => undefined);
  setSignedIn(false);
}

/** Extends the session while the app is in use. An offline phone stays signed in. */
export async function refreshSession() {
  const { authClient } = await import('./authClient');
  const { data, error } = await authClient.getSession();
  if (!error && data === null) setSignedIn(false);
}

/** The server no longer accepts the session. */
export function markSignedOut() {
  setSignedIn(false);
}
