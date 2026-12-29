import { QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context';
import { queryClient } from './api/queryClient';
import { refreshSession, useSignedIn } from './api/session';
import { AddFoodSheet } from './calories/AddFoodSheet';
import { RootNavigator } from './navigation/RootNavigator';
import { SignInScreen } from './SignInScreen';
import { colors } from './theme';
import { SheetHost } from './ui/SheetHost';
import { ErrorBoundary } from './ui/ErrorBoundary';
import { openKeyboardAfterStart } from './ui/openKeyboardAfterStart';
import { ToastHost } from './ui/ToastHost';
import { useAutoUpdates } from './updates/appUpdate';

export function App() {
  const signedIn = useSignedIn();

  useEffect(() => {
    // An offline phone keeps the session it has.
    if (signedIn) refreshSession().catch(() => undefined);
  }, [signedIn]);

  useEffect(() => openKeyboardAfterStart(), []);
  useAutoUpdates();

  return (
    <GestureHandlerRootView style={styles.app}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <KeyboardProvider>
          <QueryClientProvider client={queryClient}>
            <StatusBar style='light' />
            <ErrorBoundary>
              {signedIn ? <RootNavigator /> : <SignInScreen />}
              {signedIn ? <AddFoodSheet /> : null}
              <SheetHost />
            </ErrorBoundary>
            <ToastHost />
          </QueryClientProvider>
        </KeyboardProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ app: { backgroundColor: colors.page, flex: 1 } });
