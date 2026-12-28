import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { t } from '../i18n';
import { colors, space } from '../theme';
import { Btn } from './Btn';
import { Card } from './Card';
import { Txt } from './Txt';

type EmptyProps = { action?: { label: string; onPress: () => void }; text: string; title: string };

export function EmptyState({ action, text, title }: EmptyProps) {
  return (
    <Card style={styles.empty}>
      <Txt size={18} style={styles.center} tone='strong' weight='600'>
        {title}
      </Txt>
      <Txt style={styles.center} tone='muted'>
        {text}
      </Txt>
      {action ? (
        <Btn onPress={action.onPress} variant='outline'>
          {action.label}
        </Btn>
      ) : null}
    </Card>
  );
}

type LoadStateProps = { error: Error | null; onRetry: () => unknown };

/** Shown until the first data arrives: a spinner, or what went wrong with a retry button. */
export function LoadState({ error, onRetry }: LoadStateProps) {
  if (!error) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.accent} size='large' />
      </View>
    );
  }

  return (
    <EmptyState
      action={{
        label: t({ en: 'Try again', pl: 'Spróbuj ponownie' }),
        onPress: () => void onRetry(),
      }}
      text={error.message}
      title={t({ en: 'Could not load data', pl: 'Nie udało się wczytać danych' })}
    />
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  empty: { alignItems: 'center', paddingVertical: space.xl },
  loading: { alignItems: 'center', paddingVertical: 80 },
});
