import { exerciseItems } from './exerciseMenu';
import HistoryIcon from 'lucide-react-native/icons/history';
import EllipsisIcon from 'lucide-react-native/icons/ellipsis';
import TimerIcon from 'lucide-react-native/icons/timer';
import PlusIcon from 'lucide-react-native/icons/plus';
import { useState, memo } from 'react';
import { Pressable, TextInput, View, Keyboard } from 'react-native';
import { workingSetNumbers, formatDuration } from '@/pages/workouts/metrics';
import type { WorkoutSlotData } from '@/pages/workouts/workouts.server';
import { t } from '../../i18n';
import { colors, FONT } from '../../theme';
import { Btn } from '../../ui/Btn';
import { Card } from '../../ui/Card';
import { longPressFeedback } from '../../ui/haptics';
import { Menu } from '../../ui/Menu';
import { Sheet } from '../../ui/Sheet';
import { Txt } from '../../ui/Txt';
import { EditName } from '../EditName';
import { ExerciseHistory } from '../exercises/ExerciseHistory';
import { MeasurePicker } from '../exercises/MeasurePicker';
import { settleSessionEdits } from './editQueue';
import type { Actions } from './session.query';
import { SetRow } from './SetRow';
import { Tip } from './Tip';

type Props = {
  slot: WorkoutSlotData;
  index: number;
  count: number;
  finished: boolean;
  actions: Actions;
  workoutId: string;
  reorder: () => void;
};

export const ExerciseCard = memo(function ExerciseCard({
  slot,
  index,
  count,
  finished,
  workoutId,
  actions,
  reorder,
}: Props) {
  const [menu, setMenu] = useState<'main' | 'history' | 'rest' | 'measure' | 'name' | null>(null);
  // Keep Android in charge of the cursor and whitespace while autosave returns trimmed notes.
  const [noteAtFocus, setNoteAtFocus] = useState<string | null>(null);
  const { id, name, exerciseId, measure, restSeconds, previousNote } = slot;
  const numbers = workingSetNumbers(slot.sets);
  const close = () => setMenu(null);
  const rename = t({ en: 'Rename exercise', pl: 'Zmień nazwę ćwiczenia' });
  const rest = t({ en: 'Rest timer', pl: 'Czas przerwy' });
  const tracking = t({ en: 'What to track', pl: 'Co mierzyć' });
  function open() {
    Keyboard.dismiss();
    setMenu('main');
  }
  return (
    <Card style={{ padding: 10, gap: 5 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Pressable
          onLongPress={() => {
            longPressFeedback();
            open();
          }}
          onPress={open}
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            paddingLeft: 8,
            minHeight: 44,
          }}
        >
          <Txt tone='muted'>{index + 1}</Txt>
          <Txt style={{ flex: 1 }} weight='600' tone='strong' size={17}>
            {name}
          </Txt>
        </Pressable>
        {restSeconds !== null ? (
          <Pressable
            onPress={() => setMenu('rest')}
            style={{ padding: 7, flexDirection: 'row', gap: 4, alignItems: 'center' }}
          >
            <TimerIcon size={15} color={colors.accent} />
            <Txt size={13}>{formatDuration(restSeconds)}</Txt>
          </Pressable>
        ) : null}
        <Btn
          icon={HistoryIcon}
          label={t({ en: 'History', pl: 'Historia' })}
          variant='ghost'
          onPress={() => setMenu('history')}
        />
        <Btn
          icon={EllipsisIcon}
          label={t({ en: 'Exercise actions', pl: 'Akcje ćwiczenia' })}
          variant='ghost'
          onPress={open}
        />
      </View>
      <TextInput
        multiline
        maxLength={2000}
        defaultValue={noteAtFocus ?? undefined}
        value={noteAtFocus === null ? slot.note : undefined}
        onFocus={() => setNoteAtFocus(slot.note)}
        onBlur={() => setNoteAtFocus(null)}
        placeholder={
          previousNote
            ? t({ en: `Last time: ${previousNote}`, pl: `Ostatnio: ${previousNote}` })
            : t({ en: 'Add a note…', pl: 'Dodaj notatkę…' })
        }
        placeholderTextColor={colors.mutedStrong}
        style={{
          fontFamily: FONT,
          color: colors.text,
          paddingHorizontal: 9,
          minHeight: 39,
          fontSize: 14,
        }}
        onChangeText={(value) => actions.note(id, value)}
      />
      {!index && !finished ? <Tip /> : null}
      {slot.sets.map((set, i) => (
        <SetRow
          key={set.id}
          slot={slot}
          set={set}
          number={numbers[i] ?? 0}
          actions={actions}
          finished={finished}
          workoutId={workoutId}
        />
      ))}
      <Btn
        icon={PlusIcon}
        variant='ghost'
        style={{ backgroundColor: colors.inset, borderRadius: 12 }}
        onPress={() => actions.addSet(id)}
      >
        {t({ en: 'Add set', pl: 'Dodaj serię' })}
      </Btn>
      {menu === 'main' || menu === 'rest' ? (
        <Menu
          open
          onClose={close}
          title={menu === 'rest' ? rest : name}
          items={exerciseItems({ menu, slot, index, count, actions, reorder, setMenu })}
        />
      ) : null}
      {menu === 'history' ? (
        <ExerciseHistory
          exerciseId={exerciseId}
          name={name}
          measure={measure}
          excludeWorkoutId={workoutId}
          close={close}
        />
      ) : null}
      {menu === 'measure' ? (
        <Sheet open onClose={close} title={tracking}>
          <MeasurePicker
            value={measure}
            onChange={(choice) => {
              actions.exercise(exerciseId, { measure: choice });
              close();
            }}
          />
        </Sheet>
      ) : null}
      {menu === 'name' ? (
        <EditName
          title={rename}
          name={name}
          onClose={close}
          save={(values) => {
            actions.exercise(exerciseId, { name: values.name });
            return settleSessionEdits(workoutId);
          }}
        />
      ) : null}
    </Card>
  );
});
