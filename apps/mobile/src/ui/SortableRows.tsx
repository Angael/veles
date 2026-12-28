import GripVerticalIcon from 'lucide-react-native/icons/grip-vertical';
import { type ReactNode, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { t } from '../i18n';
import { colors, radius } from '../theme';
import { longPressFeedback, tick } from './haptics';

const SETTLE = { dampingRatio: 0.9, duration: 260 };

type SortableRowsProps<Key extends string> = {
  items: Key[];
  labelOf: (key: Key) => string;
  onReorder: (items: Key[]) => void;
  renderRow: (key: Key) => ReactNode;
  /** All rows have the same height, so a drag needs no measuring. */
  rowHeight: number;
};

/** Short list that the user reorders by dragging the handle of a row. */
export function SortableRows<Key extends string>({
  items,
  labelOf,
  onReorder,
  renderRow,
  rowHeight,
}: SortableRowsProps<Key>) {
  /** Order during a drag; React gets it only when the finger goes up. */
  const order = useSharedValue<string[]>(items);
  useEffect(() => {
    order.set(items);
  }, [items, order]);

  function commit(next: string[]) {
    if (next.join() === items.join()) return;
    onReorder(items.toSorted((a, b) => next.indexOf(a) - next.indexOf(b)));
  }

  // A fixed render order: only the position changes, so no row is mounted again.
  const fixed = items.toSorted();

  return (
    <View style={{ height: items.length * rowHeight }}>
      {fixed.map((key) => (
        <SortableRow
          id={key}
          initialIndex={items.indexOf(key)}
          key={key}
          label={labelOf(key)}
          onDrop={commit}
          onMove={(direction) => {
            const next = [...items];
            const from = next.indexOf(key);
            next.splice(from, 1);
            next.splice(Math.max(0, from + direction), 0, key);
            onReorder(next);
          }}
          order={order}
          rowHeight={rowHeight}
        >
          {renderRow(key)}
        </SortableRow>
      ))}
    </View>
  );
}

type SortableRowProps = {
  children: ReactNode;
  id: string;
  initialIndex: number;
  label: string;
  onDrop: (order: string[]) => void;
  /** For screen readers, which cannot drag. */
  onMove: (direction: -1 | 1) => void;
  order: SharedValue<string[]>;
  rowHeight: number;
};

function SortableRow({
  children,
  id,
  initialIndex,
  label,
  onDrop,
  onMove,
  order,
  rowHeight,
}: SortableRowProps) {
  const top = useSharedValue(initialIndex * rowHeight);
  const lifted = useSharedValue(0);
  const start = useSharedValue(0);

  // The row under the finger follows it; the others move out of its way.
  useAnimatedReaction(
    () => order.get().indexOf(id),
    (index, previous) => {
      if (index === previous || lifted.get() > 0) return;
      top.set(previous === null ? index * rowHeight : withSpring(index * rowHeight, SETTLE));
    },
  );

  const drag = Gesture.Pan()
    .minDistance(0)
    .onStart(() => {
      start.set(top.get());
      lifted.set(withTiming(1, { duration: 120 }));
      scheduleOnRN(longPressFeedback);
    })
    .onUpdate((event) => {
      const last = (order.get().length - 1) * rowHeight;
      top.set(Math.min(last, Math.max(0, start.get() + event.translationY)));
      const from = order.get().indexOf(id);
      const to = Math.round(top.get() / rowHeight);
      if (to === from) return;
      const next = order.get().filter((key) => key !== id);
      next.splice(to, 0, id);
      order.set(next);
      scheduleOnRN(tick);
    })
    .onFinalize((_event, success) => {
      if (!success && lifted.get() === 0) return;
      lifted.set(withTiming(0, { duration: 160 }));
      top.set(withSpring(order.get().indexOf(id) * rowHeight, SETTLE));
      scheduleOnRN(onDrop, order.get());
    });

  const style = useAnimatedStyle(() => ({
    backgroundColor: lifted.get() > 0 ? '#1b222a' : 'transparent',
    transform: [{ translateY: top.get() }, { scale: 1 + lifted.get() * 0.02 }],
    zIndex: lifted.get() > 0 ? 1 : 0,
  }));

  return (
    <Animated.View style={[styles.row, { height: rowHeight }, style]}>
      <GestureDetector gesture={drag}>
        <View
          accessibilityActions={[
            { label: t({ en: 'Move up', pl: 'Przenieś wyżej' }), name: 'decrement' },
            { label: t({ en: 'Move down', pl: 'Przenieś niżej' }), name: 'increment' },
          ]}
          accessibilityLabel={t({ en: `Reorder ${label}`, pl: `Zmień kolejność: ${label}` })}
          accessibilityRole='adjustable'
          accessible
          onAccessibilityAction={({ nativeEvent }) =>
            onMove(nativeEvent.actionName === 'decrement' ? -1 : 1)
          }
          style={styles.handle}
        >
          <GripVerticalIcon color={colors.mutedStrong} size={20} />
        </View>
      </GestureDetector>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  handle: { alignItems: 'center', height: '100%', justifyContent: 'center', width: 44 },
  row: {
    alignItems: 'center',
    borderRadius: radius.sm,
    flexDirection: 'row',
    left: 0,
    paddingRight: 4,
    position: 'absolute',
    right: 0,
  },
});
