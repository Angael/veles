import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { unsavedTexts } from './unsaved';

const openFields = new Set<() => void>();

/** Runs `flush` when the app goes to the background, when the field goes away, and on demand. */
export function registerField(flush: () => void) {
  const subscription = AppState.addEventListener('change', flush);
  openFields.add(flush);
  return () => {
    subscription.remove();
    openFields.delete(flush);
    flush();
  };
}

/** Saves what is typed now, without waiting for the keyboard to close. */
export function flushFields() {
  for (const flush of openFields) flush();
}

type AutosaveOptions = {
  /** Save also when typing pauses, for long texts. */
  delayMs?: number;
  normalize?: (text: string) => string;
  /** An empty text is not saved and the last one comes back. */
  required?: boolean;
  save: (text: string) => Promise<unknown>;
  /** Names the field, to keep its unsaved text on the phone. */
  storageKey: string;
  value: string;
};

/**
 * Text field that saves by itself: on blur, when the app goes to the background, and when the field
 * goes away. If a save fails, the typed text stays and the next occasion tries again.
 */
export function useAutosave({
  delayMs,
  normalize = (text) => text,
  required = false,
  save,
  storageKey,
  value,
}: AutosaveOptions) {
  const [draft, setDraft] = useState<string | null>(() => unsavedTexts.get(storageKey));
  const typed = useRef(draft);
  const saving = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function set(text: string | null) {
    typed.current = text;
    setDraft(text);
  }

  const flush = useRef(() => {});
  flush.current = () => {
    clearTimeout(timer.current);
    if (typed.current === null) return;
    const text = normalize(typed.current);
    if (saving.current === text) return;
    if (text === value || (required && !text)) {
      unsavedTexts.remove(storageKey);
      set(null);
      return;
    }
    saving.current = text;
    unsavedTexts.set(storageKey, text);
    save(text)
      .then(() => {
        if (unsavedTexts.get(storageKey) === text) unsavedTexts.remove(storageKey);
        // Newer typing stays.
        if (typed.current !== null && normalize(typed.current) === text) set(null);
      })
      // The mutation shows the error, and the text is still here.
      .catch(() => undefined)
      .finally(() => {
        if (saving.current === text) saving.current = null;
      });
  };

  useEffect(() => {
    // Text that could not be saved the last time.
    flush.current();
    return registerField(() => flush.current());
  }, []);

  return {
    /** Forgets the typed text, e.g. because its row was deleted. */
    discard() {
      clearTimeout(timer.current);
      unsavedTexts.remove(storageKey);
      typed.current = null;
    },
    onBlur: () => flush.current(),
    onChangeText: (text: string) => {
      set(text);
      if (delayMs === undefined) return;
      clearTimeout(timer.current);
      timer.current = setTimeout(() => flush.current(), delayMs);
    },
    text: draft ?? value,
  };
}
