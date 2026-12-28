import type { NoteSummary } from '@/pages/todos/notes.api';
import FileTextIcon from 'lucide-react-native/icons/file-text';
import ListChecksIcon from 'lucide-react-native/icons/list-checks';
import LockIcon from 'lucide-react-native/icons/lock';
import Share2Icon from 'lucide-react-native/icons/share-2';
import Trash2Icon from 'lucide-react-native/icons/trash-2';
import UsersIcon from 'lucide-react-native/icons/users';
import { useState } from 'react';
import { t } from '../i18n';
import { nav } from '../navigation/navigation';
import { Btn } from '../ui/Btn';
import { confirm } from '../ui/confirm';
import { Menu } from '../ui/Menu';
import { useDeleteNote, useToggleNoteTypeMutation, useUpdateNote } from './notes.query';
import { flushFields } from './useAutosave';

type NoteTypeButtonProps = {
  loading?: boolean;
  onPress: () => void;
  type: NoteSummary['type'];
};

export function NoteTypeButton({ loading, onPress, type }: NoteTypeButtonProps) {
  return (
    <Btn
      icon={type === 'shopping_list' ? FileTextIcon : ListChecksIcon}
      label={
        type === 'shopping_list'
          ? t({ en: 'Convert to text note', pl: 'Zamień na notatkę tekstową' })
          : t({ en: 'Convert to checklist', pl: 'Zamień na listę kontrolną' })
      }
      loading={loading}
      onPress={onPress}
      variant='ghost'
    />
  );
}

/** Buttons of an open note. Only its owner can share or delete it. */
export function NoteActions({ note }: { note: NoteSummary }) {
  const [sharing, setSharing] = useState(false);
  const toggleType = useToggleNoteTypeMutation();
  const updateNote = useUpdateNote();
  const deleteNote = useDeleteNote();

  const setShared = (shared: boolean) => {
    if (shared !== note.shared) void updateNote(note.id, { shared }).catch(() => undefined);
  };

  async function confirmDelete() {
    const ok = await confirm({
      action: t({ en: 'Delete', pl: 'Usuń' }),
      message: t({ en: 'This cannot be undone.', pl: 'Tego nie można cofnąć.' }),
      title: t({ en: `Delete “${note.title}”?`, pl: `Usunąć „${note.title}”?` }),
    });
    if (!ok) return;
    nav.back();
    deleteNote(note.id);
  }

  return (
    <>
      <NoteTypeButton
        loading={toggleType.isPending}
        onPress={() => {
          flushFields();
          toggleType.mutate(note.id);
        }}
        type={note.type}
      />
      {note.isOwned ? (
        <>
          <Btn
            icon={Share2Icon}
            label={
              note.shared
                ? t({
                    en: 'Sharing options, currently shared with friends',
                    pl: 'Opcje udostępniania, obecnie udostępniona znajomym',
                  })
                : t({
                    en: 'Sharing options, currently private',
                    pl: 'Opcje udostępniania, obecnie prywatna',
                  })
            }
            onPress={() => setSharing(true)}
            variant={note.shared ? 'ghostSuccess' : 'ghost'}
          />
          <Btn
            icon={Trash2Icon}
            label={t({ en: 'Delete note', pl: 'Usuń notatkę' })}
            onPress={() => void confirmDelete()}
            variant='ghostDanger'
          />
        </>
      ) : null}
      <Menu
        items={[
          {
            description: t({
              en: 'Let your friends view and edit this note',
              pl: 'Pozwól znajomym oglądać i edytować tę notatkę',
            }),
            icon: UsersIcon,
            label: t({ en: 'Share with friends', pl: 'Udostępnij znajomym' }),
            onPress: () => setShared(true),
            selected: note.shared,
          },
          {
            description: t({
              en: 'Only you can access this note',
              pl: 'Tylko Ty masz dostęp do tej notatki',
            }),
            icon: LockIcon,
            label: t({ en: 'Keep note private', pl: 'Zostaw jako prywatną' }),
            onPress: () => setShared(false),
            selected: !note.shared,
          },
        ]}
        onClose={() => setSharing(false)}
        open={sharing}
        title={t({ en: 'Share note', pl: 'Udostępnij notatkę' })}
      />
    </>
  );
}
