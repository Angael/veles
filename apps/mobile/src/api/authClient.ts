import { expoClient } from '@better-auth/expo/client';
import { createAuthClient } from 'better-auth/react';
import * as SecureStore from 'expo-secure-store';
import { API_URL } from './config';

/** Heavy to load; import it with `import()` so it never delays the first screen. */
export const authClient = createAuthClient({
  baseURL: API_URL,
  plugins: [expoClient({ scheme: 'veles', storage: SecureStore, storagePrefix: 'veles' })],
});
