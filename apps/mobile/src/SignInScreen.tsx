import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import logo from '../assets/splash.png';
import { signIn } from './api/session';
import { t } from './i18n';
import { colors } from './theme';
import { Button } from './ui/Button';
import { ErrorText } from './ui/ErrorText';
import { UpdateBanner } from './ui/UpdateBanner';

type SignInState = 'idle' | 'busy' | 'cancelled' | 'failed';

export function SignInScreen() {
  const [state, setState] = useState<SignInState>('idle');

  async function startSignIn() {
    setState('busy');
    try {
      setState((await signIn()) ? 'idle' : 'cancelled');
    } catch {
      setState('failed');
    }
  }

  return (
    <View style={styles.screen}>
      <Image source={logo} style={styles.logo} />
      <Text style={styles.title}>Veles</Text>
      <Button busy={state === 'busy'} onPress={() => void startSignIn()}>
        {t({ en: 'Sign in with Google', pl: 'Zaloguj się przez Google' })}
      </Button>
      {state === 'cancelled' ? (
        <Text style={styles.hint}>
          {t({ en: 'Sign-in was not finished.', pl: 'Logowanie nie zostało dokończone.' })}
        </Text>
      ) : null}
      {state === 'failed' ? (
        <ErrorText>
          {t({
            en: 'Could not sign in. Check the internet connection and try again.',
            pl: 'Nie udało się zalogować. Sprawdź internet i spróbuj ponownie.',
          })}
        </ErrorText>
      ) : null}
      <UpdateBanner />
    </View>
  );
}

const styles = StyleSheet.create({
  hint: { color: colors.muted, fontSize: 14, textAlign: 'center' },
  logo: { alignSelf: 'center', height: 160, width: 160 },
  screen: { flex: 1, gap: 16, justifyContent: 'center', padding: 24 },
  title: {
    color: colors.textStrong,
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
  },
});
