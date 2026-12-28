import { StatusBar } from 'expo-status-bar';
import * as Updates from 'expo-updates';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import logo from '../assets/splash.png';
import { readStartupTime } from './startupTime';

const isPolish = Intl.DateTimeFormat().resolvedOptions().locale.startsWith('pl');

function t(text: { en: string; pl: string }) {
  return isPolish ? text.pl : text.en;
}

/** Stage 1 test screen: shows which version runs, how fast it started, and if updates arrive. */
export function App() {
  const { currentlyRunning, isDownloading, isUpdatePending } = Updates.useUpdates();
  const [startupMs, setStartupMs] = useState<number | null>(null);

  return (
    <View
      style={styles.screen}
      onLayout={() => setStartupMs((current) => current ?? readStartupTime())}
    >
      <StatusBar style='light' />
      <Image source={logo} style={styles.logo} />
      <Text style={styles.title}>Veles</Text>

      <View style={styles.card}>
        <Row label={t({ en: 'App version', pl: 'Wersja aplikacji' })}>
          {currentlyRunning.runtimeVersion ?? 'Expo Go'}
        </Row>
        <Row label={t({ en: 'Code', pl: 'Kod' })}>{describeCode(currentlyRunning)}</Row>
        <Row label={t({ en: 'Start time', pl: 'Czas startu' })}>
          {startupMs === null ? '–' : `${startupMs} ms`}
        </Row>
      </View>

      {isDownloading ? (
        <Text style={styles.hint}>
          {t({ en: 'Downloading an update…', pl: 'Pobieram aktualizację…' })}
        </Text>
      ) : null}
      {isUpdatePending ? (
        <Pressable
          android_ripple={{ color: '#ffffff33' }}
          onPress={() => void Updates.reloadAsync()}
          style={styles.button}
        >
          <Text style={styles.buttonText}>
            {t({ en: 'Use the new version', pl: 'Włącz nową wersję' })}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function describeCode({ createdAt, isEmbeddedLaunch }: Updates.CurrentlyRunningInfo) {
  if (isEmbeddedLaunch || !createdAt) return t({ en: 'from the APK', pl: 'z pliku APK' });
  const time = createdAt.toLocaleString(isPolish ? 'pl' : 'en', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
  return t({ en: `update ${time}`, pl: `aktualizacja ${time}` });
}

function Row({ children, label }: { children: string; label: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: '#2563eb',
    borderRadius: 12,
    marginTop: 16,
    overflow: 'hidden',
    paddingVertical: 14,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  card: { backgroundColor: '#12161c', borderRadius: 16, gap: 12, marginTop: 24, padding: 16 },
  hint: { color: '#9aa4b2', marginTop: 16, textAlign: 'center' },
  label: { color: '#9aa4b2', fontSize: 16 },
  logo: { alignSelf: 'center', height: 160, width: 160 },
  row: { flexDirection: 'row', gap: 12, justifyContent: 'space-between' },
  screen: { backgroundColor: '#07090c', flex: 1, justifyContent: 'center', padding: 24 },
  title: { color: '#fff', fontSize: 32, fontWeight: '700', textAlign: 'center' },
  value: { color: '#fff', flexShrink: 1, fontSize: 16, fontWeight: '600', textAlign: 'right' },
});
