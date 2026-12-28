declare const process: { env: { EXPO_PUBLIC_API_URL?: string } };

/** Set `EXPO_PUBLIC_API_URL` to use a local server during development. */
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://veles.widacki.me';
