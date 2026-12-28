import { filterAndRankBySearch, type RankedSearchFields } from '@/lib/search/filterAndRankBySearch';
import PlusIcon from 'lucide-react-native/icons/plus';
import SearchIcon from 'lucide-react-native/icons/search';
import XIcon from 'lucide-react-native/icons/x';
import { useDeferredValue, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { t } from '../i18n';
import { nav } from '../navigation/navigation';
import { colors, space } from '../theme';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { Chip } from '../ui/Chip';
import { Fab } from '../ui/Fab';
import { Screen } from '../ui/Screen';
import { EmptyState, LoadState } from '../ui/States';
import { TextField } from '../ui/TextField';
import { Txt } from '../ui/Txt';
import { useRefresh } from '../ui/useRefresh';
import { NotePreview } from './NotePreview';
import { type Note, useNotes } from './notes.query';

const searchFields = [
  (note) => note.title,
  (note) => note.content,
  (note) => note.rows.map((row) => row.name),
] satisfies RankedSearchFields<Note>;

/** All own and shared notes, with a search in titles, texts, and checklist rows. */
export function NotesScreen() {
  const { error, notes, refetch } = useNotes();
  const refresh = useRefresh(refetch);
  const [search, setSearch] = useState('');
  const [mine, setMine] = useState(false);
  const deferredSearch = useDeferredValue(search);
  const query = deferredSearch.trim().toLowerCase();
  const scoped = mine ? notes?.filter((note) => note.isOwned) : notes;
  const visible = filterAndRankBySearch(scoped ?? [], deferredSearch, searchFields);

  return (
    <Screen
      {...refresh}
      floating={
        <Fab icon={PlusIcon} onPress={() => nav.open('NewNote')}>
          {t({ en: 'Add note', pl: 'Dodaj notatkę' })}
        </Fab>
      }
      kind='section'
      title={t({ en: 'Notes', pl: 'Notatki' })}
    >
      {notes ? (
        <Card style={styles.card}>
          <TextField
            accessibilityLabel={t({ en: 'Search notes', pl: 'Szukaj notatek' })}
            autoCorrect={false}
            leading={<SearchIcon color={colors.muted} size={19} />}
            onChangeText={setSearch}
            placeholder={t({ en: 'Search notes', pl: 'Szukaj notatek' })}
            returnKeyType='search'
            style={styles.search}
            trailing={
              search ? (
                <Btn
                  icon={XIcon}
                  label={t({ en: 'Clear', pl: 'Wyczyść' })}
                  onPress={() => setSearch('')}
                  size='sm'
                  variant='ghost'
                />
              ) : null
            }
            value={search}
          />
          <View style={styles.filters}>
            <Chip active={!mine} onPress={() => setMine(false)}>
              {t({ en: 'All notes', pl: 'Wszystkie' })}
            </Chip>
            <Chip active={mine} onPress={() => setMine(true)}>
              {t({ en: 'Mine', pl: 'Moje' })}
            </Chip>
            <Txt style={styles.count} tone='muted'>
              {visible.length}
            </Txt>
          </View>
          {visible.map((note) => (
            <NotePreview
              key={note.id}
              note={note}
              onPress={() => nav.open('Note', { id: note.id, query })}
              query={query}
            />
          ))}
        </Card>
      ) : (
        <LoadState error={error} onRetry={refetch} />
      )}
      {notes?.length === 0 ? (
        <EmptyState
          text={t({
            en: 'Add your first text note or checklist.',
            pl: 'Dodaj pierwszą notatkę lub listę kontrolną.',
          })}
          title={t({ en: 'No notes yet', pl: 'Brak notatek' })}
        />
      ) : null}
      {notes && notes.length > 0 && visible.length === 0 ? (
        <EmptyState
          action={{
            label: t({ en: 'Clear filters', pl: 'Wyczyść filtry' }),
            onPress: () => {
              setSearch('');
              setMine(false);
            },
          }}
          text={t({
            en: 'Try another search or ownership filter.',
            pl: 'Spróbuj innego wyszukiwania lub filtra.',
          })}
          title={t({ en: 'No matching notes', pl: 'Brak pasujących notatek' })}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.xs },
  count: { flex: 1, textAlign: 'right' },
  filters: { alignItems: 'center', flexDirection: 'row', gap: space.xs },
  search: { paddingRight: 5 },
});
