import { useRef } from 'react';
import type { TextInputInstance } from 'react-native';
import { t } from '../i18n';
import { nav, type ScreenProps } from '../navigation/navigation';
import { Card } from '../ui/Card';
import { Screen } from '../ui/Screen';
import { EmptyState, LoadState } from '../ui/States';
import { Txt } from '../ui/Txt';
import { useRefresh } from '../ui/useRefresh';
import { Checklist, type ChecklistHandle } from './Checklist';
import { useListItemChanges } from './listItems.query';
import { NoteActions } from './NoteActions';
import { NoteContentField, NoteTitleField } from './NoteFields';
import { type Note, useNotes, useUpdateNote } from './notes.query';
import { flushFields, useAutosave } from './useAutosave';

const SAVE_DELAY_MS = 1000;

/** One open note. Everything saves by itself; friends see the changes of a shared note. */
export function NoteScreen({ route }: ScreenProps<'Note'>) {
  const { id, query = '' } = route.params;
  const { error, notes, refetch } = useNotes();
  const refresh = useRefresh(() => {
    flushFields();
    return refetch();
  });
  const note = notes?.find((candidate) => candidate.id === id);

  return (
    <Screen
      {...refresh}
      actions={note ? <NoteActions note={note} /> : null}
      title={
        note?.type === 'shopping_list'
          ? t({ en: 'Checklist', pl: 'Lista' })
          : t({ en: 'Note', pl: 'Notatka' })
      }
    >
      {note ? <NoteEditor key={`${note.id}-${note.type}`} note={note} query={query} /> : null}
      {notes && !note ? (
        <EmptyState
          action={{
            label: t({ en: 'All notes', pl: 'Wszystkie notatki' }),
            onPress: () => nav.back(),
          }}
          text={t({
            en: 'It was deleted or is no longer shared with you.',
            pl: 'Została usunięta albo nie jest już Tobie udostępniona.',
          })}
          title={t({ en: 'Note not found', pl: 'Nie znaleziono notatki' })}
        />
      ) : null}
      {notes ? null : <LoadState error={error} onRetry={refetch} />}
    </Screen>
  );
}

function NoteEditor({ note, query }: { note: Note; query: string }) {
  const checklist = useRef<ChecklistHandle>(null);
  const content = useRef<TextInputInstance>(null);
  const updateNote = useUpdateNote();
  const title = useAutosave({
    normalize: (text) => text.trim(),
    required: true,
    save: (text) => updateNote(note.id, { title: text }),
    storageKey: `title:${note.id}`,
    value: note.title,
  });

  return (
    <Card>
      {note.isOwned ? null : (
        <Txt size={13} tone='success'>
          {t({ en: `Shared by ${note.ownerName}`, pl: `Udostępnia: ${note.ownerName}` })}
        </Txt>
      )}
      <NoteTitleField
        onBlur={title.onBlur}
        onChangeText={title.onChangeText}
        onEnter={() => {
          content.current?.focus();
          checklist.current?.focusNewItem();
        }}
        value={title.text}
      />
      {note.type === 'shopping_list' ? (
        <SavedChecklist note={note} query={query} ref={checklist} />
      ) : (
        <SavedContent note={note} ref={content} />
      )}
    </Card>
  );
}

function SavedContent({ note, ref }: { note: Note; ref: React.Ref<TextInputInstance> }) {
  const updateNote = useUpdateNote();
  const field = useAutosave({
    delayMs: SAVE_DELAY_MS,
    save: (text) => updateNote(note.id, { content: text }),
    storageKey: `content:${note.id}`,
    value: note.content,
  });

  return (
    <NoteContentField
      onBlur={field.onBlur}
      onChangeText={field.onChangeText}
      ref={ref}
      value={field.text}
    />
  );
}

type SavedChecklistProps = { note: Note; query: string; ref: React.Ref<ChecklistHandle> };

function SavedChecklist({ note, query, ref }: SavedChecklistProps) {
  const changes = useListItemChanges();
  // A failed change shows its own message and is taken back.
  const run = (change: Promise<unknown>) => void change.catch(() => undefined);

  return (
    <Checklist
      onAdd={(name) => run(changes.add(note.id, name))}
      onCheck={(id, checked) => run(changes.check(id, checked))}
      onRemove={(id) => run(changes.remove(id))}
      onRename={changes.rename}
      query={query}
      ref={ref}
      rows={note.rows}
    />
  );
}
