import { requireNativeModule } from 'expo';

type GoogleSignInModule = {
  signIn: (serverClientId: string) => Promise<{ nonce: string; token: string }>;
};

/**
 * Public ID of the web OAuth client that the server uses. Google also needs an Android OAuth client
 * in the same project, with this app's package name and signing key.
 */
const WEB_CLIENT_ID = '176200146969-kvroa0te3uceoi6gt64elrh11a62l5l4.apps.googleusercontent.com';

/** Opens the Android account picker. Kotlin code: `modules/google-sign-in`. */
export function pickGoogleAccount() {
  return requireNativeModule<GoogleSignInModule>('VelesGoogleSignIn').signIn(WEB_CLIENT_ID);
}
