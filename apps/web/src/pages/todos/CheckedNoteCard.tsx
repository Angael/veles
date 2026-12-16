import { ChevronDownIcon, ChevronRightIcon, PlusIcon, Undo2Icon, XIcon } from 'lucide-react';
import { useRef, useState } from 'react';
import { v7 as uuidv7 } from 'uuid';
import { Btn } from '@/components/ui/btn/Btn';
import { Card } from '@/components/ui/card/Card';
import { SeamlessSingleLineTextarea } from '@/components/ui/seamless-single-line-textarea/SeamlessSingleLineTextarea';
import { CheckedNoteItem } from './CheckedNoteItem';
import { focusField } from './ChecklistItemInput';
import { checklistRef } from './checklistRef';
import { useListItemsCollection } from './listItems.collection';
import { NoteActions } from './NoteActions';
import type { NoteSummary, NoteListItem } from './notes.api';
import { useUpdateNoteMutation } from './notes.query';
import css from './TodosPage.module.css';
import { useI18n } from '@/lib/i18n/I18nProvider';

export function CheckedNoteCard({
  note,
  items,
  query,
}: {
  note: NoteSummary;
  items: NoteListItem[];
  query: string;
}) {
  const { t } = useI18n();
  const [newItemId, setNewItemId] = useState<string | null>(null);
  const [fold, setFold] = useState<{ query: string; open: boolean }>();
  const [last, setLast] = useState<{ item: NoteListItem; saved: Promise<boolean> }>();
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const listItems = useListItemsCollection();
  const updateNote = useUpdateNoteMutation();
  const active = items.filter((item) => !item.checked);
  const done = items.filter((item) => item.checked);
  const matches = (item: NoteListItem) => Boolean(query && item.name.toLowerCase().includes(query));
  const expanded = fold?.query === query ? fold.open : done.some(matches);
  const undo =
    last && items.find((item) => item.id === last.item.id && item.checked !== last.item.checked);
  const itemField = (id: string | undefined) =>
    id ? document.querySelector<HTMLTextAreaElement>(`[data-item-id="${id}"]`) : null;

  /**
   * Appends an empty item and focuses it at once. The client picks the id, so the row
   * exists before the server answers; no pending state and no waiting for the created id.
   */
  const addItem = () => {
    const id = uuidv7();
    listItems.insert({
      checked: false,
      createdAt: new Date().toISOString(),
      id,
      name: '',
      noteId: note.id,
    });
    setNewItemId(id);
  };

  // Keep keyboard editing inside one group, so Backspace cannot merge a completed row into an open one.
  function renderGroup(group: NoteListItem[]) {
    /** Enter goes to the next item; on the last item it adds a new one, as items sort by creation. */
    const goToNextItem = (index: number) => {
      const next = group[index + 1];
      if (next) focusField(itemField(next.id), 'end');
      else addItem();
    };

    /**
     * Deletes an item. When its field has focus, focus first moves to a neighbor (or the title), so
     * focus never drops to the page and the mobile keyboard stays open.
     */
    const removeItem = (index: number, direction: 'previous' | 'next' = 'previous') => {
      const item = group[index];
      if (!item) return;
      const field = itemField(item.id);
      // Moving focus away blurs the field; the flag stops its blur save from racing the delete.
      field?.setAttribute('data-removed', '');
      if (field === document.activeElement) {
        const previous = group[index - 1];
        const next = group[index + 1];
        if (direction === 'previous' && previous) focusField(itemField(previous.id), 'end');
        else if (next) focusField(itemField(next.id), 0);
        else if (previous) focusField(itemField(previous.id), 'end');
        else focusField(titleRef.current, 'end');
      }
      listItems.delete(item.id);
    };

    /** Backspace at the start of an item joins its text onto the previous item, like a text editor. */
    const mergeIntoPrevious = (index: number, text: string) => {
      const item = group[index];
      const previous = group[index - 1];
      const field = itemField(previous?.id);
      if (!item || !previous || !field || field.value.length + text.length > 240) return;
      itemField(item.id)?.setAttribute('data-removed', '');
      const caret = field.value.length;
      const name = field.value + text;
      field.value = name;
      focusField(field, caret);
      listItems.update(previous.id, (draft) => {
        draft.name = name.trim();
      });
      listItems.delete(item.id);
    };

    return (
      <ul className={css.items} ref={checklistRef}>
        {group.map((item, index) => (
          <CheckedNoteItem
            autoFocus={item.id === newItemId && !item.checked}
            match={matches(item)}
            onToggle={(keyboard) => {
              setNewItemId(null);

              if (keyboard) {
                const sibling = group[index + 1] ?? group[index - 1];
                const next = itemField(sibling?.id)?.closest('li')?.querySelector('input');
                (next ?? document.getElementById('add-' + note.id))?.focus();
              }
              const change = listItems.update(item.id, (draft) => {
                draft.checked = !item.checked;
              });
              // An immediate undo must reach the server after the original write.
              setLast({
                item,
                saved: change.when('settled').then(
                  () => true,
                  () => false,
                ),
              });
            }}
            item={item}
            key={item.id}
            onEnter={() => goToNextItem(index)}
            onMergeIntoPrevious={index > 0 ? (text) => mergeIntoPrevious(index, text) : undefined}
            onRemove={(direction) => removeItem(index, direction)}
          />
        ))}
      </ul>
    );
  }
  return (
    <Card as='article' className={css.listCard} id={`note-${note.id}`}>
      <div className={css.cardHeader}>
        <h2>
          <SeamlessSingleLineTextarea
            aria-label={t({ en: 'Checklist title', pl: 'Tytuł listy' })}
            className={css.titleInput}
            defaultValue={note.title}
            enterKeyHint='next'
            maxLength={160}
            onBlur={(event) => {
              const title = event.currentTarget.value.trim();
              if (!title) event.currentTarget.value = note.title;
              else if (title !== note.title) updateNote.mutate({ id: note.id, title });
            }}
            onEnter={addItem}
            ref={titleRef}
            required
          />
        </h2>
        <NoteActions note={note} />
      </div>
      {items.length === 0 ? (
        <p className={css.emptyList}>{t({ en: 'No items yet.', pl: 'Brak pozycji.' })}</p>
      ) : null}

      {items.length > 0 && (
        <div className={css.status}>
          <span aria-live='polite'>
            {active.length
              ? t({ en: `${active.length} left`, pl: `Pozostało: ${active.length}` })
              : t({ en: 'All done', pl: 'Gotowe' })}
          </span>
          <progress
            aria-label={t({ en: 'Completed', pl: 'Ukończone' })}
            max={items.length}
            value={done.length}
          />
          <span>
            {done.length} / {items.length}
          </span>
        </div>
      )}
      {renderGroup(active)}
      <Btn
        aria-label={t({ en: 'Add item', pl: 'Dodaj pozycję' })}
        className={css.addItem}
        id={'add-' + note.id}
        icon={<PlusIcon aria-hidden='true' />}
        onClick={addItem}
        // Keeps focus in the edited item, so the mobile keyboard does not close and reopen.
        onMouseDown={(event) => event.preventDefault()}
        size='sm'
        type='button'
        variant='outlineMain'
      >
        {t({ en: 'Add item', pl: 'Dodaj pozycję' })}
      </Btn>
      {done.length > 0 && (
        <Btn
          className={css.addItem}
          variant='ghost'
          aria-expanded={expanded}
          icon={expanded ? <ChevronDownIcon /> : <ChevronRightIcon />}
          onClick={() => setFold({ query, open: !expanded })}
        >
          {t({ en: 'Completed', pl: 'Ukończone' })} ({done.length})
        </Btn>
      )}
      {expanded && done.length > 0 && renderGroup(done)}
      {last && undo && (
        <div className={css.undo}>
          <span>{undo.name}</span>
          <Btn
            variant='ghost'
            icon={<Undo2Icon />}
            onClick={() => {
              setLast(undefined);
              void last.saved.then((saved) => {
                if (!saved || listItems.get(undo.id)?.checked !== undo.checked) return;
                listItems.update(undo.id, (draft) => {
                  draft.checked = !undo.checked;
                });
              });
            }}
          >
            {t({ en: 'Undo', pl: 'Cofnij' })}
          </Btn>
          <Btn
            variant='ghost'
            iconOnly
            icon={<XIcon />}
            aria-label={t({ en: 'Dismiss', pl: 'Zamknij' })}
            onClick={() => setLast(undefined)}
          />
        </div>
      )}
    </Card>
  );
}
