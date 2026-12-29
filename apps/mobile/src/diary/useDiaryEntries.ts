import type { EncryptedDiaryEntry } from '@/pages/diary/diary.api';
import type { DiaryEntryContent } from '@/pages/diary/diaryCrypto';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { decryptedEntries, decryptMissing } from './decryptedEntries';
import { diaryQueryOptions } from './diary.query';
import { unsavedEntries } from './unsavedEntries';

export type DiaryEntry = DiaryEntryContent &
  Omit<EncryptedDiaryEntry, 'ciphertext'> & {
    /** Nothing was written in it yet. */
    empty: boolean;
    /** The text could not be decrypted, so it must not be changed. */
    unreadable: boolean;
    unsaved: boolean;
  };

const NO_ENTRIES: EncryptedDiaryEntry[] = [];

type Dated = Pick<EncryptedDiaryEntry, 'createdAt' | 'entryDate'>;

/** Later days first; entries of one day in the order they were made, newest first. */
export function byDate(first: Dated, second: Dated) {
  if (first.entryDate !== second.entryDate) return first.entryDate < second.entryDate ? 1 : -1;
  return new Date(second.createdAt).valueOf() - new Date(first.createdAt).valueOf();
}

/**
 * All entries, decrypted in memory, with the changes that are not on the server yet. Undefined
 * until they are decrypted for the first time. Later, entries from another device show up once they
 * are decrypted, and changed ones keep the last text meanwhile.
 */
export function useDiaryEntries(diaryKey: string) {
  const { data } = useQuery(diaryQueryOptions);
  const unsaved = useSyncExternalStore(unsavedEntries.subscribe, unsavedEntries.get);
  const version = useSyncExternalStore(decryptedEntries.subscribe, decryptedEntries.getVersion);

  const encrypted = useMemo(
    () =>
      (data?.entries ?? NO_ENTRIES)
        .map((entry) => ({ ...entry, ...unsaved[entry.id] }))
        .toSorted(byDate),
    [data, unsaved],
  );

  useEffect(() => {
    void decryptMissing(diaryKey, encrypted);
  }, [diaryKey, encrypted]);

  return useMemo(() => {
    // `version` changes when the decrypted texts do.
    if (version < 0) return undefined;
    const entries: DiaryEntry[] = [];
    for (const { ciphertext, ...entry } of encrypted) {
      const empty = ciphertext === null;
      const decrypted = decryptedEntries.get(entry.id);
      if (!decrypted && !empty) continue;
      const content = empty ? { markdown: '', title: '' } : decrypted?.content;
      entries.push({
        ...entry,
        empty,
        markdown: content?.markdown ?? '',
        title: content?.title ?? '',
        unreadable: !content,
        unsaved: entry.id in unsaved,
      });
    }
    return entries.length > 0 || encrypted.length === 0 ? entries : undefined;
  }, [encrypted, unsaved, version]);
}
