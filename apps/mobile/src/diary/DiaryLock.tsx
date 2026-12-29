import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { colors, radius } from '../theme';

const OPEN_MS = 420;

type DiaryLockProps = {
  /** Called when the lock stands open. */
  onOpened: () => void;
  open: boolean;
};

/** Padlock whose shackle lifts and swings aside when the passphrase fits. */
export function DiaryLock({ onOpened, open }: DiaryLockProps) {
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(0);
  const opened = useRef(onOpened);
  opened.current = onOpened;

  useEffect(() => {
    if (!open) return;
    const finish = () => opened.current();
    if (reducedMotion) {
      finish();
      return;
    }
    progress.set(
      withTiming(1, { duration: OPEN_MS, easing: Easing.out(Easing.cubic) }, (finished) => {
        'worklet';
        if (finished) scheduleOnRN(finish);
      }),
    );
  }, [open, progress, reducedMotion]);

  const shackle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(progress.get(), [0, 0.45, 1], [0, -5, -5]) },
      { rotate: `${interpolate(progress.get(), [0, 0.45, 1], [0, 0, 28])}deg` },
    ],
  }));
  const badge = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(progress.get(), [0, 0.45, 1], [1, 0.94, 1.08]) }],
  }));

  return (
    <Animated.View importantForAccessibility='no-hide-descendants' style={[styles.badge, badge]}>
      <Animated.View style={[styles.shackle, shackle]} />
      <View style={styles.body}>
        <View style={styles.keyhole} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.primarySurface,
    borderColor: colors.primaryBorder,
    borderRadius: radius.pill,
    borderWidth: 1,
    height: 72,
    justifyContent: 'center',
    width: 72,
  },
  body: {
    alignItems: 'center',
    backgroundColor: colors.accent,
    borderRadius: 6,
    height: 22,
    justifyContent: 'center',
    width: 30,
  },
  keyhole: { backgroundColor: colors.page, borderRadius: 2, height: 8, width: 4 },
  shackle: {
    borderBottomWidth: 0,
    borderColor: colors.accent,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderWidth: 3,
    height: 14,
    marginBottom: -1,
    transformOrigin: 'right bottom',
    width: 20,
  },
});
