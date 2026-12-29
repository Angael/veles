import GripVerticalIcon from 'lucide-react-native/icons/grip-vertical';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import type { WorkoutSlotData } from '@/pages/workouts/workouts.server';
import { t } from '../../i18n';
import { colors } from '../../theme';
import { tick, longPressFeedback } from '../../ui/haptics';
import { Sheet } from '../../ui/Sheet';
import { Txt } from '../../ui/Txt';
import type { Actions } from './session.query';

const HEIGHT = 60;
type Props = { slots: WorkoutSlotData[]; move: Actions['move']; close: () => void };

/** Fixed-height rows let the UI thread move neighbours without measuring exercise cards. */
export function Reorder({ slots, move, close }: Props) {
  const active = useSharedValue(-1);
  const target = useSharedValue(-1);
  return (
    <Sheet
      open
      onClose={close}
      title={t({ en: 'Drag to reorder', pl: 'Przeciągnij, aby zmienić kolejność' })}
    >
      <View>
        {slots.map((slot, index) => (
          <Row
            key={slot.id}
            index={index}
            name={slot.name}
            active={active}
            target={target}
            count={slots.length}
            drop={(delta) => move(slot.id, delta)}
          />
        ))}
      </View>
    </Sheet>
  );
}
type RowProps = {
  name: string;
  index: number;
  count: number;
  active: SharedValue<number>;
  target: SharedValue<number>;
  drop: (delta: number) => void;
};
function Row({ name, index, count, active, target, drop }: RowProps) {
  const offset = useSharedValue(0);
  const pan = Gesture.Pan()
    .minDistance(4)
    .onStart(() => {
      active.set(index);
      target.set(index);
      scheduleOnRN(longPressFeedback);
    })
    .onUpdate((event) => {
      const y = Math.min(
        (count - 1 - index) * HEIGHT,
        Math.max(-index * HEIGHT, event.translationY),
      );
      offset.set(y);
      const next = index + Math.round(y / HEIGHT);
      if (target.get() !== next) {
        target.set(next);
        scheduleOnRN(tick);
      }
    })
    .onEnd(() => {
      scheduleOnRN(drop, target.get() - index);
    })
    .onFinalize(() => {
      active.set(-1);
      target.set(-1);
      offset.set(0);
    });
  const style = useAnimatedStyle(() => {
    const from = active.get();
    const to = target.get();
    let shift = 0;
    if (index > from && index <= to) shift = -HEIGHT;
    if (index < from && index >= to) shift = HEIGHT;
    return {
      zIndex: from === index ? 1 : 0,
      transform: [
        { translateY: from === index ? offset.get() : withTiming(shift, { duration: 120 }) },
      ],
    };
  });
  return (
    <Animated.View
      style={[
        style,
        {
          height: HEIGHT,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          paddingLeft: 12,
          borderBottomWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surfaceSolid,
        },
      ]}
    >
      <Txt tone='muted'>{index + 1}</Txt>
      <Txt numberOfLines={1} weight='600' style={{ flex: 1 }}>
        {name}
      </Txt>
      <GestureDetector gesture={pan}>
        <View style={{ width: 60, height: HEIGHT, justifyContent: 'center', alignItems: 'center' }}>
          <GripVerticalIcon color={colors.accent} size={22} />
        </View>
      </GestureDetector>
    </Animated.View>
  );
}
