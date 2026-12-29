import { filterAndRankBySearch, type RankedSearchFields } from '@/lib/search/filterAndRankBySearch';
import { useQuery } from '@tanstack/react-query';
import PlusIcon from 'lucide-react-native/icons/plus';
import Trash2Icon from 'lucide-react-native/icons/trash-2';
import { useDeferredValue, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '../i18n';
import { nav } from '../navigation/navigation';
import { colors, space } from '../theme';
import { DOCK_CLEARANCE } from '../ui/dockMetrics';
import { Fab } from '../ui/Fab';
import { Menu } from '../ui/Menu';
import { Screen } from '../ui/Screen';
import { SearchField } from '../ui/SearchField';
import { EmptyState, LoadState } from '../ui/States';
import { Txt } from '../ui/Txt';
import { useRefresh } from '../ui/useRefresh';
import { useExportDiaryMutation, useImportDiaryMutation } from './backup.query';
import { confirmDelete, untitledEntry } from './confirmDelete';
import {
  diaryQueryOptions,
  useCreateDiaryEntryMutation,
  useDeleteDiaryEntryMutation,
} from './diary.query';
import { BackupButton, LockButton } from './DiaryActions';
import { EntryCard } from './EntryCard';
import { type DiaryEntry, useDiaryEntries } from './useDiaryEntries';

const searchFields = [
  (entry) => entry.title,
  (entry) => entry.markdown,
] satisfies RankedSearchFields<DiaryEntry>;

const NO_ENTRIES: DiaryEntry[] = [];

/** The unlocked diary: search, entries by date, backup, and lock. */
export function DiaryList({ diaryKey }: { diaryKey: string }) {
  const insets = useSafeAreaInsets();
  const { refetch } = useQuery(diaryQueryOptions);
  const { onRefresh, refreshing } = useRefresh(refetch);
  const loaded = useDiaryEntries(diaryKey);
  const entries = loaded ?? NO_ENTRIES;
  const create = useCreateDiaryEntryMutation();
  const { mutate: deleteEntry } = useDeleteDiaryEntryMutation();
  const exporting = useExportDiaryMutation(entries);
  const importing = useImportDiaryMutation(diaryKey, entries);
  const [menuFor, setMenuFor] = useState<DiaryEntry | null>(null);
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const visible = useMemo(
    () => [...filterAndRankBySearch(entries, deferredSearch, searchFields)],
    [deferredSearch, entries],
  );

  const empty =
    entries.length === 0 ? (
      <EmptyState
        text={t({
          en: 'Write down your day. Only you can read it.',
          pl: 'Zapisz swój dzień. Tylko Ty możesz to przeczytać.',
        })}
        title={t({ en: 'No diary entries yet', pl: 'Brak wpisów w dzienniku' })}
      />
    ) : (
      <EmptyState
        action={{
          label: t({ en: 'Clear search', pl: 'Wyczyść wyszukiwanie' }),
          onPress: () => setSearch(''),
        }}
        text={t({
          en: 'Try a different title or phrase from an entry.',
          pl: 'Spróbuj innego tytułu lub frazy z wpisu.',
        })}
        title={t({ en: 'No matching entries', pl: 'Brak pasujących wpisów' })}
      />
    );

  return (
    <Screen
      actions={
        <>
          <BackupButton
            busy={exporting.isPending || importing.isPending}
            isEmpty={entries.length === 0}
            onExport={() => exporting.mutate()}
            onImport={() => importing.mutate()}
          />
          <LockButton />
        </>
      }
      floating={
        <Fab
          icon={PlusIcon}
          onPress={() => {
            if (create.isPending) return;
            create.mutate(undefined, { onSuccess: ({ id }) => nav.open('DiaryEntry', { id }) });
          }}
        >
          {t({ en: 'New entry', pl: 'Nowy wpis' })}
        </Fab>
      }
      kind='section'
      scroll={false}
      title={t({ en: 'Diary', pl: 'Dziennik' })}
    >
      <Animated.View entering={FadeIn.duration(260)} style={styles.fill}>
        <FlatList
          contentContainerStyle={[
            styles.list,
            { paddingBottom: insets.bottom + DOCK_CLEARANCE + 72 },
          ]}
          data={visible}
          initialNumToRender={8}
          keyboardShouldPersistTaps='handled'
          keyExtractor={(entry) => entry.id}
          ListEmptyComponent={loaded ? empty : <LoadState error={null} onRetry={refetch} />}
          ListHeaderComponent={
            entries.length > 0 || importing.progress ? (
              <View style={styles.header}>
                {importing.progress ? (
                  <Txt accessibilityLiveRegion='polite' size={14} tone='muted'>
                    {t({
                      en: `Importing ${importing.progress.done + 1} of ${importing.progress.total}…`,
                      pl: `Importowanie ${importing.progress.done + 1} z ${importing.progress.total}…`,
                    })}
                  </Txt>
                ) : null}
                {entries.length > 0 ? (
                  <SearchField
                    label={t({ en: 'Search diary entries', pl: 'Szukaj wpisów w dzienniku' })}
                    onChange={setSearch}
                    placeholder={t({
                      en: 'Search titles and entries',
                      pl: 'Szukaj w tytułach i treści',
                    })}
                    value={search}
                  />
                ) : null}
              </View>
            ) : undefined
          }
          refreshControl={
            <RefreshControl
              colors={[colors.accent]}
              onRefresh={onRefresh}
              progressBackgroundColor={colors.surfaceSolid}
              refreshing={refreshing}
            />
          }
          renderItem={({ item }) => (
            <EntryCard entry={item} onDelete={deleteEntry} onLongPress={setMenuFor} />
          )}
          windowSize={9}
        />
      </Animated.View>
      <Menu
        items={[
          {
            danger: true,
            icon: Trash2Icon,
            label: t({ en: 'Delete', pl: 'Usuń' }),
            onPress: () => {
              if (!menuFor) return;
              void confirmDelete(menuFor.title).then((ok) => {
                if (ok) deleteEntry(menuFor.id);
              });
            },
          },
        ]}
        onClose={() => setMenuFor(null)}
        open={menuFor !== null}
        title={menuFor?.title || untitledEntry()}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { gap: space.sm },
  list: { gap: space.sm, paddingHorizontal: space.sm, paddingTop: space.xs },
});
