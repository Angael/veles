import type { AppFunctions } from '@/pages/mobile-app/appFunctions';
import { locale, t } from '../i18n';
import { API_URL } from './config';
import { markSignedOut } from './session';

type Name = keyof AppFunctions;
type Options<N extends Name> = NonNullable<Parameters<AppFunctions[N]>[0]>;
type Input<N extends Name> = Options<N> extends { data: infer Data } ? Data : undefined;
type Output<N extends Name> = Awaited<ReturnType<AppFunctions[N]>>;
type Reply<N extends Name> = { data: Output<N> } | { error: string };

const TIMEOUT_MS = 15_000;

/** Calls one server function by name; see `apps/web/src/pages/mobile-app`. */
export async function callApi<N extends Name>(name: N, data: Input<N>): Promise<Output<N>> {
  const { authClient } = await import('./authClient');
  const response = await fetch(`${API_URL}/api/app/${name}`, {
    body: JSON.stringify({ data }),
    credentials: 'omit',
    headers: {
      'Accept-Language': locale,
      'Content-Type': 'application/json',
      Cookie: await authClient.getCookie(),
      'x-veles-app': '1',
    },
    method: 'POST',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (response.status === 401) markSignedOut();
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error(t({ en: 'The server is not available.', pl: 'Serwer jest niedostępny.' }));
  }

  const reply = (await response.json()) as Reply<N>;
  if ('error' in reply) throw new Error(reply.error);
  return reply.data;
}
