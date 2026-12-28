import CopyIcon from 'lucide-react-native/icons/copy';
import HistoryIcon from 'lucide-react-native/icons/history';
import PencilIcon from 'lucide-react-native/icons/pencil';
import TrashIcon from 'lucide-react-native/icons/trash-2';
import LayersIcon from 'lucide-react-native/icons/layers';
import { SET_TYPE_LABELS, SET_TYPE_NOTES, SET_TYPES } from '@/pages/workouts/metrics';
import type { WorkoutSetData } from '@/pages/workouts/workouts.server';
import { t } from '../../i18n';
import type { MenuItem } from '../../ui/Menu';
import type { Actions } from './session.query';

export function setItems(
  menu: string,
  set: WorkoutSetData,
  actions: Actions,
  setMenu: (page: 'edit' | 'types') => void,
): MenuItem[] {
  if (menu === 'types')
    return SET_TYPES.map((type) => ({
      label: t(SET_TYPE_LABELS[type]),
      description: t(SET_TYPE_NOTES[type]),
      selected: type === set.type,
      onPress: () => actions.updateSet(set.id, { type }),
    }));
  const list: MenuItem[] = [
    {
      icon: PencilIcon,
      label: t({ en: 'Edit set', pl: 'Edytuj serię' }),
      onPress: () => setMenu('edit'),
    },
    {
      icon: LayersIcon,
      label: t(SET_TYPE_LABELS[set.type]),
      description: t({ en: 'Change set type', pl: 'Zmień typ serii' }),
      onPress: () => setMenu('types'),
    },
    {
      icon: CopyIcon,
      label: t({ en: 'Duplicate set', pl: 'Powiel serię' }),
      onPress: () => actions.duplicate(set.id),
    },
  ];
  const previous = set.previous;
  if (previous)
    list.push({
      icon: HistoryIcon,
      label: t({ en: 'Same as last time', pl: 'Tak jak ostatnio' }),
      onPress: () => actions.updateSet(set.id, previous),
    });
  list.push({
    icon: TrashIcon,
    danger: true,
    label: t({ en: 'Delete set', pl: 'Usuń serię' }),
    onPress: () => actions.deleteSet(set.id),
  });
  return list;
}
