import RotateCcwIcon from 'lucide-react-native/icons/rotate-ccw';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { formatNumber, t } from '../i18n';
import { colors, radius, space } from '../theme';
import { Btn } from '../ui/Btn';
import { tick } from '../ui/haptics';
import { Txt } from '../ui/Txt';

const MIN = 0.5;
const STEP = 0.5;
const THUMB = 22;

type PortionSliderProps = {
  onChange: (portions: number) => void;
  /** The recipe's own portions, which its ingredient amounts are for. */
  recipePortions: number;
  value: number;
};

/** Half-portion slider. The thumb follows the finger; the value changes only at each half. */
export function PortionSlider({ onChange, recipePortions, value }: PortionSliderProps) {
  const [max] = useState(() => Math.max(8, recipePortions, value));
  const [width, setWidth] = useState(0);
  const track = Math.max(1, width - THUMB);
  const progress = useSharedValue((value - MIN) / (max - MIN));
  const step = useSharedValue(value);
  const active = useSharedValue(0);

  useEffect(() => {
    // A change from outside, e.g. the reset button. During a drag the value is already here.
    if (step.get() === value) return;
    step.set(value);
    progress.set(withTiming((value - MIN) / (max - MIN), { duration: 220 }));
  }, [max, progress, step, value]);

  function pick(next: number) {
    tick();
    onChange(next);
  }

  function follow(x: number) {
    'worklet';
    const ratio = Math.min(1, Math.max(0, (x - THUMB / 2) / track));
    progress.set(ratio);
    const next = Math.round((MIN + ratio * (max - MIN)) / STEP) * STEP;
    if (next === step.get()) return;
    step.set(next);
    scheduleOnRN(pick, next);
  }

  const snap = () => {
    'worklet';
    active.set(withTiming(0, { duration: 140 }));
    progress.set(withTiming((step.get() - MIN) / (max - MIN), { duration: 140 }));
  };

  const pan = Gesture.Pan()
    .activeOffsetX([-6, 6])
    .failOffsetY([-14, 14])
    .onStart(() => {
      active.set(withTiming(1, { duration: 120 }));
    })
    .onUpdate((event) => follow(event.x))
    .onFinalize(snap);
  const tap = Gesture.Tap().onEnd((event) => {
    follow(event.x);
    snap();
  });

  const fillStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: progress.get() }] }));
  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.get() * track }, { scale: 1 + active.get() * 0.25 }],
  }));
  const label = t({ en: 'Portions', pl: 'Porcje' });

  return (
    <View>
      <View style={styles.header}>
        <Txt size={14} tone='muted'>
          {label}
        </Txt>
        <Txt size={18} style={styles.value} tone='strong' weight='600'>
          {formatNumber(value)}
        </Txt>
      </View>
      <View style={styles.row}>
        <GestureDetector gesture={Gesture.Exclusive(pan, tap)}>
          <View
            accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
            accessibilityLabel={label}
            accessibilityRole='adjustable'
            accessibilityValue={{ text: formatNumber(value) }}
            accessible
            onAccessibilityAction={({ nativeEvent: { actionName } }) => {
              const change = actionName === 'increment' ? STEP : -STEP;
              onChange(Math.min(max, Math.max(MIN, value + change)));
            }}
            onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
            style={styles.control}
          >
            <View style={styles.track}>
              <Animated.View style={[styles.fill, fillStyle]} />
            </View>
            {width > 0 ? <Animated.View style={[styles.thumb, thumbStyle]} /> : null}
          </View>
        </GestureDetector>
        <Btn
          disabled={value === recipePortions}
          icon={RotateCcwIcon}
          label={t({
            en: `Reset to whole recipe (${formatNumber(recipePortions)})`,
            pl: `Przywróć cały przepis (${formatNumber(recipePortions)})`,
          })}
          onPress={() => onChange(recipePortions)}
          size='sm'
          variant='ghost'
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  control: { flex: 1, height: 44, justifyContent: 'center' },
  fill: {
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    height: '100%',
    transformOrigin: 'left',
    width: '100%',
  },
  header: { alignItems: 'baseline', flexDirection: 'row', justifyContent: 'space-between' },
  row: { alignItems: 'center', flexDirection: 'row', gap: space.xs },
  thumb: {
    backgroundColor: colors.accent,
    borderColor: colors.surfaceSolid,
    borderRadius: THUMB / 2,
    borderWidth: 4,
    elevation: 2,
    height: THUMB,
    position: 'absolute',
    width: THUMB,
  },
  track: {
    backgroundColor: colors.borderStrong,
    borderRadius: radius.pill,
    height: 4,
    marginHorizontal: THUMB / 2,
    overflow: 'hidden',
  },
  value: { fontVariant: ['tabular-nums'] },
});
