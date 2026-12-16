import { ChevronRightIcon } from 'lucide-react';
import { useRef, useState } from 'react';
import { v7 as uuidv7 } from 'uuid';
import { Btn } from '@/components/ui/btn/Btn';
import { Card } from '@/components/ui/card/Card';
import { SeamlessSingleLineTextarea } from '@/components/ui/seamless-single-line-textarea/SeamlessSingleLineTextarea';
import { CheckedNoteItem } from './CheckedNoteItem';
import { focusField } from './ChecklistItemInput';
import { checklistRef } from './checklistRef';
import { useListItemsCollection } from './listItems.collection';
import { NewChecklistItem } from './NewChecklistItem';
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
  const addRef = useRef<HTMLTextAreaElement>(null);
  const [fold, setFold] = useState<{ query: string; open: boolean }>();

  const listItems = useListItemsCollection();
  const updateNote = useUpdateNoteMutation();
  const active = items.filter((item) => !item.checked);
  const done = items.filter((item) => item.checked);
  const matches = (item: NoteListItem) => Boolean(query && item.name.toLowerCase().includes(query));
  const expanded = fold?.query === query ? fold.open : done.some(matches);
  const renderGroup = (group: NoteListItem[]) =>
    group.map((item, index) => (
      <CheckedNoteItem
        key={item.id}
        id={item.id}
        name={item.name}
        checked={item.checked}
        match={matches(item)}
        previous={group[index - 1]?.id}
        next={group[index + 1]?.id}
        addRef={addRef}
      />
    ));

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
            onEnter={() => focusField(addRef.current, 'end')}
            required
          />
        </h2>
        <NoteActions note={note} />
      </div>
      <ul className={css.items} ref={checklistRef}>
        <li className={css.status}>
          {items.length > 0 ? (
            <>
              <span aria-live='polite'>
                {active.length
                  ? t({ en: `${active.length} left`, pl: `Pozostało: ${active.length}` })
                  : t({ en: 'All done', pl: 'Gotowe' })}
              </span>
              <div
                className={css.track}
                role='progressbar'
                aria-label={t({ en: 'Completed', pl: 'Ukończone' })}
                aria-valuemax={items.length}
                aria-valuenow={done.length}
              >
                <div style={{ transform: `scaleX(${done.length / items.length})` }} />
              </div>
              <span>
                {done.length} / {items.length}
              </span>
            </>
          ) : (
            t({ en: 'No items yet.', pl: 'Brak pozycji.' })
          )}
        </li>
        {renderGroup(active)}
        <NewChecklistItem
          inputRef={addRef}
          onPrevious={() =>
            focusField(
              document.querySelector<HTMLTextAreaElement>(`[data-item-id="${active.at(-1)?.id}"]`),
              'end',
            )
          }
          onAdd={(name) => {
            const insert = listItems.insert({
              checked: false,
              createdAt: new Date().toISOString(),
              id: uuidv7(),
              name,
              noteId: note.id,
            });
            // A failed optimistic insert rolls back. Recover the text unless typing has resumed.
            void insert.when('settled').catch(() => {
              const field = addRef.current;
              if (field && !field.value) field.value = name;
            });
          }}
        />
        {done.length > 0 && (
          <li>
            <Btn
              className={css.fold}
              variant='ghost'
              aria-expanded={expanded}
              icon={<ChevronRightIcon />}
              onClick={() => setFold({ query, open: !expanded })}
            >
              {t({ en: 'Completed', pl: 'Ukończone' })} ({done.length})
            </Btn>
          </li>
        )}
        {expanded && renderGroup(done)}
      </ul>
    </Card>
  );
}
