import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { radius } from '../theme';

const HEIGHTS = { lg: 12, overlay: 20, sm: 6, xs: 4 } as const;
const OVER_COLOR = '#f87171';
const timing = { duration: 500, easing: Easing.out(Easing.cubic) };

type MeterProps = { color: string; goal: number; size: keyof typeof HEIGHTS; value: number };

/**
 * Progress bar for kcal, macros, and extras. Its length is the larger of value and goal, so eating
 * over the goal grows a red part after the goal mark.
 */
export function Meter({ color, goal, size, value }: MeterProps) {
  const over = value > goal;
  const scale = Math.max(value, goal);
  const within = scale > 0 ? (Math.min(value, goal) / scale) * 100 : 0;

  const fillStyle = useAnimatedStyle(() => ({ width: withTiming(`${within}%`, timing) }));
  const overStyle = useAnimatedStyle(() => ({
    width: withTiming(`${over ? 100 - within : 0}%`, timing),
  }));

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility='no-hide-descendants'
      style={[styles.track, { height: HEIGHTS[size] }]}
    >
      <Animated.View
        style={[styles.fill, { backgroundColor: color, opacity: over ? 0.72 : 0.92 }, fillStyle]}
      />
      {over ? <View style={styles.mark} /> : null}
      <Animated.View style={[styles.over, overStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { borderRadius: radius.pill },
  mark: { width: 2 },
  over: { backgroundColor: OVER_COLOR },
  track: {
    backgroundColor: 'rgba(148, 163, 184, 0.18)',
    borderRadius: radius.pill,
    flexDirection: 'row',
    overflow: 'hidden',
  },
});
