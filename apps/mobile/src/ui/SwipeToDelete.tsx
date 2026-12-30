import Trash2Icon from 'lucide-react-native/icons/trash-2';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { colors, radius } from '../theme';
import { longPressFeedback } from './haptics';

const DELETE_DISTANCE = 96;
const OUT_MS = 160;

type SwipeToDeleteProps = { children: ReactNode; enabled?: boolean; onDelete: () => void };

/**
 * Swipe a row to the left to delete it. The same action must also exist as a button or menu item.
 * The library's Swipeable is not used: it has no vertical limit, so it takes over a slanted scroll.
 */
export function SwipeToDelete({ children, enabled = true, onDelete }: SwipeToDeleteProps) {
  const x = useSharedValue(0);
  const width = useSharedValue(0);

  function remove() {
    longPressFeedback();
    onDelete();
  }

  const swipe = Gesture.Pan()
    .enabled(enabled)
    // The finger must move clearly sideways first; otherwise the touch belongs to the scroll.
    .activeOffsetX(-20)
    .failOffsetX(12)
    .failOffsetY([-8, 8])
    .onUpdate((event) => {
      x.set(Math.min(0, event.translationX));
    })
    .onFinalize((event, success) => {
      // A finger that turned back at the end wants to keep the row.
      const far = event.translationX < -DELETE_DISTANCE && event.velocityX < 100;
      if (!success || !far) {
        x.set(withSpring(0, { dampingRatio: 1, duration: 260 }));
        return;
      }
      x.set(withTiming(-width.get(), { duration: OUT_MS }));
      scheduleOnRN(remove);
    });

  const rowStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  // Rows have no background of their own, so the red area appears only while a row moves.
  const actionStyle = useAnimatedStyle(() => ({ opacity: Math.min(1, -x.get() / 24) }));

  return (
    <GestureDetector gesture={swipe}>
      <View
        onLayout={(event) => width.set(event.nativeEvent.layout.width)}
        style={styles.container}
      >
        <Animated.View pointerEvents='none' style={[styles.action, actionStyle]}>
          <Trash2Icon color={colors.danger} size={20} />
        </Animated.View>
        <Animated.View style={rowStyle}>{children}</Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  action: {
    ...StyleSheet.absoluteFill,
    alignItems: 'flex-end',
    backgroundColor: colors.dangerSurface,
    borderRadius: radius.sm,
    justifyContent: 'center',
    paddingRight: 24,
  },
  container: { overflow: 'hidden' },
});
