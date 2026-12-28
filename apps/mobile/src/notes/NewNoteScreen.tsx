import type { NoteSummary } from '@/pages/todos/notes.api';
import { useRef, useState } from 'react';
import type { TextInputInstance } from 'react-native';
import { t } from '../i18n';
import { nav } from '../navigation/navigation';
import { newId } from '../newId';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { Screen } from '../ui/Screen';
import { useDiscardGuard } from '../ui/useDiscardGuard';
import { Checklist, type ChecklistHandle } from './Checklist';
import { type ChecklistRow, toItemNames } from './checklistRows';
import { NoteTypeButton } from './NoteActions';
import { NoteContentField, NoteTitleField } from './NoteFields';
import { useCreateNoteMutation } from './notes.query';
import { flushFields } from './useAutosave';

const toRows = (text: string) =>
  toItemNames(text).map((name): ChecklistRow => ({ checked: false, id: newId(), name }));

/** A note that is not on the server yet; it is sent in one piece, with all its rows. */
export function NewNoteScreen() {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<NoteSummary['type']>('note');
  const [content, setContent] = useState('');
  const [rows, setRows] = useState<ChecklistRow[]>([]);
  // Always the newest rows: a field that is still open adds its text right before saving.
  const latestRows = useRef(rows);
  const contentField = useRef<TextInputInstance>(null);
  const checklist = useRef<ChecklistHandle>(null);
  const create = useCreateNoteMutation();
  const { markDirty, markSaved } = useDiscardGuard();
  const isChecklist = type === 'shopping_list';

  function changeRows(change: (current: ChecklistRow[]) => ChecklistRow[]) {
    markDirty();
    latestRows.current = change(latestRows.current);
    setRows(latestRows.current);
  }

  function toggleType() {
    if (isChecklist) {
      flushFields();
      setContent(latestRows.current.map(({ name }) => name).join('\n'));
      setType('note');
    } else {
      latestRows.current = toRows(content);
      setRows(latestRows.current);
      setType('shopping_list');
    }
  }

  function save() {
    if (!title.trim() || create.isPending) return;
    flushFields();
    const names = latestRows.current.map(({ name }) => name).filter(Boolean);
    create.mutate(
      isChecklist
        ? { content: '', items: names, title: title.trim(), type }
        : { content, title: title.trim(), type },
      {
        onSuccess: ({ id }) => {
          markSaved();
          nav.replace('Note', { id });
        },
      },
    );
  }

  return (
    <Screen
      actions={<NoteTypeButton onPress={toggleType} type={type} />}
      title={t({ en: 'New note', pl: 'Nowa notatka' })}
    >
      <Card>
        <NoteTitleField
          autoFocus
          onChangeText={(text) => {
            markDirty();
            setTitle(text);
          }}
          onEnter={() => {
            contentField.current?.focus();
            checklist.current?.focusNewItem();
          }}
          value={title}
        />
        {isChecklist ? (
          <Checklist
            onAdd={(name) =>
              changeRows((current) => [...current, { checked: false, id: newId(), name }])
            }
            onRemove={(id) => changeRows((current) => current.filter((row) => row.id !== id))}
            onRename={(id, name) => {
              changeRows((current) =>
                current.map((row) => (row.id === id ? { ...row, name } : row)),
              );
              return Promise.resolve();
            }}
            ref={checklist}
            rows={rows}
          />
        ) : (
          <NoteContentField
            onChangeText={(text) => {
              markDirty();
              setContent(text);
            }}
            ref={contentField}
            value={content}
          />
        )}
      </Card>
      <Btn disabled={!title.trim()} loading={create.isPending} onPress={save} size='lg'>
        {t({ en: 'Create note', pl: 'Utwórz notatkę' })}
      </Btn>
    </Screen>
  );
}
