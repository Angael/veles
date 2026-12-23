import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { deleteFoodDraft, type FoodDraft, loadFoodDraft, saveFoodDraft } from './foodDraftStore';
import { foodDraftKey } from './foodDraft.query';

type Entry = FoodDraft['entry'];

/** A plain visit continues any draft; one opened for a barcode, a name or by hand only its own. */
function belongsToEntry(draft: FoodDraft, entry: Entry) {
  if (!entry.barcode && !entry.name && !entry.manual) return true;
  return (
    draft.entry.barcode === entry.barcode &&
    draft.entry.manual === entry.manual &&
    draft.entry.name === entry.name
  );
}

/** Loads the draft this visit continues: `undefined` while reading, `null` when there is none. */
export function useRestoredFoodDraft(userId: string, { barcode, manual, name }: Entry) {
  const [draft, setDraft] = useState<FoodDraft | null>();

  useEffect(() => {
    let cancelled = false;
    void loadFoodDraft(userId).then((loaded) => {
      if (!cancelled)
        setDraft(loaded && belongsToEntry(loaded, { barcode, manual, name }) ? loaded : null);
    });
    return () => {
      cancelled = true;
    };
  }, [barcode, manual, name, userId]);

  return draft;
}

type DraftBase = Pick<FoodDraft, 'date' | 'entry' | 'log' | 'mode' | 'userId'>;

/** Saves every change of the create form on this device until the product is finished. */
export function useFoodDraftWriter(base: DraftBase, restored: FoodDraft | null) {
  const queryClient = useQueryClient();
  const draft = useRef<FoodDraft>(null);
  draft.current ??= { ...restored, id: restored?.id ?? crypto.randomUUID(), savedAt: 0, ...base };
  const { id } = draft.current;

  function save(changes: Partial<Pick<FoodDraft, 'manual' | 'mode' | 'photoScan'>>) {
    if (!draft.current) return;
    draft.current = { ...draft.current, ...changes, savedAt: Date.now() };
    const { manual, photoScan } = draft.current;
    if (manual || photoScan?.photos.length || photoScan?.barcode) saveFoodDraft(draft.current);
  }

  function discard() {
    deleteFoodDraft(id);
    queryClient.setQueriesData({ queryKey: foodDraftKey }, null);
  }

  return { discard, id, save };
}
