import { type ReactNode, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

const GAP = 12;
/** How far ahead a flick counts, in seconds: a short fast swipe turns the page too. */
const FLICK_SECONDS = 0.18;
/** Share of the width after which a slow swipe turns the page. */
const TURN_SHARE = 0.3;
const EDGE_RESISTANCE = 0.25;
const SPRING = { dampingRatio: 1, duration: 320 };

type PagerProps = {
  index: number;
  max?: number;
  min?: number;
  onChange: (index: number) => void;
  /** Pages must have the same height. The neighbors are drawn too, ready for the finger. */
  renderPage: (index: number) => ReactNode;
};

/**
 * Endless row of pages that follows the finger, for calendars. Every page keeps its own place on
 * the row, so a page change never moves the views, and a new swipe can catch a moving row.
 */
export function Pager({
  index,
  max = Number.POSITIVE_INFINITY,
  min = Number.NEGATIVE_INFINITY,
  onChange,
  renderPage,
}: PagerProps) {
  // Places count from the first page: large numbers would lose fractions of a pixel.
  const [anchor] = useState(index);
  const [width, setWidth] = useState(0);
  const step = width + GAP;
  const first = min - anchor;
  const last = max - anchor;
  const position = useSharedValue(0);
  const target = useSharedValue(0);
  const start = useSharedValue(0);
  const shown = useRef(index);

  // Arrows and "Today" change the page from outside; a longer way starts one page before the end.
  useEffect(() => {
    const change = index - shown.current;
    if (change === 0) return;
    shown.current = index;
    const next = index - anchor;
    if (Math.abs(change) > 1) position.set(next - Math.sign(change));
    target.set(next);
    position.set(withSpring(next, SPRING));
  }, [anchor, index, position, target]);

  function turn(next: number) {
    shown.current = next;
    onChange(next);
  }

  const swipe = Gesture.Pan()
    .enabled(width > 0)
    .activeOffsetX([-12, 12])
    .failOffsetY([-12, 12])
    .onStart((event) => {
      // The first pixels only recognize the swipe; without them the row does not jump.
      start.set(position.get() + event.translationX / step);
    })
    .onUpdate((event) => {
      const next = start.get() - event.translationX / step;
      const inside = Math.min(last, Math.max(first, next));
      position.set(inside + (next - inside) * EDGE_RESISTANCE);
    })
    .onEnd((event) => {
      const velocity = -event.velocityX / step;
      const from = target.get();
      const moved = position.get() - from + velocity * FLICK_SECONDS;
      const wanted = Math.abs(moved) > TURN_SHARE ? from + Math.sign(moved) : from;
      const next = Math.min(last, Math.max(first, wanted));
      target.set(next);
      position.set(withSpring(next, { ...SPRING, velocity }));
      if (next !== from) scheduleOnRN(turn, next + anchor);
    })
    .onFinalize((_event, success) => {
      if (!success) position.set(withSpring(target.get(), SPRING));
    });

  const rowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -position.get() * step }],
  }));

  const pages = width === 0 ? [index] : [index - 1, index, index + 1];
  return (
    <GestureDetector gesture={swipe}>
      <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={styles.window}>
        <Animated.View style={rowStyle}>
          {pages
            .filter((page) => page >= min && page <= max)
            .map((page) => (
              <View
                accessibilityElementsHidden={page !== index}
                importantForAccessibility={page === index ? 'auto' : 'no-hide-descendants'}
                key={page}
                style={[
                  page === index ? null : styles.neighbor,
                  { left: (page - anchor) * step },
                  width === 0 ? null : { width },
                ]}
              >
                {renderPage(page)}
              </View>
            ))}
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  neighbor: { position: 'absolute', top: 0 },
  window: { overflow: 'hidden' },
});
