import ArchiveIcon from 'lucide-react-native/icons/archive';
import TrashIcon from 'lucide-react-native/icons/trash-2';
import { useMutation } from '@tanstack/react-query';
import { callApi } from '../../api/callApi';
import { t } from '../../i18n';
import { nav } from '../../navigation/navigation';
import { confirm } from '../../ui/confirm';
import { Menu } from '../../ui/Menu';
import { workoutsKey } from '../workouts.query';

type Props = {
  plan: { id: string; name: string; archived: boolean };
  close: () => void;
  detail?: boolean;
};

export function RoutineMenu({ plan: { id, name, archived }, close, detail }: Props) {
  const change = useMutation({
    meta: {
      error: t({ en: 'Could not change routine', pl: 'Nie udało się zmienić planu' }),
      invalidate: [workoutsKey],
    },
    mutationFn: (remove: boolean) =>
      remove
        ? callApi('deleteRoutine', { id })
        : callApi('updateRoutine', { id, archived: !archived }),
    onSuccess: (_, remove) => {
      if (remove && detail) nav.back();
    },
  });
  async function confirmRemoval() {
    if (
      await confirm({
        title: t({ en: `Delete routine “${name}”?`, pl: `Usunąć plan „${name}”?` }),
        message: t({ en: 'Past workouts stay.', pl: 'Dotychczasowe treningi pozostaną.' }),
        action: t({ en: 'Delete', pl: 'Usuń' }),
      })
    )
      change.mutate(true);
  }
  return (
    <Menu
      title={name}
      open
      onClose={close}
      items={[
        {
          icon: ArchiveIcon,
          label: archived
            ? t({ en: 'Restore routine', pl: 'Przywróć plan' })
            : t({ en: 'Archive routine', pl: 'Archiwizuj plan' }),
          onPress: () => change.mutate(false),
        },
        {
          icon: TrashIcon,
          label: t({ en: 'Delete routine', pl: 'Usuń plan' }),
          danger: true,
          onPress: () => void confirmRemoval(),
        },
      ]}
    />
  );
}
