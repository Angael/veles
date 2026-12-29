import { useEffect, useRef, useState } from 'react';
import { isSignedIn } from '../api/session';
import { t } from '../i18n';
import { registerField } from '../notes/useAutosave';
import { showError } from '../ui/toast';
import { decryptedEntries } from './decryptedEntries';
import { useSendDiaryEntryMutation } from './diary.query';
import { encryptDiaryEntry } from './diaryCrypto';
import { unsavedEntries } from './unsavedEntries';
import type { DiaryEntry } from './useDiaryEntries';

type Draft = Pick<DiaryEntry, 'entryDate' | 'markdown' | 'title'>;
export type SaveState = 'failed' | 'offline' | 'saved' | 'saving';

const SAVE_DELAY_MS = 400;

/** Encrypts the change and keeps it on the phone until the server has it. */
async function keepDraft(diaryKey: string, id: string, { entryDate, markdown, title }: Draft) {
  const content = { markdown, title };
  const ciphertext = await encryptDiaryEntry(diaryKey, id, content);
  if (!isSignedIn()) return;
  decryptedEntries.set(diaryKey, id, ciphertext, content);
  unsavedEntries.set(id, { ciphertext, entryDate });
}

/**
 * Editing of one entry with automatic saving: after a short pause, when the app goes to the
 * background, and when the page closes. Without own changes it shows the newest version, e.g. from
 * the website.
 */
export function useEntryEditor(diaryKey: string, entry: DiaryEntry) {
  const send = useSendDiaryEntryMutation();
  const [draft, setDraft] = useState<Draft | null>(null);
  const typed = useRef<Draft | null>(null);
  const storing = useRef<Draft | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const shown = draft ?? entry;

  function set(next: Draft | null) {
    typed.current = next;
    setDraft(next);
  }

  const flush = useRef(() => {});
  flush.current = () => {
    clearTimeout(timer.current);
    const change = typed.current;
    if (!change || storing.current === change) return;
    storing.current = change;
    // `storing` keeps the order: a newer change starts its own save when this one is stored.
    keepDraft(diaryKey, entry.id, change).then(
      () => {
        storing.current = null;
        // Newer typing stays, and its own timer saves it.
        if (typed.current === change) set(null);
        send.mutate(entry.id);
      },
      (error: unknown) => {
        storing.current = null;
        showError(t({ en: 'Could not save the entry', pl: 'Nie udało się zapisać wpisu' }), error);
      },
    );
  };

  useEffect(() => registerField(() => flush.current()), []);

  let state: SaveState = 'saved';
  if (draft || (send.isPending && send.failureCount === 0)) state = 'saving';
  else if (send.isPending) state = 'offline';
  else if (entry.unsaved) state = 'failed';

  return {
    change(patch: Partial<Draft>) {
      const { entryDate, markdown, title } = typed.current ?? entry;
      set({ entryDate, markdown, title, ...patch });
      clearTimeout(timer.current);
      timer.current = setTimeout(() => flush.current(), SAVE_DELAY_MS);
    },
    /** Forgets the typed text, because the entry is deleted. */
    discard() {
      clearTimeout(timer.current);
      typed.current = null;
    },
    entryDate: shown.entryDate,
    markdown: shown.markdown,
    retry: () => send.mutate(entry.id),
    state,
    title: shown.title,
  };
}
