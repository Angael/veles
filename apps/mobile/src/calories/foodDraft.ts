import type { NutritionField } from '@/pages/calories/logs/useProportionalNutrition';
import { File } from 'expo-file-system';
import { useSyncExternalStore } from 'react';
import { jsonFile } from '../api/jsonFile';
import type { PickedPhoto } from '../ui/photos';
import type { FoodUnit } from './types';

export type ManualDraft = {
  barcode: string;
  name: string;
  nutrition: Partial<Record<NutritionField, number | null>>;
  photo?: PickedPhoto;
  sizeGrams: number | null;
  unit: FoodUnit;
};

export type PhotoDraft = { barcode: string; grams: number | null; photos: PickedPhoto[] };

/** An unfinished product. Android may close the app at any time, e.g. while the camera is open. */
export type FoodDraft = {
  date: string;
  id: string;
  log: boolean;
  manual?: ManualDraft;
  mode: 'manual' | 'photos';
  photoScan?: PhotoDraft;
  savedAt: number;
};

const MAX_AGE_MS = 24 * 60 * 60 * 1000;
const file = jsonFile('food-drafts.json');
const listeners = new Set<() => void>();
/** Drafts whose photos are being sent now; they come back only if the upload fails. */
const sending = new Set<string>();

let drafts = ((file.read() ?? []) as FoodDraft[]).filter(
  (draft) => draft.savedAt > Date.now() - MAX_AGE_MS,
);
let newest = findNewest();

function findNewest() {
  return drafts.findLast((draft) => !sending.has(draft.id)) ?? null;
}

function set(next: FoodDraft[]) {
  drafts = next;
  newest = findNewest();
  if (drafts.length > 0) file.write(drafts);
  else file.remove();
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The newest unfinished product, or null. */
export function useFoodDraft() {
  return useSyncExternalStore(subscribe, () => newest);
}

/** The newest draft without photos that Android has already removed from its cache. */
export function loadFoodDraft() {
  if (!newest) return null;
  const exists = (photo: PickedPhoto) => new File(photo.uri).exists;
  const { manual, photoScan } = newest;
  return {
    ...newest,
    manual: manual && {
      ...manual,
      photo: manual.photo && exists(manual.photo) ? manual.photo : undefined,
    },
    photoScan: photoScan && { ...photoScan, photos: photoScan.photos.filter(exists) },
  };
}

export function saveFoodDraft(draft: Omit<FoodDraft, 'savedAt'>) {
  set([...drafts.filter(({ id }) => id !== draft.id), { ...draft, savedAt: Date.now() }]);
}

export function deleteFoodDraft(id: string) {
  sending.delete(id);
  if (drafts.some((draft) => draft.id === id)) set(drafts.filter((draft) => draft.id !== id));
}

export function setFoodDraftSending(id: string, isSending: boolean) {
  if (isSending) sending.add(id);
  else sending.delete(id);
  set(drafts);
}

/** Called on sign-out: the next user must not see them. */
export function clearFoodDrafts() {
  set([]);
}
