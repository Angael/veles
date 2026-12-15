import { useState } from 'react';
import { toastManager } from '@/components/ui/toast/toastManager';
import { useI18n } from '@/lib/i18n/I18nProvider';

/** Deletes demo items with an Undo toast, because swipes are easy to do by accident. */
export function useDeletable<Item extends { id: string; name: string }>(all: Item[]) {
  const { t } = useI18n();
  const [deletedIds, setDeletedIds] = useState<string[]>([]);

  function remove({ id, name }: Item) {
    setDeletedIds((ids) => [...ids, id]);
    const toastId = toastManager.add({
      actionProps: {
        children: t({ en: 'Undo', pl: 'Cofnij' }),
        onClick: () => {
          setDeletedIds((ids) => ids.filter((deletedId) => deletedId !== id));
          toastManager.close(toastId);
        },
      },
      title: t({ en: `Deleted: ${name}`, pl: `Usunięto: ${name}` }),
    });
  }

  return {
    items: all.filter((item) => !deletedIds.includes(item.id)),
    remove,
    restoreAll: () => setDeletedIds([]),
  };
}
