import Trash2Icon from 'lucide-react-native/icons/trash-2';
import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import { colors, radius } from '../theme';
import { longPressFeedback } from './haptics';

type SwipeToDeleteProps = { children: ReactNode; enabled?: boolean; onDelete: () => void };

/** Swipe a row to the left to delete it. The same action must also exist as a button or menu item. */
export function SwipeToDelete({ children, enabled = true, onDelete }: SwipeToDeleteProps) {
  return (
    <Swipeable
      enabled={enabled}
      friction={1.4}
      onSwipeableWillOpen={() => {
        longPressFeedback();
        onDelete();
      }}
      overshootRight={false}
      renderRightActions={(_progress, translation) => <DeleteAction translation={translation} />}
      rightThreshold={72}
    >
      {children}
    </Swipeable>
  );
}

/** Rows have no background of their own, so the red area appears only while a row moves. */
function DeleteAction({ translation }: { translation: SharedValue<number> }) {
  const visible = useAnimatedStyle(() => ({ opacity: Math.min(1, -translation.get() / 24) }));

  return (
    <Animated.View style={[styles.action, visible]}>
      <Trash2Icon color={colors.danger} size={20} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  action: {
    alignItems: 'flex-end',
    backgroundColor: colors.dangerSurface,
    borderRadius: radius.sm,
    flex: 1,
    justifyContent: 'center',
    paddingRight: 24,
  },
});
