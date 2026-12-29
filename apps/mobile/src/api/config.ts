declare const process: {
  env: {
    EXPO_PUBLIC_API_URL?: string;
    EXPO_PUBLIC_DEV_COOKIE?: string;
    EXPO_PUBLIC_RELEASE_URL?: string;
  };
};

/** Set `EXPO_PUBLIC_API_URL` to use a local server during development. */
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://veles.widacki.me';

/** Ready session for the emulator, from `packages/db/scripts/dev-session.ts`. Never part of a release build. */
export const DEV_COOKIE = __DEV__ ? process.env.EXPO_PUBLIC_DEV_COOKIE : undefined;

/** Newest APK. Set `EXPO_PUBLIC_RELEASE_URL` to test an app update from a local server. */
export const RELEASE_URL =
  process.env.EXPO_PUBLIC_RELEASE_URL ??
  'https://api.github.com/repos/Angael/veles/releases/latest';
