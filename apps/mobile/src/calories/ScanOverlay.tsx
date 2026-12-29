import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../theme';

export type Point = { x: number; y: number };

const AnimatedPath = Animated.createAnimatedComponent(Path);
/** The outline follows the barcode between two reads instead of jumping. */
const FOLLOW = { duration: 90, easing: Easing.linear };

type BarcodeOutlineProps = {
  /** Green: the barcode is read, and the picture no longer matters. */
  accepted: boolean;
  corners: Point[] | null;
};

/** Marks the barcode that the camera sees. */
export function BarcodeOutline({ accepted, corners }: BarcodeOutlineProps) {
  const points = useSharedValue([0, 0, 0, 0, 0, 0, 0, 0]);
  const opacity = useSharedValue(0);
  const pop = useSharedValue(1);

  useEffect(() => {
    if (corners?.length !== 4) {
      opacity.set(withTiming(0, { duration: 160 }));
      return;
    }
    const next = corners.flatMap(({ x, y }) => [x, y]);
    // Nothing to follow when it was hidden.
    points.set(opacity.get() < 0.05 ? next : withTiming(next, FOLLOW));
    opacity.set(withTiming(1, { duration: 80 }));
  }, [corners, opacity, points]);

  useEffect(() => {
    if (accepted) {
      pop.set(withSequence(withTiming(2.2, { duration: 90 }), withSpring(1, { duration: 400 })));
    }
  }, [accepted, pop]);

  const pathProps = useAnimatedProps(() => {
    const [ax, ay, bx, by, cx, cy, dx, dy] = points.get();
    return {
      d: `M${ax} ${ay}L${bx} ${by}L${cx} ${cy}L${dx} ${dy}Z`,
      strokeWidth: 3 * pop.get(),
    };
  });
  const fade = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  const color = accepted ? colors.success : colors.accent;

  return (
    <Animated.View pointerEvents='none' style={[StyleSheet.absoluteFill, fade]}>
      <Svg height='100%' width='100%'>
        <AnimatedPath
          animatedProps={pathProps}
          fill={color}
          fillOpacity={0.2}
          stroke={color}
          strokeLinejoin='round'
        />
      </Svg>
    </Animated.View>
  );
}

const CORNERS =
  'M8 24V14A6 6 0 0 1 14 8H24M96 8H106A6 6 0 0 1 112 14V24M112 56V66A6 6 0 0 1 106 72H96M24 72H14A6 6 0 0 1 8 66V56';

/** Shows where to hold the barcode while the camera sees none. */
export function ScanGuide({ visible }: { visible: boolean }) {
  const reduceMotion = useReducedMotion();
  const shown = useSharedValue(1);
  const sweep = useSharedValue(0);

  useEffect(() => {
    shown.set(withTiming(visible ? 1 : 0, { duration: 160 }));
  }, [shown, visible]);
  useEffect(() => {
    if (reduceMotion) return;
    const timing = { duration: 1400, easing: Easing.inOut(Easing.quad) };
    sweep.set(withRepeat(withTiming(1, timing), -1, true));
  }, [reduceMotion, sweep]);

  const guideStyle = useAnimatedStyle(() => ({
    opacity: shown.get() * 0.85,
    transform: [{ scale: 1 + (1 - shown.get()) * 0.08 }],
  }));
  const lineStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (sweep.get() - 0.5) * 76 }],
  }));

  return (
    <Animated.View pointerEvents='none' style={[styles.guide, guideStyle]}>
      <Svg height='100%' style={StyleSheet.absoluteFill} viewBox='0 0 120 80' width='100%'>
        <Path d={CORNERS} fill='none' stroke='#ffffff' strokeLinecap='round' strokeWidth={2.4} />
      </Svg>
      <Animated.View style={[styles.line, lineStyle]}>
        <View style={styles.glow} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  glow: {
    backgroundColor: colors.accent,
    borderRadius: 6,
    height: 8,
    opacity: 0.22,
    position: 'absolute',
    top: -3,
    width: '100%',
  },
  guide: {
    alignItems: 'center',
    alignSelf: 'center',
    aspectRatio: 1.5,
    justifyContent: 'center',
    maxWidth: 280,
    width: '68%',
  },
  line: { backgroundColor: colors.accent, borderRadius: 1, height: 2, width: '76%' },
});
