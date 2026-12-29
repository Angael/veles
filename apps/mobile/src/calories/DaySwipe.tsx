import type { ReactNode } from 'react';
import { useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { tick } from '../ui/haptics';

const SWIPE_DISTANCE = 70;
const SWIPE_VELOCITY = 600;
const OUT_MS = 110;

type DaySwipeProps = { children: ReactNode; onSwipe: (direction: -1 | 1) => void };

/** Swipe the day card sideways to open the previous or the next day; the new one slides in. */
export function DaySwipe({ children, onSwipe }: DaySwipeProps) {
  const { width } = useWindowDimensions();
  const x = useSharedValue(0);

  function change(direction: -1 | 1) {
    tick();
    onSwipe(direction);
    // The next day is already in place when it comes in from the other side.
    requestAnimationFrame(() => {
      x.set(direction * width * 0.5);
      x.set(withSpring(0, { dampingRatio: 0.9, duration: 340 }));
    });
  }

  const swipe = Gesture.Pan()
    .activeOffsetX([-18, 18])
    .failOffsetY([-12, 12])
    .onUpdate((event) => {
      x.set(event.translationX * 0.6);
    })
    .onEnd((event) => {
      const far = Math.abs(event.translationX) > SWIPE_DISTANCE;
      const fast = Math.abs(event.velocityX) > SWIPE_VELOCITY;
      // A finger that turned back at the end wants to stay on this day.
      const sameWay = event.velocityX * event.translationX >= 0;
      if (!sameWay || (!far && !fast)) {
        x.set(withSpring(0, { dampingRatio: 0.9, duration: 300, velocity: event.velocityX }));
        return;
      }
      const direction = event.translationX > 0 ? -1 : 1;
      x.set(
        withTiming(-direction * width * 0.5, { duration: OUT_MS }, (finished) => {
          if (finished) scheduleOnRN(change, direction);
        }),
      );
    });

  const style = useAnimatedStyle(() => ({
    opacity: 1 - Math.min(1, Math.abs(x.get()) / (width * 0.5)),
    transform: [{ translateX: x.get() }],
  }));

  return (
    <GestureDetector gesture={swipe}>
      <Animated.View style={style}>{children}</Animated.View>
    </GestureDetector>
  );
}
