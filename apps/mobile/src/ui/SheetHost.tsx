import { useEffect, useSyncExternalStore } from 'react';
import {
  BackHandler,
  Keyboard,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, {
  scrollTo,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { t } from '../i18n';
import { colors, radius, space } from '../theme';
import { type SheetEntry, sheetStore } from './sheetStore';
import { Txt } from './Txt';

/** Critically damped: fast, no bounce, and it continues from the speed of the finger. */
const SPRING = { dampingRatio: 1, duration: 340 } as const;
const CLOSE_SPRING = { ...SPRING, duration: 260, overshootClamping: true } as const;
/** Where the finger's speed would carry the sheet; past this part of its height it closes. */
const FLING_SECONDS = 0.18;
const CLOSE_PART = 0.4;

export function SheetHost() {
  const entries = useSyncExternalStore(sheetStore.subscribe, sheetStore.get);
  return entries.map((entry) => <SheetFrame entry={entry} key={entry.id} />);
}

function SheetFrame({ entry }: { entry: SheetEntry }) {
  const { id, onClose, open } = entry;
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const keyboard = useReanimatedKeyboardAnimation();
  const reduceMotion = useReducedMotion();
  /** How far the sheet is pushed down: 0 is open, its own height is closed. */
  const offset = useSharedValue(windowHeight);
  const sheetHeight = useSharedValue(0);
  const scrollY = useSharedValue(0);
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const topGap = insets.top + space.lg;

  /** Runs after an exit: removes the sheet, or brings it back when its owner refused to close. */
  function settle() {
    const isOpen = sheetStore.get().find((item) => item.id === id)?.open;
    if (isOpen) offset.set(withSpring(0, SPRING));
    else sheetStore.remove(id);
  }

  function slideOut() {
    if (reduceMotion || sheetHeight.get() === 0) return settle();
    offset.set(
      withSpring(sheetHeight.get(), CLOSE_SPRING, (finished) => {
        if (finished) scheduleOnRN(settle);
      }),
    );
  }

  /** The sheet enters when its height is known, so it always travels its own height. */
  function measure(height: number) {
    const isFirst = sheetHeight.get() === 0;
    sheetHeight.set(height);
    if (!isFirst || !open) return;
    offset.set(reduceMotion ? 0 : height);
    if (!reduceMotion) offset.set(withSpring(0, SPRING));
  }

  const leaving = useSharedValue(false);
  useEffect(() => {
    if (open) {
      // Opened again during its exit.
      if (sheetHeight.get() > 0) offset.set(withSpring(0, SPRING));
      leaving.set(false);
      return;
    }
    // Not for a menu: the screen it opens may already have a focused field.
    if (Keyboard.isVisible()) Keyboard.dismiss();
    // A swipe already moves the sheet out; a second animation would stop it for a moment.
    if (!leaving.get()) slideOut();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [onClose, open]);

  const release = (velocityY: number) => {
    'worklet';
    const height = sheetHeight.get();
    if (offset.get() + velocityY * FLING_SECONDS < height * CLOSE_PART) {
      offset.set(withSpring(0, { ...SPRING, velocity: velocityY }));
      return;
    }
    leaving.set(true);
    offset.set(
      withSpring(height, { ...CLOSE_SPRING, velocity: Math.max(velocityY, 0) }, (finished) => {
        leaving.set(false);
        if (finished) scheduleOnRN(settle);
      }),
    );
    scheduleOnRN(onClose);
  };

  const headerPan = Gesture.Pan()
    .onChange((event) => {
      offset.set(Math.max(0, offset.get() + event.changeY));
    })
    .onEnd((event) => release(event.velocityY));

  // The content scrolls first; from its top edge the same finger pulls the whole sheet down.
  const nativeScroll = Gesture.Native();
  const contentPan = Gesture.Pan()
    .activeOffsetY([-12, 12])
    .failOffsetX([-16, 16])
    .simultaneousWithExternalGesture(nativeScroll)
    .onChange((event) => {
      const isPulling = offset.get() > 0;
      if (!isPulling && (scrollY.get() > 0 || event.changeY <= 0)) return;
      offset.set(Math.max(0, offset.get() + event.changeY));
      scrollTo(scrollRef, 0, 0, false);
    })
    .onEnd((event) => {
      if (offset.get() > 0) release(event.velocityY);
    });

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.set(event.contentOffset.y);
  });

  const scrimStyle = useAnimatedStyle(() => ({
    opacity: sheetHeight.get() === 0 ? 0 : 1 - Math.min(1, offset.get() / sheetHeight.get()),
  }));
  const sheetStyle = useAnimatedStyle(() => ({
    // `keyboard.height` is negative while the keyboard is open.
    maxHeight: windowHeight - topGap + keyboard.height.get(),
    transform: [{ translateY: offset.get() + keyboard.height.get() }],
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
        onLayout={(event) => measure(event.nativeEvent.layout.height)}
        style={[styles.sheet, sheetStyle]}
      >
        <GestureDetector gesture={headerPan}>
          <View style={styles.header}>
            <View style={styles.handle} />
            {entry.title === undefined ? null : (
              <Txt accessibilityRole='header' size={18} tone='strong' weight='600'>
                {entry.title}
              </Txt>
            )}
          </View>
        </GestureDetector>
        <GestureDetector gesture={Gesture.Simultaneous(contentPan, nativeScroll)}>
          <Animated.ScrollView
            bounces={false}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps='handled'
            onScroll={onScroll}
            overScrollMode='never'
            ref={scrollRef}
            scrollEventThrottle={16}
            style={styles.scroll}
          >
            {entry.content}
          </Animated.ScrollView>
        </GestureDetector>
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
