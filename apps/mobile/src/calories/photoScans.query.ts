import { queryOptions, useMutation, useMutationState } from '@tanstack/react-query';
import { callApi } from '../api/callApi';
import { t } from '../i18n';
import { appendPhoto, type PickedPhoto } from '../ui/photos';
import { deleteFoodDraft, setFoodDraftSending } from './foodDraft';
import type { BarcodeOwnerAction } from './types';

export const photoScansKey = ['food-photo-scans'] as const;
const enqueueKey = ['enqueue-food-photo-scan'] as const;
const POLL_MS = 2000;

/** Asks again every 2 seconds while the AI still works on photos of this day. */
export function photoScansQueryOptions(date: string) {
  return queryOptions({
    queryFn: () => callApi('getFoodPhotoScans', { date }),
    queryKey: [...photoScansKey, date],
    refetchInterval: ({ state }) =>
      state.data?.some((scan) => scan.status === 'pending' || scan.status === 'processing')
        ? POLL_MS
        : false,
  });
}

type EnqueueVariables = {
  barcode?: string;
  barcodeOwnerAction?: BarcodeOwnerAction;
  date: string;
  draftId: string;
  grams?: number;
  photos: PickedPhoto[];
};

/** Sends the photos in the background; the draft stays on the phone until the server has them. */
export function useEnqueuePhotoScanMutation() {
  return useMutation({
    meta: { error: t({ en: 'Could not send the photos', pl: 'Nie udało się wysłać zdjęć' }) },
    mutationFn: ({ barcode, barcodeOwnerAction, date, grams, photos }: EnqueueVariables) => {
      const form = new FormData();
      form.append('values', JSON.stringify({ barcode, barcodeOwnerAction, date, grams }));
      for (const photo of photos) appendPhoto(form, 'photos', photo);
      return callApi('enqueueFoodPhotoScan', form);
    },
    mutationKey: enqueueKey,
    onMutate: ({ draftId }) => setFoodDraftSending(draftId, true),
    onError: (_error, { draftId }) => setFoodDraftSending(draftId, false),
    // Waiting for the new list keeps the "sending" row until the server's own row replaces it.
    onSuccess: (_data, { draftId }, _context, { client }) => {
      deleteFoodDraft(draftId);
      return client.invalidateQueries({ queryKey: photoScansKey });
    },
  });
}

/** Photos of this day that are still being sent. */
export function usePhotoScanUploads(date: string) {
  return useMutationState({
    filters: { mutationKey: enqueueKey, status: 'pending' },
    select: (mutation) => ({
      ...(mutation.state.variables as EnqueueVariables),
      id: mutation.mutationId,
    }),
  }).filter((upload) => upload.date === date);
}

export function useRetryScanMutation() {
  return useMutation({
    meta: {
      error: t({ en: 'Could not retry', pl: 'Nie udało się ponowić' }),
      invalidate: [photoScansKey],
    },
    mutationFn: (id: string) => callApi('retryFoodPhotoScan', { id }),
  });
}

export function useDeleteScanMutation() {
  return useMutation({
    meta: {
      error: t({ en: 'Could not delete', pl: 'Nie udało się usunąć' }),
      invalidate: [photoScansKey],
    },
    mutationFn: (id: string) => callApi('deleteFoodPhotoScan', { id }),
  });
}
