import { useEffect, useSyncExternalStore } from 'react';
import {
  BackHandler,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { t } from '../i18n';
import { colors, radius, space } from '../theme';
import { type SheetEntry, sheetStore } from './sheetStore';
import { Txt } from './Txt';

const OPEN_MS = 280;
const CLOSE_MS = 200;
const CLOSE_DRAG = 90;
const CLOSE_VELOCITY = 900;

export function SheetHost() {
  const entries = useSyncExternalStore(sheetStore.subscribe, sheetStore.get);
  return entries.map((entry) => <SheetFrame entry={entry} key={entry.id} />);
}

function SheetFrame({ entry }: { entry: SheetEntry }) {
  const { id, onClose, open } = entry;
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const keyboard = useReanimatedKeyboardAnimation();
  const progress = useSharedValue(0);
  const drag = useSharedValue(0);
  const sheetHeight = useSharedValue(windowHeight);
  const topGap = insets.top + space.lg;

  useEffect(() => {
    if (open) {
      progress.set(withTiming(1, { duration: OPEN_MS, easing: Easing.out(Easing.cubic) }));
      return;
    }
    // Not for a menu: the screen it opens may already have a focused field.
    if (Keyboard.isVisible()) Keyboard.dismiss();
    progress.set(
      withTiming(0, { duration: CLOSE_MS, easing: Easing.in(Easing.cubic) }, () => {
        scheduleOnRN(sheetStore.remove, id);
      }),
    );
  }, [id, open, progress]);

  useEffect(() => {
    if (!open) return undefined;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [onClose, open]);

  const pan = Gesture.Pan()
    .onUpdate((event) => {
      drag.set(Math.max(0, event.translationY));
    })
    .onEnd((event) => {
      if (event.translationY > CLOSE_DRAG || event.velocityY > CLOSE_VELOCITY) {
        scheduleOnRN(onClose);
      }
      drag.set(withSpring(0, { damping: 22, overshootClamping: true, stiffness: 240 }));
    });

  const scrimStyle = useAnimatedStyle(() => ({ opacity: progress.get() }));
  const sheetStyle = useAnimatedStyle(() => ({
    // `keyboard.height` is negative while the keyboard is open.
    maxHeight: windowHeight - topGap + keyboard.height.get(),
    transform: [
      {
        translateY: (1 - progress.get()) * sheetHeight.get() + drag.get() + keyboard.height.get(),
      },
    ],
  }));
  const paddingStyle = useAnimatedStyle(() => ({
    paddingBottom: keyboard.height.get() < 0 ? space.sm : insets.bottom + space.sm,
  }));

  return (
    <View pointerEvents={open ? 'auto' : 'none'} style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrimStyle]}>
        <Pressable
          accessibilityLabel={t({ en: 'Close', pl: 'Zamknij' })}
          accessibilityRole='button'
          onPress={onClose}
          style={styles.fill}
        />
      </Animated.View>
      <Animated.View
        accessibilityViewIsModal
        onLayout={(event) => {
          sheetHeight.set(event.nativeEvent.layout.height);
        }}
        style={[styles.sheet, sheetStyle]}
      >
        <GestureDetector gesture={pan}>
          <View style={styles.header}>
            <View style={styles.handle} />
            {entry.title === undefined ? null : (
              <Txt accessibilityRole='header' size={18} tone='strong' weight='600'>
                {entry.title}
              </Txt>
            )}
          </View>
        </GestureDetector>
        <ScrollView
          bounces={false}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps='handled'
          style={styles.scroll}
        >
          {entry.content}
        </ScrollView>
        <Animated.View style={paddingStyle} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: space.md, paddingBottom: space.xs, paddingHorizontal: space.md },
  fill: { flex: 1 },
  handle: {
    alignSelf: 'center',
    backgroundColor: colors.borderStrong,
    borderRadius: 2,
    height: 4,
    width: 36,
  },
  header: { gap: space.md, paddingBottom: space.sm, paddingHorizontal: space.md, paddingTop: 10 },
  scrim: { backgroundColor: colors.scrim },
  scroll: { flexGrow: 0, flexShrink: 1 },
  sheet: {
    backgroundColor: colors.surfaceSolid,
    borderColor: colors.border,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    borderBottomWidth: 0,
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
  },
});
