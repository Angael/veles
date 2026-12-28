import type { NoteListItem, NoteSummary } from '@/pages/todos/notes.api';
import { useIsFocused } from '@react-navigation/native';
import {
  type QueryClient,
  type QueryKey,
  queryOptions,
  useMutation,
  useQuery,
} from '@tanstack/react-query';
import { useMemo } from 'react';
import { type ApiInput, callApi, ConnectionError } from '../api/callApi';
import { queryClient } from '../api/queryClient';
import { t } from '../i18n';

export type Note = NoteSummary & { rows: NoteListItem[] };

export const notesKey = ['notes'] as const;
export const listItemsKey = ['list-items'] as const;
/** Friends edit the same notes. */
const POLL_MS = 30_000;
const MAX_RETRIES = 6;

/** For every change of a note or its rows. */
export const noteChangeOptions = {
  // In a shop the connection comes and goes: keep trying for about half a minute.
  retry: (count: number, error: Error) => error instanceof ConnectionError && count < MAX_RETRIES,
  retryDelay: (attempt: number) => Math.min(1000 * 2 ** attempt, 8000),
  // Changes go to the server one by one, in the order they were made.
  scope: { id: 'notes' },
};

/** While a change is on its way, the server's answer is older than what the screen shows. */
async function fetchUnlessSaving<Data>(queryKey: QueryKey, fetchData: () => Promise<Data>) {
  const fresh = await fetchData();
  const saving = queryClient.isMutating({ mutationKey: queryKey }) > 0;
  return (saving ? queryClient.getQueryData<Data>(queryKey) : undefined) ?? fresh;
}

/** The last change that finishes loads the server's version. */
export function refetchAfterLast(client: QueryClient, queryKey: QueryKey) {
  if (client.isMutating({ mutationKey: queryKey }) <= 1) {
    void client.invalidateQueries({ queryKey });
  }
}

export const notesQueryOptions = queryOptions({
  queryFn: () => fetchUnlessSaving(notesKey, () => callApi('getNotes', undefined)),
  queryKey: notesKey,
  refetchInterval: POLL_MS,
});

export const listItemsQueryOptions = queryOptions({
  queryFn: () => fetchUnlessSaving(listItemsKey, () => callApi('getListItems', undefined)),
  queryKey: listItemsKey,
  refetchInterval: POLL_MS,
});

/** All notes with their checklist rows; undefined until both are loaded. */
export function useNotes() {
  const subscribed = useIsFocused();
  const notes = useQuery({ ...notesQueryOptions, subscribed });
  const items = useQuery({ ...listItemsQueryOptions, subscribed });

  const data = useMemo(() => {
    if (!notes.data || !items.data) return undefined;
    const byNote = new Map<string, NoteListItem[]>();
    for (const item of items.data) {
      const rows = byNote.get(item.noteId);
      if (rows) rows.push(item);
      else byNote.set(item.noteId, [item]);
    }
    return notes.data.map((note): Note => ({ ...note, rows: byNote.get(note.id) ?? [] }));
  }, [items.data, notes.data]);

  return {
    error: notes.error ?? items.error,
    notes: data,
    refetch: () => Promise.all([notes.refetch(), items.refetch()]),
  };
}

const refetchAll = (client: QueryClient) =>
  Promise.all([
    client.invalidateQueries({ queryKey: notesKey }),
    client.invalidateQueries({ queryKey: listItemsKey }),
  ]);

export function useCreateNoteMutation() {
  return useMutation({
    meta: { error: t({ en: 'Could not create the note', pl: 'Nie udało się utworzyć notatki' }) },
    mutationFn: (data: ApiInput<'createNote'>) => callApi('createNote', data),
    // The new note opens next, so wait until it is in the list.
    onSuccess: (_data, _variables, _context, { client }) => refetchAll(client),
  });
}

export function useToggleNoteTypeMutation() {
  return useMutation({
    ...noteChangeOptions,
    meta: { error: t({ en: 'Could not convert the note', pl: 'Nie udało się zamienić notatki' }) },
    mutationFn: (id: string) => callApi('toggleNoteType', { id }),
    onSuccess: (_data, _id, _context, { client }) => refetchAll(client),
  });
}

type NotePatch = Partial<Pick<NoteSummary, 'content' | 'shared' | 'title'>>;

function patchNote(client: QueryClient, id: string, patch: NotePatch) {
  const before = client.getQueryData(notesQueryOptions.queryKey)?.find((note) => note.id === id);
  client.setQueryData(notesQueryOptions.queryKey, (notes) =>
    notes?.map((note) => (note.id === id ? { ...note, ...patch } : note)),
  );
  return before;
}

/** Saves the title, the text, or the sharing of a note; the screen changes at once. */
export function useUpdateNote() {
  const { mutateAsync } = useMutation({
    ...noteChangeOptions,
    meta: { error: t({ en: 'Could not save the note', pl: 'Nie udało się zapisać notatki' }) },
    mutationFn: async ({ id, patch }: { before?: NoteSummary; id: string; patch: NotePatch }) => {
      const { shared, ...texts } = patch;
      if (shared !== undefined) await callApi('setNoteShared', { id, shared });
      if (Object.keys(texts).length > 0) await callApi('updateNote', { id, ...texts });
    },
    mutationKey: notesKey,
    onError: (_error, { before, id, patch }, _context, { client }) => {
      if (!before) return;
      patchNote(client, id, {
        ...(patch.content === undefined ? {} : { content: before.content }),
        ...(patch.shared === undefined ? {} : { shared: before.shared }),
        ...(patch.title === undefined ? {} : { title: before.title }),
      });
    },
    onSettled: (_data, _error, _variables, _context, { client }) =>
      refetchAfterLast(client, notesKey),
  });

  return (id: string, patch: NotePatch) =>
    mutateAsync({ before: patchNote(queryClient, id, patch), id, patch });
}

/** Deletes a note; it leaves the list at once and comes back only when the server refuses. */
export function useDeleteNote() {
  const { mutate } = useMutation({
    ...noteChangeOptions,
    meta: { error: t({ en: 'Could not delete the note', pl: 'Nie udało się usunąć notatki' }) },
    mutationFn: (id: string) => callApi('deleteNote', { id }),
    mutationKey: notesKey,
    onSettled: (_data, _error, _id, _context, { client }) => refetchAll(client),
  });

  return (id: string) => {
    queryClient.setQueryData(notesQueryOptions.queryKey, (notes) =>
      notes?.filter((note) => note.id !== id),
    );
    mutate(id);
  };
}
