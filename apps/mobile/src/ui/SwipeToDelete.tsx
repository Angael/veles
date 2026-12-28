import Trash2Icon from 'lucide-react-native/icons/trash-2';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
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
      renderRightActions={() => (
        <View style={styles.action}>
          <Trash2Icon color={colors.danger} size={20} />
        </View>
      )}
      rightThreshold={72}
    >
      {children}
    </Swipeable>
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
