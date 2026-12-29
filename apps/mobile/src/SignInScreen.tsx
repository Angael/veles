import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import logo from '../assets/splash.png';
import { signIn } from './api/session';
import { t } from './i18n';
import { colors } from './theme';
import { Btn } from './ui/Btn';
import { ErrorText } from './ui/ErrorText';
import { UpdateBanner } from './updates/UpdateBanner';

export function SignInScreen() {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function startSignIn() {
    setBusy(true);
    setProblem(null);
    try {
      await signIn();
    } catch (error) {
      setProblem(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.screen}>
      <Image source={logo} style={styles.logo} />
      <Text style={styles.title}>Veles</Text>
      <Btn size='lg' loading={busy} onPress={() => void startSignIn()}>
        {t({ en: 'Sign in with Google', pl: 'Zaloguj się przez Google' })}
      </Btn>
      {problem === null ? null : (
        <>
          <ErrorText>
            {t({
              en: 'Sign-in did not finish. Check the internet connection and try again.',
              pl: 'Logowanie się nie udało. Sprawdź internet i spróbuj ponownie.',
            })}
          </ErrorText>
          <Text selectable style={styles.detail}>
            {problem}
          </Text>
        </>
      )}
      <UpdateBanner />
    </View>
  );
}

const styles = StyleSheet.create({
  detail: { color: colors.muted, fontSize: 12, textAlign: 'center' },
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
