import { useBlocker } from '@tanstack/react-router';
import { useCallback, useRef } from 'react';
import { useI18n } from '@/lib/i18n/I18nProvider';

/**
 * Asks with a native `confirm()` before leaving a form with unsaved edits, including reloads and
 * tab closes. Dirty state lives in a ref so typing never re-renders the form.
 * Call `markSaved()` before navigating away after a successful save. `onDiscard` runs when the user
 * leaves without saving; reloads and killed pages do not run it.
 */
export function useUnsavedChangesGuard({ onDiscard }: { onDiscard?: () => void } = {}) {
  const { t } = useI18n();
  const dirty = useRef(false);
  const saved = useRef(false);

  useBlocker({
    enableBeforeUnload: () => dirty.current,
    shouldBlockFn: () => {
      const stay =
        dirty.current &&
        !window.confirm(t({ en: 'Discard unsaved changes?', pl: 'Odrzucić niezapisane zmiany?' }));
      if (!stay && !saved.current) onDiscard?.();
      return stay;
    },
  });

  const markDirty = useCallback(() => {
    saved.current = false;
    dirty.current = true;
  }, []);
  const markSaved = useCallback(() => {
    saved.current = true;
    dirty.current = false;
  }, []);

  return { markDirty, markSaved };
}
