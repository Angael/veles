import PencilIcon from 'lucide-react-native/icons/pencil';
import ArrowUpIcon from 'lucide-react-native/icons/arrow-up';
import ArrowDownIcon from 'lucide-react-native/icons/arrow-down';
import GripIcon from 'lucide-react-native/icons/grip-vertical';
import RulerIcon from 'lucide-react-native/icons/ruler';
import TrashIcon from 'lucide-react-native/icons/trash-2';
import TimerIcon from 'lucide-react-native/icons/timer';
import { MEASURE_LABELS, formatDuration } from '@/pages/workouts/metrics';
import type { WorkoutSlotData } from '@/pages/workouts/workouts.server';
import { t } from '../../i18n';
import type { MenuItem } from '../../ui/Menu';
import type { Actions } from './session.query';
import { restOptions } from '../exercises/MeasurePicker';
type Props = {
  menu: string;
  slot: WorkoutSlotData;
  index: number;
  count: number;
  actions: Actions;
  reorder: () => void;
  setMenu: (page: 'rest' | 'name' | 'measure') => void;
};

export function exerciseItems({
  menu,
  slot,
  index,
  count,
  actions,
  reorder,
  setMenu,
}: Props): MenuItem[] {
  const { id, exerciseId, measure, restSeconds } = slot;
  const rename = t({ en: 'Rename exercise', pl: 'Zmień nazwę ćwiczenia' });
  const rest = t({ en: 'Rest timer', pl: 'Czas przerwy' });
  const tracking = t({ en: 'What to track', pl: 'Co mierzyć' });

  if (menu === 'rest')
    return restOptions(restSeconds).map(({ label, value }) => ({
      label,
      selected: value === String(restSeconds),
      onPress: () =>
        actions.exercise(exerciseId, { restSeconds: value === 'null' ? null : Number(value) }),
    }));
  const list: MenuItem[] = [
    { icon: PencilIcon, label: rename, onPress: () => setMenu('name') },
    {
      icon: RulerIcon,
      label: tracking,
      description: t(MEASURE_LABELS[measure]),
      onPress: () => setMenu('measure'),
    },
    {
      icon: TimerIcon,
      label: rest,
      description:
        restSeconds === null ? t({ en: 'Off', pl: 'Wyłączony' }) : formatDuration(restSeconds),
      onPress: () => setMenu('rest'),
    },
  ];
  if (count > 1)
    list.push({
      icon: GripIcon,
      label: t({ en: 'Reorder exercises', pl: 'Zmień kolejność ćwiczeń' }),
      onPress: reorder,
    });
  if (index > 0)
    list.push({
      icon: ArrowUpIcon,
      label: t({ en: 'Move up', pl: 'Przesuń w górę' }),
      onPress: () => actions.move(id, -1),
    });
  if (index < count - 1)
    list.push({
      icon: ArrowDownIcon,
      label: t({ en: 'Move down', pl: 'Przesuń w dół' }),
      onPress: () => actions.move(id, 1),
    });
  list.push({
    icon: TrashIcon,
    danger: true,
    label: t({ en: 'Remove exercise', pl: 'Usuń ćwiczenie' }),
    onPress: () => actions.remove(id),
  });
  return list;
}
