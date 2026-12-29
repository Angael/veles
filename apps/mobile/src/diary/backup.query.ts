import { useMutation } from '@tanstack/react-query';
import { uuid } from 'expo';
import { Directory, File } from 'expo-file-system';
import { useState } from 'react';
import { pluralEn, pluralPl } from '@/lib/i18n/locale';
import { callApi } from '../api/callApi';
import { t, toLocalDate } from '../i18n';
import { showToast } from '../ui/toast';
import { diaryQueryOptions } from './diary.query';
import {
  type BackupEntry,
  createDiaryBackup,
  parseDiaryBackup,
  selectNewEntries,
} from './diaryBackup';
import { encryptDiaryEntry } from './diaryCrypto';
import type { DiaryEntry } from './useDiaryEntries';

const countText = (count: number) => ({
  en: `${count} ${pluralEn(count, 'entry', 'entries')}`,
  pl: `${count} ${pluralPl(count, 'wpis', 'wpisy', 'wpisów')}`,
});

/** The first folder shown. Android does not let apps write to the main Download folder. */
const DOCUMENTS = 'content://com.android.externalstorage.documents/document/primary%3ADocuments';

/** The system pickers report "the user went back" as an error. */
const isCancel = (error: unknown) => error instanceof Error && /cancel/i.test(error.message);

/** Saves all entries as a readable JSON file in a folder that the user chooses. */
export function useExportDiaryMutation(entries: readonly DiaryEntry[]) {
  return useMutation({
    meta: { error: t({ en: 'Could not export the diary', pl: 'Nie udało się wyeksportować' }) },
    mutationFn: async () => {
      const folder = await Directory.pickDirectoryAsync(DOCUMENTS).catch((error: unknown) => {
        if (isCancel(error)) return null;
        throw error;
      });
      if (!folder) return null;
      const file = folder.createFile(
        `veles-diary-${toLocalDate(new Date())}.json`,
        'application/json',
      );
      await file.write(createDiaryBackup(entries));
      const unreadable = entries.filter((entry) => entry.unreadable).length;
      return { saved: entries.length - unreadable, unreadable };
    },
    onSuccess: (result) => {
      if (!result) return;
      const saved = countText(result.saved);
      const left = countText(result.unreadable);
      const text = t({ en: `Exported ${saved.en}.`, pl: `Wyeksportowano ${saved.pl}.` });
      const missing = t({
        en: ` Not decrypted: ${left.en}.`,
        pl: ` Nieodszyfrowane: ${left.pl}.`,
      });
      showToast(result.unreadable > 0 ? text + missing : text);
    },
  });
}

/** Entries in one request: small enough for a slow mobile network. */
const BATCH = 50;

async function encryptEntry(diaryKey: string, { markdown, title, ...entry }: BackupEntry) {
  const id = uuid.v4();
  return { ...entry, ciphertext: await encryptDiaryEntry(diaryKey, id, { markdown, title }), id };
}

/**
 * Adds the entries of an export file that are not in the diary yet, with their original times. After
 * an error the same file can be imported again: it goes on with the missing entries.
 */
export function useImportDiaryMutation(diaryKey: string, existing: readonly DiaryEntry[]) {
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);

  const mutation = useMutation({
    meta: {
      error: t({ en: 'Could not import the diary', pl: 'Nie udało się zaimportować dziennika' }),
      invalidate: [diaryQueryOptions.queryKey],
    },
    mutationFn: async () => {
      const picked = await File.pickFileAsync({
        // Android does not know the type of every `.json` file.
        mimeTypes: ['application/json', 'text/plain', 'application/octet-stream'],
      });
      if (picked.canceled) return null;
      const backup = parseDiaryBackup(await picked.result.text());
      const entries = selectNewEntries(existing, backup);
      for (let done = 0; done < entries.length; done += BATCH) {
        setProgress({ done, total: entries.length });
        // oxlint-disable-next-line no-await-in-loop -- One request at a time, for the progress.
        await callApi('importDiaryEntries', {
          // oxlint-disable-next-line no-await-in-loop
          entries: await Promise.all(
            entries.slice(done, done + BATCH).map((entry) => encryptEntry(diaryKey, entry)),
          ),
        });
      }
      return { imported: entries.length, skipped: backup.length - entries.length };
    },
    onSuccess: (result) => {
      if (!result) return;
      const imported = countText(result.imported);
      const text = t({ en: `Imported ${imported.en}.`, pl: `Zaimportowano ${imported.pl}.` });
      const skipped = t({
        en: ` Skipped ${result.skipped} existing.`,
        pl: ` Pominięto istniejące: ${result.skipped}.`,
      });
      showToast(result.skipped > 0 ? text + skipped : text);
    },
    onSettled: () => setProgress(null),
  });

  return { ...mutation, progress };
}
