import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import TrashIcon from 'lucide-react-native/icons/trash-2';
import BookmarkIcon from 'lucide-react-native/icons/bookmark-plus';
import PencilIcon from 'lucide-react-native/icons/pencil';
import CalendarIcon from 'lucide-react-native/icons/calendar';
import RotateIcon from 'lucide-react-native/icons/rotate-ccw';
import type { WorkoutSessionData, WorkoutSummary } from '@/pages/workouts/workouts.server';
import { callApi } from '../api/callApi';
import { t } from '../i18n';
import { nav } from '../navigation/navigation';
import { Btn } from '../ui/Btn';
import { confirm } from '../ui/confirm';
import { DateField } from '../ui/DateField';
import { Menu, type MenuItem } from '../ui/Menu';
import { Sheet } from '../ui/Sheet';
import { showToast } from '../ui/toast';
import { EditName } from './EditName';
import { settleSessionEdits } from './session/editQueue';
import { stopRest, workoutsKey } from './workouts.query';

type Props = { workout: WorkoutSessionData | WorkoutSummary; open: boolean; close: () => void };

export function WorkoutMenu({ workout, open, close }: Props) {
  const { id, name, endedAt } = workout;
  const detail = 'slots' in workout;
  const [form, setForm] = useState<'rename' | 'routine' | 'move' | null>(null);
  const [date, setDate] = useState(workout.date);
  const change = useMutation({
    meta: {
      error: t({ en: 'Could not change workout', pl: 'Nie udało się zmienić treningu' }),
      invalidate: [workoutsKey],
    },
    mutationFn: async (action: 'move' | 'reopen' | 'delete') => {
      await settleSessionEdits(id);
      if (action === 'delete') return callApi('deleteWorkout', { id });
      return callApi('updateWorkout', action === 'move' ? { id, date } : { id, finished: false });
    },
    onSuccess: (_, action) => {
      setForm(null);
      if (action === 'delete') {
        stopRest(id);
        if (detail) nav.back();
      }
    },
  });
  async function remove() {
    if (
      await confirm({
        title: t({
          en: `Delete “${name}” and its sets?`,
          pl: `Usunąć trening „${name}” i jego serie?`,
        }),
        action: t({ en: 'Delete', pl: 'Usuń' }),
      })
    )
      change.mutate('delete');
  }
  const rename = t({ en: 'Rename workout', pl: 'Zmień nazwę treningu' });
  const move = t({ en: 'Move to another day', pl: 'Przenieś na inny dzień' });
  const routine = t({ en: 'Save as routine', pl: 'Zapisz jako plan' });
  const items: MenuItem[] = [];
  if (detail) {
    if (endedAt)
      items.push({
        icon: RotateIcon,
        label: t({ en: 'Reopen', pl: 'Otwórz ponownie' }),
        onPress: () => change.mutate('reopen'),
      });
    items.push(
      { icon: PencilIcon, label: rename, onPress: () => setForm('rename') },
      {
        icon: CalendarIcon,
        label: move,
        description: workout.date,
        onPress: () => {
          setDate(workout.date);
          setForm('move');
        },
      },
    );
  }
  if (detail ? !workout.routine && workout.slots.length : workout.exerciseCount)
    items.push({ icon: BookmarkIcon, label: routine, onPress: () => setForm('routine') });
  items.push({
    icon: TrashIcon,
    danger: true,
    label: t({ en: 'Delete workout', pl: 'Usuń trening' }),
    onPress: () => void remove(),
  });
  return (
    <>
      <Menu open={open} onClose={close} title={name} items={items} />
      {form === 'move' ? (
        <Sheet open onClose={() => setForm(null)} title={move}>
          <DateField value={date} onChange={setDate} />
          <Btn
            loading={change.isPending}
            onPress={() => (date === workout.date ? setForm(null) : change.mutate('move'))}
          >
            {t({ en: 'Move', pl: 'Przenieś' })}
          </Btn>
        </Sheet>
      ) : null}
      {form === 'rename' || form === 'routine' ? (
        <EditName
          name={name}
          title={form === 'rename' ? rename : routine}
          description={form === 'routine' ? '' : undefined}
          onClose={() => setForm(null)}
          save={async (values) => {
            await settleSessionEdits(id);
            if (form === 'rename') {
              if (values.name !== name) await callApi('updateWorkout', { id, name: values.name });
            } else {
              await callApi('saveRoutineFromWorkout', { workoutId: id, ...values });
              showToast(t({ en: 'Saved as a routine', pl: 'Zapisano jako plan' }));
            }
          }}
        />
      ) : null}
    </>
  );
}
