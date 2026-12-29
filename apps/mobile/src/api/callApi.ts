import type { AppFunctions } from '@/pages/mobile-app/appFunctions';
import { locale, t } from '../i18n';
import { API_URL, DEV_COOKIE } from './config';
import { markSignedOut } from './session';

type Name = keyof AppFunctions;
type Options<N extends Name> = NonNullable<Parameters<AppFunctions[N]>[0]>;
export type ApiInput<N extends Name> = Options<N> extends { data: infer Data } ? Data : undefined;
export type ApiOutput<N extends Name> = Awaited<ReturnType<AppFunctions[N]>>;
type Reply<N extends Name> = { data: ApiOutput<N> } | { error: string };

/** The server did not answer, so the same call can be sent again. */
export class ConnectionError extends Error {}

const TIMEOUT_MS = 15_000;
/** Several photos on a slow mobile network. */
const UPLOAD_TIMEOUT_MS = 90_000;

/** Calls one server function by name; see `apps/web/src/pages/mobile-app`. */
export async function callApi<N extends Name>(name: N, data: ApiInput<N>): Promise<ApiOutput<N>> {
  const { authClient } = await import('./authClient');
  const isUpload = data instanceof FormData;
  const headers: Record<string, string> = {
    'Accept-Language': locale,
    Cookie: DEV_COOKIE ?? (await authClient.getCookie()),
    'x-veles-app': '1',
  };
  // For a form, `fetch` writes the content type itself, with the boundary between the parts.
  if (!isUpload) headers['Content-Type'] = 'application/json';

  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/app/${name}`, {
      body: isUpload ? data : JSON.stringify({ data }),
      credentials: 'omit',
      headers,
      method: 'POST',
      signal: AbortSignal.timeout(isUpload ? UPLOAD_TIMEOUT_MS : TIMEOUT_MS),
    });
  } catch {
    throw new ConnectionError(
      t({
        en: 'No connection. Check the internet and try again.',
        pl: 'Brak połączenia. Sprawdź internet i spróbuj ponownie.',
      }),
    );
  }

  if (response.status === 401) markSignedOut();
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error(t({ en: 'The server is not available.', pl: 'Serwer jest niedostępny.' }));
  }

  const reply = (await response.json()) as Reply<N>;
  if ('error' in reply) throw new Error(reply.error);
  return reply.data;
}
