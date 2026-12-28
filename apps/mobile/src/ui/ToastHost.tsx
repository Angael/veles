import CircleAlertIcon from 'lucide-react-native/icons/circle-alert';
import CircleCheckIcon from 'lucide-react-native/icons/circle-check';
import { useEffect, useSyncExternalStore } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, space } from '../theme';
import { Btn } from './Btn';
import { toastStore } from './toast';
import { Txt } from './Txt';

const VISIBLE_MS = { error: 7000, success: 3500 };

/** Short message at the top of the screen, away from the thumb area and the keyboard. */
export function ToastHost() {
  const insets = useSafeAreaInsets();
  const toast = useSyncExternalStore(toastStore.subscribe, toastStore.get);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => toastStore.dismiss(toast.id), VISIBLE_MS[toast.tone]);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;
  const Icon = toast.tone === 'error' ? CircleAlertIcon : CircleCheckIcon;
  const { action } = toast;

  return (
    <Animated.View
      entering={FadeInUp.duration(220)}
      exiting={FadeOutUp.duration(160)}
      key={toast.id}
      style={[styles.root, { top: insets.top + space.xs }]}
    >
      <Pressable
        accessibilityLiveRegion='assertive'
        accessibilityRole='alert'
        onPress={() => toastStore.dismiss(toast.id)}
        style={[styles.toast, toast.tone === 'error' ? styles.error : null]}
      >
        <Icon color={toast.tone === 'error' ? colors.danger : colors.success} size={20} />
        <Txt style={styles.text} tone='strong'>
          {toast.text}
        </Txt>
        {action ? (
          <Btn
            onPress={() => {
              toastStore.dismiss(toast.id);
              action.onPress();
            }}
            size='sm'
            variant='outline'
          >
            {action.label}
          </Btn>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  error: { backgroundColor: '#2a1215', borderColor: colors.dangerBorder },
  root: { left: space.sm, position: 'absolute', right: space.sm },
  text: { flex: 1 },
  toast: {
    alignItems: 'center',
    backgroundColor: '#1b222a',
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    borderWidth: 1,
    elevation: 12,
    flexDirection: 'row',
    gap: space.sm,
    minHeight: 52,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
  },
});
