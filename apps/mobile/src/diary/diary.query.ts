import type { EncryptedDiaryEntry } from '@/pages/diary/diary.api';
import type { DiaryKeyRecord } from '@/pages/diary/diaryCrypto';
import { type QueryClient, queryOptions, useMutation } from '@tanstack/react-query';
import { callApi, ConnectionError } from '../api/callApi';
import { t, toLocalDate } from '../i18n';
import { createDiaryKey, unlockDiaryKey } from './diaryCrypto';
import { saveDiaryKey } from './keyVault';
import { unsavedEntries } from './unsavedEntries';

/** Only encrypted entries; decrypted text must stay out of queries, because they are saved on disk. */
export const diaryQueryOptions = queryOptions({
  queryFn: () => callApi('getDiaryEntries', undefined),
  queryKey: ['diary'],
});

const MAX_RETRIES = 4;

const changeOptions = {
  retry: (count: number, error: Error) => error instanceof ConnectionError && count < MAX_RETRIES,
  retryDelay: (attempt: number) => Math.min(1000 * 2 ** attempt, 8000),
  // Changes go to the server one by one, in the order they were made.
  scope: { id: 'diary' },
};

function updateEntries(
  client: QueryClient,
  change: (entries: EncryptedDiaryEntry[]) => EncryptedDiaryEntry[],
) {
  client.setQueryData(diaryQueryOptions.queryKey, (diary) =>
    diary ? { ...diary, entries: change(diary.entries) } : diary,
  );
}

type PassphraseInput = {
  keyRecord: DiaryKeyRecord | null;
  passphrase: string;
  remember: boolean;
};

/** Checks the passphrase against the key record, or creates and stores a new record. */
export function useDiaryPassphraseMutation() {
  return useMutation({
    mutationFn: async ({ keyRecord, passphrase, remember }: PassphraseInput) => {
      if (keyRecord) {
        return { key: await unlockDiaryKey(passphrase, keyRecord), record: keyRecord, remember };
      }
      const { key, record } = await createDiaryKey(passphrase);
      await callApi('setupDiaryKey', record);
      return { key, record, remember };
    },
  });
}

type Unlocked = { key: string; record: DiaryKeyRecord; remember: boolean };

/** Opens the diary; separate from the check, so the lock can finish its animation first. */
export async function openDiary(client: QueryClient, { key, record, remember }: Unlocked) {
  await saveDiaryKey(record.wrappedKey, key, remember);
  client.setQueryData(diaryQueryOptions.queryKey, (diary) => ({
    entries: diary?.entries ?? [],
    keyRecord: record,
  }));
}

/** Makes an empty entry for today. */
export function useCreateDiaryEntryMutation() {
  return useMutation({
    meta: { error: t({ en: 'Could not create the entry', pl: 'Nie udało się utworzyć wpisu' }) },
    mutationFn: async () => {
      const entryDate = toLocalDate(new Date());
      const { id } = await callApi('createDiaryEntry', { entryDate });
      return { entryDate, id };
    },
    onSuccess: ({ entryDate, id }, _variables, _context, { client }) => {
      const now = new Date();
      updateEntries(client, (entries) => [
        { ciphertext: null, createdAt: now, entryDate, id, updatedAt: now },
        ...entries,
      ]);
    },
  });
}

/**
 * Sends the unsaved change of one entry. It reads the newest change when it runs, so a queue of
 * saves ends after the first one. A failed change stays on the phone and goes out later.
 */
export function useSendDiaryEntryMutation() {
  return useMutation({
    ...changeOptions,
    mutationFn: async (id: string) => {
      const unsaved = unsavedEntries.get()[id];
      if (unsaved) await callApi('updateDiaryEntry', { ...unsaved, id });
      return unsaved;
    },
    onSuccess: async (sent, id, _context, { client }) => {
      if (!sent) return;
      // An answer that is on its way may still have the old text.
      await client.cancelQueries({ queryKey: diaryQueryOptions.queryKey });
      updateEntries(client, (entries) =>
        entries.map((entry) =>
          entry.id === id ? { ...entry, ...sent, updatedAt: new Date() } : entry,
        ),
      );
      if (unsavedEntries.get()[id] === sent) unsavedEntries.remove(id);
    },
  });
}

/** The entry leaves the list at once and comes back only when the server refuses. */
export function useDeleteDiaryEntryMutation() {
  return useMutation({
    ...changeOptions,
    meta: {
      error: t({ en: 'Could not delete the entry', pl: 'Nie udało się usunąć wpisu' }),
      invalidate: [diaryQueryOptions.queryKey],
      success: t({ en: 'Entry deleted', pl: 'Usunięto wpis' }),
    },
    mutationFn: (id: string) => callApi('deleteDiaryEntry', { id }),
    onMutate: async (id, { client }) => {
      unsavedEntries.remove(id);
      await client.cancelQueries({ queryKey: diaryQueryOptions.queryKey });
      updateEntries(client, (entries) => entries.filter((entry) => entry.id !== id));
    },
  });
}
