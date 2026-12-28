import type { NoteListItem } from '@/pages/todos/notes.api';
import { useMutation } from '@tanstack/react-query';
import { callApi } from '../api/callApi';
import { queryClient } from '../api/queryClient';
import { t } from '../i18n';
import { newId } from '../newId';
import { showError } from '../ui/toast';
import {
  listItemsKey,
  listItemsQueryOptions,
  noteChangeOptions,
  refetchAfterLast,
} from './notes.query';

type Change =
  | { kind: 'add'; row: NoteListItem }
  | { checked: boolean; id: string; kind: 'check' }
  | { id: string; kind: 'remove' }
  | { id: string; kind: 'rename'; name: string };

type Rows = NoteListItem[];

const byAge = (left: NoteListItem, right: NoteListItem) =>
  left.createdAt.localeCompare(right.createdAt) || left.id.localeCompare(right.id);

function applyChange(rows: Rows, change: Change): Rows {
  if (change.kind === 'add') return [...rows, change.row].toSorted(byAge);
  if (change.kind === 'remove') return rows.filter((row) => row.id !== change.id);
  return rows.map((row) => {
    if (row.id !== change.id) return row;
    return change.kind === 'check'
      ? { ...row, checked: change.checked }
      : { ...row, name: change.name };
  });
}

/** The change that brings back one row; other rows may have changed since then. */
function oppositeOf(rows: Rows, change: Change): Change | null {
  if (change.kind === 'add') return { id: change.row.id, kind: 'remove' };
  const row = rows.find(({ id }) => id === change.id);
  if (!row) return null;
  if (change.kind === 'remove') return { kind: 'add', row };
  if (change.kind === 'check') return { ...change, checked: row.checked };
  return { ...change, name: row.name };
}

function send(change: Change): Promise<unknown> {
  switch (change.kind) {
    case 'add':
      return callApi('createListItem', {
        id: change.row.id,
        name: change.row.name,
        noteId: change.row.noteId,
      });
    case 'check':
      return callApi('setListItemChecked', { checked: change.checked, id: change.id });
    case 'remove':
      return callApi('deleteListItem', { id: change.id });
    case 'rename':
      return callApi('updateListItem', { id: change.id, name: change.name });
  }
}

function errorTitle(change: Change) {
  switch (change.kind) {
    case 'add':
      return t({
        en: `Could not add “${change.row.name}”`,
        pl: `Nie udało się dodać „${change.row.name}”`,
      });
    case 'remove':
      return t({ en: 'Could not delete the item', pl: 'Nie udało się usunąć pozycji' });
    case 'check':
    case 'rename':
      return t({ en: 'Could not save the item', pl: 'Nie udało się zapisać pozycji' });
  }
}

function patchRows(change: Change) {
  queryClient.setQueryData(listItemsQueryOptions.queryKey, (rows) =>
    applyChange(rows ?? [], change),
  );
}

/** Changes to checklist rows. The screen shows them at once; a refused change is taken back. */
export function useListItemChanges() {
  const { mutateAsync } = useMutation({
    ...noteChangeOptions,
    mutationFn: ({ change }: { change: Change; opposite: Change | null }) => send(change),
    mutationKey: listItemsKey,
    onError: (error, { change, opposite }) => {
      if (opposite) patchRows(opposite);
      showError(errorTitle(change), error);
    },
    onSettled: (_data, _error, _variables, _context, { client }) =>
      refetchAfterLast(client, listItemsKey),
  });

  function run(change: Change) {
    const rows = queryClient.getQueryData(listItemsQueryOptions.queryKey) ?? [];
    const opposite = oppositeOf(rows, change);
    patchRows(change);
    return mutateAsync({ change, opposite });
  }

  return {
    add: (noteId: string, name: string) =>
      run({
        kind: 'add',
        row: { checked: false, createdAt: new Date().toISOString(), id: newId(), name, noteId },
      }),
    check: (id: string, checked: boolean) => run({ checked, id, kind: 'check' }),
    remove: (id: string) => run({ id, kind: 'remove' }),
    rename: (id: string, name: string) => run({ id, kind: 'rename', name }),
  };
}
