import { reloadAsync } from 'expo-updates';
import { Component, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { clearSavedQueries } from '../api/queryClient';
import { t } from '../i18n';
import { colors, space } from '../theme';
import { EmptyState } from './States';

type ErrorBoundaryProps = { children: ReactNode };

/**
 * Shows a restart button when a screen fails, instead of an empty app. The restart also drops the
 * saved copy of server data, because broken data would fail again.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <View style={styles.screen}>
        <EmptyState
          action={{
            label: t({ en: 'Start again', pl: 'Uruchom ponownie' }),
            onPress: () => {
              clearSavedQueries();
              void reloadAsync();
            },
          }}
          text={error.message}
          title={t({ en: 'Something went wrong', pl: 'Coś poszło nie tak' })}
        />
      </View>
    );
  }
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.page, flex: 1, justifyContent: 'center', padding: space.md },
});
