import { useSyncExternalStore } from 'react';
import { DEV_COOKIE } from './config';
import { pickGoogleAccount } from './googleSignIn';
import { jsonFile } from './jsonFile';
import { clearFoodDrafts } from '../calories/foodDraft';
import { forgetDiary } from '../diary/lockDiary';
import { unsavedTexts } from '../notes/unsaved';
import { restTimer } from '../workouts/rest/restTimer';
import { clearSavedQueries } from './queryClient';

const file = jsonFile('session.json');
const listeners = new Set<() => void>();
/** Only a hint for the first screen; the server checks the real session on every request. */
let signedIn = DEV_COOKIE !== undefined || file.read() !== null;

function setSignedIn(next: boolean) {
  if (next === signedIn) return;
  signedIn = next;
  if (next) {
    file.write({ signedIn: true });
  } else {
    file.remove();
    clearSavedQueries();
    clearFoodDrafts();
    unsavedTexts.clear();
    forgetDiary();
    restTimer.stop();
  }
  for (const listener of listeners) listener();
}

export const isSignedIn = () => signedIn;

export function onSessionChange(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSignedIn() {
  return useSyncExternalStore(onSessionChange, isSignedIn);
}

/** Lets the user pick a Google account and exchanges its token for a Veles session. */
export async function signIn() {
  const idToken = await pickGoogleAccount();
  const { authClient } = await import('./authClient');
  const { error } = await authClient.signIn.social({ idToken, provider: 'google' });
  if (error) throw new Error(error.message ?? `HTTP ${error.status}`);
  setSignedIn(true);
}

/** Ends the session here even when the phone is offline. */
export async function signOut() {
  const { authClient } = await import('./authClient');
  await authClient.signOut().catch(() => undefined);
  setSignedIn(false);
}

/** Extends the session while the app is in use. An offline phone stays signed in. */
export async function refreshSession() {
  if (DEV_COOKIE !== undefined) return;
  const { authClient } = await import('./authClient');
  const { data, error } = await authClient.getSession();
  if (!error && data === null) setSignedIn(false);
}

/** The server no longer accepts the session. */
export function markSignedOut() {
  setSignedIn(false);
}
