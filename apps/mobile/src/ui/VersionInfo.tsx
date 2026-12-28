import { useUpdates } from 'expo-updates';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { locale } from '../i18n';
import { readStartupTime } from '../startupTime';
import { colors } from '../theme';

/** Small print that tells which build runs and how fast it started. */
export function VersionInfo() {
  const { currentlyRunning } = useUpdates();
  const [startupMs] = useState(readStartupTime);
  const { createdAt, isEmbeddedLaunch, runtimeVersion } = currentlyRunning;
  const code =
    isEmbeddedLaunch || !createdAt
      ? 'APK'
      : createdAt.toLocaleString(locale, { dateStyle: 'short', timeStyle: 'short' });
  const start = startupMs === null ? '' : ` · start ${startupMs} ms`;

  return (
    <Text style={styles.text}>
      Veles {runtimeVersion ?? ''} · {code}
      {start}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: { color: colors.muted, fontSize: 12, marginTop: 24, textAlign: 'center' },
});
