import { setItems } from './setMenu';
import CheckIcon from 'lucide-react-native/icons/check';
import { useRef, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, View, type TextInputInstance } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import {
  filledFromPrevious,
  hintValue,
  MEASURE_FIELDS,
  SET_TYPES,
  type SetMetrics,
} from '@/pages/workouts/metrics';
import type { WorkoutSetData, WorkoutSlotData } from '@/pages/workouts/workouts.server';
import { t } from '../../i18n';
import { colors } from '../../theme';
import { longPressFeedback, successFeedback, tick } from '../../ui/haptics';
import { Menu } from '../../ui/Menu';
import { SwipeToDelete } from '../../ui/SwipeToDelete';
import { TypeFlash } from './TypeFlash';
import { Badge } from '../SetBadges';
import { restTimer } from '../rest/restTimer';
import type { SetPatch } from './editQueue';
import type { Actions } from './session.query';
import { MetricInput } from './MetricInput';
import { SetSheet } from './SetSheet';

type Props = {
  slot: WorkoutSlotData;
  set: WorkoutSetData;
  number: number;
  actions: Actions;
  finished: boolean;
  workoutId: string;
};

export function SetRow({ slot, set, number, actions, finished, workoutId }: Props) {
  const [menu, setMenu] = useState<'actions' | 'types' | 'edit' | 'complete' | null>(null);
  const [flash, setFlash] = useState(0);
  const fields = MEASURE_FIELDS[slot.measure];
  const second = useRef<TextInputInstance>(null);
  const scale = useSharedValue(1);
  const pulse = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const update = (patch: SetPatch) => actions.updateSet(set.id, patch);
  const remove = () => actions.deleteSet(set.id);
  const more = () => {
    Keyboard.dismiss();
    longPressFeedback();
    setMenu('actions');
  };

  function complete(values: Partial<SetMetrics>) {
    update({ ...values, done: true });
    successFeedback();
    scale.set(withSequence(withTiming(1.14, { duration: 90 }), withTiming(1, { duration: 140 })));
    const later = slot.sets.slice(slot.sets.indexOf(set) + 1);
    if (!finished && slot.restSeconds !== null && !later.some((row) => row.done)) {
      restTimer.start({ label: slot.name, seconds: slot.restSeconds, workoutId });
    }
  }
  function toggle() {
    Keyboard.dismiss();
    if (set.done) {
      tick();
      update({ done: false });
      return;
    }
    const fill = filledFromPrevious(set, slot.measure);
    if (fill) complete(fill);
    else setMenu('complete');
  }
  function cycle() {
    const type = SET_TYPES[(SET_TYPES.indexOf(set.type) + 1) % SET_TYPES.length] ?? 'normal';
    tick();
    update({ type });
    setFlash((i) => i + 1);
  }
  return (
    <>
      <View style={[styles.row, set.done && !finished && styles.done]}>
        <View style={{ width: 48 }}>
          <Pressable
            onPress={cycle}
            onLongPress={more}
            accessibilityRole='button'
            style={styles.button}
          >
            <Badge large number={number} type={set.type} />
          </Pressable>
        </View>
        {fields.map((field, index) => (
          <MetricInput
            field={field}
            more={more}
            key={field.key}
            value={set[field.key]}
            hint={hintValue(set, field.key)}
            ref={index === 1 ? second : undefined}
            next={index === 0 && fields.length === 2 ? () => second.current?.focus() : undefined}
            onChange={(value) => update({ [field.key]: value })}
          />
        ))}
        {!finished ? (
          <View style={{ width: 48 }}>
            <SwipeToDelete onDelete={remove}>
              <Pressable
                accessibilityRole='checkbox'
                accessibilityLabel={t({ en: 'Complete set', pl: 'Zakończ serię' })}
                accessibilityState={{ checked: set.done }}
                onPress={toggle}
                onLongPress={more}
                style={styles.button}
              >
                <Animated.View style={[styles.check, set.done && styles.checked, pulse]}>
                  <CheckIcon
                    color={set.done ? 'white' : colors.mutedStrong}
                    size={22}
                    strokeWidth={2.8}
                  />
                </Animated.View>
              </Pressable>
            </SwipeToDelete>
          </View>
        ) : null}
        {flash ? <TypeFlash key={flash} type={set.type} close={() => setFlash(0)} /> : null}
      </View>
      {menu === 'actions' || menu === 'types' ? (
        <Menu
          open
          onClose={() => setMenu(null)}
          items={setItems(menu, set, actions, setMenu)}
          title={t({ en: 'Set', pl: 'Seria' })}
        />
      ) : null}
      {menu === 'edit' || menu === 'complete' ? (
        <SetSheet
          slot={slot}
          set={set}
          save={menu === 'complete' ? complete : update}
          close={() => setMenu(null)}
        />
      ) : null}
    </>
  );
}
const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
    borderRadius: 12,
    paddingRight: 4,
  },
  done: { backgroundColor: colors.successSurface },
  button: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  check: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    width: 40,
    height: 40,
  },
  checked: { backgroundColor: '#16a34a', borderColor: colors.successBorder },
});
