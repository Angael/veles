import { useLiveQuery } from '@tanstack/react-db';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useThrottledValue } from '@tanstack/react-pacer';
import { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card/Card';
import { Link, useLocation, useNavigate } from '@tanstack/react-router';
import { Btn } from '@/components/ui/btn/Btn';
import { NotePreview } from './NotePreview';
import { TextInput } from '@/components/ui/text-input/TextInput';
import { filterAndRankBySearch, type RankedSearchFields } from '@/lib/search/filterAndRankBySearch';
import { CheckedNoteCard } from './CheckedNoteCard';
import { listItemsCollection } from './listItems.collection';
import type { NoteListItem, NoteSummary } from './notes.api';
import { NoteComposer } from './NoteComposer';
import { notesQueryOptions } from './notes.query';
import { TextNoteCard } from './TextNoteCard';
import css from './TodosPage.module.css';
import { useI18n } from '@/lib/i18n/I18nProvider';

declare module '@tanstack/react-router' {
  interface HistoryState {
    fromNotesList?: boolean;
  }
}

type SearchableNote = NoteSummary & { rows: NoteListItem[] };

const noteSearchFields = [
  (note) => note.title,
  (note) => note.content,
  (note) => note.rows.map((row) => row.name),
] satisfies RankedSearchFields<SearchableNote>;

export function TodosPage() {
  const { t } = useI18n();
  const { data: notes, refetch: refetchNotes } = useSuspenseQuery(notesQueryOptions());
  const [mine, setMine] = useState(false);
  const hash = useLocation({ select: (location) => location.hash });
  const navigate = useNavigate();
  const [searchInputValue, setSearchInputValue] = useState('');
  const [search] = useThrottledValue(searchInputValue, { wait: 200 });
  // Same collection the cards write to, so search sees renamed or added items immediately.
  const { data: items } = useLiveQuery({
    query: (q) =>
      q
        .from({ item: listItemsCollection })
        .orderBy(({ item }) => item.createdAt)
        .orderBy(({ item }) => item.id),
  });
  const searchableNotes = useMemo(() => {
    const rowsByNote = new Map<string, NoteListItem[]>();
    for (const item of items) {
      const rows = rowsByNote.get(item.noteId);
      if (rows) rows.push(item);
      else rowsByNote.set(item.noteId, [item]);
    }
    return notes.map((note) => ({ ...note, rows: rowsByNote.get(note.id) ?? [] }));
  }, [items, notes]);
  const scopedNotes = mine ? searchableNotes.filter((note) => note.isOwned) : searchableNotes;
  const visibleNotes = filterAndRankBySearch(scopedNotes, search, noteSearchFields);

  const selected = searchableNotes.find((note) => 'note-' + note.id === hash);
  const current = selected ?? visibleNotes[0];
  const query = search.trim().toLowerCase();

  return (
    <main className={css.page} data-open={Boolean(selected)}>
      <section className={css.library} aria-label={t({ en: 'Notes', pl: 'Notatki' })}>
        <TextInput
          aria-label={t({ en: 'Search notes', pl: 'Szukaj notatek' })}
          autoComplete='off'
          name='search'
          onValueChange={setSearchInputValue}
          placeholder={t({ en: 'Search notes', pl: 'Szukaj notatek' })}
          type='search'
          value={searchInputValue}
        />

        <div className={css.filters}>
          {[false, true].map((owned) => (
            <Btn
              key={String(owned)}
              variant='ghost'
              size='sm'
              aria-pressed={owned === mine}
              onClick={() => {
                setMine(owned);
                void refetchNotes();
              }}
            >
              {owned ? t({ en: 'Mine', pl: 'Moje' }) : t({ en: 'All notes', pl: 'Wszystkie' })}
            </Btn>
          ))}
          <span>{visibleNotes.length}</span>
        </div>
        <div className={css.results}>
          {visibleNotes.length === 0 ? (
            <Card as='section' className={css.emptyState} data-appear='1'>
              <h2>
                {notes.length === 0
                  ? t({ en: 'No notes yet', pl: 'Brak notatek' })
                  : t({ en: 'No matching notes', pl: 'Brak pasujących notatek' })}
              </h2>
              <p>
                {notes.length === 0
                  ? t({
                      en: 'Add your first text note or checklist.',
                      pl: 'Dodaj pierwszą notatkę lub listę kontrolną.',
                    })
                  : t({
                      en: 'Try another search or ownership filter.',
                      pl: 'Spróbuj innego wyszukiwania lub filtra.',
                    })}
              </p>
              {notes.length > 0 && (
                <Btn
                  variant='outlineMain'
                  onClick={() => {
                    setSearchInputValue('');
                    setMine(false);
                  }}
                >
                  {t({ en: 'Clear filters', pl: 'Wyczyść filtry' })}
                </Btn>
              )}
            </Card>
          ) : (
            visibleNotes.map((note) => (
              <Link
                key={note.id}
                to='/todos'
                hash={'note-' + note.id}
                replace={Boolean(selected)}
                activeOptions={{ includeHash: true }}
                state={(prev) => ({ fromNotesList: !selected || prev.fromNotesList })}
                hashScrollIntoView={false}
                className={css.preview}
                data-selected={current === note}
                onKeyDown={(event) => {
                  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
                  event.preventDefault();
                  const next =
                    event.key === 'ArrowDown'
                      ? event.currentTarget.nextElementSibling
                      : event.currentTarget.previousElementSibling;
                  if (next instanceof HTMLElement) next.focus();
                }}
              >
                <NotePreview note={note} query={query} />
              </Link>
            ))
          )}
        </div>
      </section>
      {current && (
        <div className={css.editor} key={current.id}>
          {current.type === 'shopping_list' ? (
            <CheckedNoteCard note={current} items={current.rows} query={query} />
          ) : (
            <TextNoteCard note={current} />
          )}
        </div>
      )}
      <NoteComposer
        onCreated={(id) => {
          setSearchInputValue('');
          setMine(false);
          void navigate({
            to: '/todos',
            hash: 'note-' + id,
            replace: true,
            hashScrollIntoView: false,
          });
        }}
      />
    </main>
  );
}
