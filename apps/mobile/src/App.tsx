import { QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context';
import { queryClient } from './api/queryClient';
import { refreshSession, useSignedIn } from './api/session';
import { SignInScreen } from './SignInScreen';
import { colors } from './theme';
import { WeightScreen } from './weight/WeightScreen';

export function App() {
  const signedIn = useSignedIn();

  useEffect(() => {
    // An offline phone keeps the session it has.
    if (signedIn) refreshSession().catch(() => undefined);
  }, [signedIn]);

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <QueryClientProvider client={queryClient}>
        <StatusBar style='light' />
        <View style={styles.app}>{signedIn ? <WeightScreen /> : <SignInScreen />}</View>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({ app: { backgroundColor: colors.page, flex: 1 } });
