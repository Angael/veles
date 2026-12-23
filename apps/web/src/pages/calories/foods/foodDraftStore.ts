import type { FoodProductUnit } from '@veles/db/seed/food-products';

export type ManualFoodDraft = {
  /** Raw form fields by input name. */
  fields: Record<string, string>;
  photo?: File;
  unit: FoodProductUnit;
};

export type PhotoFoodDraft = { barcode: string; grams: number | null; photos: File[] };

/** An unfinished product kept on this device, because the phone may kill the app at any time. */
export type FoodDraft = {
  id: string;
  userId: string;
  savedAt: number;
  date: string;
  /** What the page was opened with, so a reload of the same page finds its draft. */
  entry: { barcode?: string; manual: boolean; name?: string };
  log: boolean;
  manual?: ManualFoodDraft;
  mode: 'manual' | 'photos';
  photoScan?: PhotoFoodDraft;
};

const DB_NAME = 'veles-food-drafts';
const STORE_NAME = 'drafts';
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

/** Drafts whose upload runs in this page; they come back only if it fails. */
const sending = new Set<string>();
/** Finished drafts; a late save must not bring one back. */
const deleted = new Set<string>();
/** Runs writes in order, so an older save never lands after a newer one. */
let writes: Promise<unknown> = Promise.resolve();

export function saveFoodDraft(draft: FoodDraft) {
  writes = writes
    .then(() =>
      deleted.has(draft.id)
        ? undefined
        : withStore('readwrite', (store) => store.put(draft, draft.id)),
    )
    // Private mode or a full disk: the form still works, only without a backup.
    .catch(() => undefined);
}

export function deleteFoodDraft(id: string) {
  deleted.add(id);
  sending.delete(id);
  writes = writes
    .then(() => withStore('readwrite', (store) => store.delete(id)))
    .catch(() => undefined);
}

export function setFoodDraftSending(id: string, isSending: boolean) {
  if (isSending) sending.add(id);
  else sending.delete(id);
}

/** The user's newest unfinished draft. Also deletes drafts older than a day. */
export async function loadFoodDraft(userId: string): Promise<FoodDraft | null> {
  await writes;
  const drafts = await withStore(
    'readonly',
    (store) => store.getAll() as IDBRequest<FoodDraft[]>,
  ).catch(() => []);
  const oldest = Date.now() - MAX_AGE_MS;
  for (const draft of drafts) if (draft.savedAt < oldest) deleteFoodDraft(draft.id);

  return (
    drafts
      .filter(
        (draft) =>
          draft.userId === userId &&
          draft.savedAt >= oldest &&
          !sending.has(draft.id) &&
          !deleted.has(draft.id),
      )
      .toSorted((a, b) => b.savedAt - a.savedAt)[0] ?? null
  );
}

function withStore<Result>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<Result>,
): Promise<Result> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(DB_NAME, 1);
    open.onupgradeneeded = () => open.result.createObjectStore(STORE_NAME);
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const transaction = db.transaction(STORE_NAME, mode);
      const request = run(transaction.objectStore(STORE_NAME));
      transaction.oncomplete = () => {
        db.close();
        resolve(request.result);
      };
      transaction.onabort = () => {
        db.close();
        reject(transaction.error);
      };
    };
  });
}
