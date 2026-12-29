import { t } from '../i18n';
import { API_URL, DEV_COOKIE } from './config';
import { markSignedOut } from './session';

const TIMEOUT_MS = 15_000;

/** Calls a Better Auth endpoint, such as the ones for API keys, with the app's session. */
export async function authRequest(path: `/${string}`, body?: Record<string, string>) {
  const { authClient } = await import('./authClient');
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/auth${path}`, {
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'omit',
      headers: {
        Cookie: DEV_COOKIE ?? (await authClient.getCookie()),
        // The server's Expo plugin accepts the app by its URL scheme.
        'expo-origin': 'veles://',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      method: body ? 'POST' : 'GET',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new Error(
      t({
        en: 'No connection. Check the internet and try again.',
        pl: 'Brak połączenia. Sprawdź internet i spróbuj ponownie.',
      }),
    );
  }
  if (response.status === 401) markSignedOut();
  if (!response.ok) {
    throw new Error(t({ en: 'Request failed', pl: 'Żądanie nie powiodło się' }));
  }
  const reply: unknown = await response.json();
  return reply;
}
