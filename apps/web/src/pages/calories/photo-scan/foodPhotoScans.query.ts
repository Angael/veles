import { queryOptions, useMutation, useMutationState } from '@tanstack/react-query';
import type { BarcodeOwnerAction } from '@veles/db/food-barcode-owner';
import { deleteFoodDraft, setFoodDraftSending } from '../foods/foodDraftStore';
import { foodDraftKey } from '../foods/foodDraft.query';
import {
  deleteFoodPhotoScan,
  enqueueFoodPhotoScan,
  getFoodPhotoScans,
  retryFoodPhotoScan,
} from './foodPhotoScans.api';
import { useI18n } from '@/lib/i18n/I18nProvider';

export const foodPhotoScansKey = ['food-photo-scans'] as const;
const enqueueMutationKey = ['enqueue-food-photo-scan'] as const;
const pollIntervalMs = 2000;

/** Polls while the worker still has scans of this day, and after a failed read, e.g. offline. */
export function foodPhotoScansQueryOptions(date: string) {
  return queryOptions({
    queryKey: [...foodPhotoScansKey, date],
    queryFn: () => getFoodPhotoScans({ data: { date } }),
    refetchInterval: (query) =>
      query.state.status === 'error' ||
      query.state.data?.some((scan) => scan.status === 'pending' || scan.status === 'processing')
        ? pollIntervalMs
        : false,
  });
}

type EnqueueVariables = {
  barcode?: string;
  barcodeOwnerAction?: BarcodeOwnerAction;
  date: string;
  /** Draft kept on the device until the server has the photos. */
  draftId: string;
  grams?: number;
  photos: File[];
  /** Object URL for the pending row; released when the upload ends. */
  previewUrl: string;
};

export function useEnqueueFoodPhotoScanMutation() {
  const { t } = useI18n();

  return useMutation({
    meta: {
      error: {
        title: t({ en: 'Could not send the photos', pl: 'Nie udało się wysłać zdjęć' }),
      },
    },
    mutationKey: enqueueMutationKey,
    mutationFn: ({ barcode, barcodeOwnerAction, date, grams, photos }: EnqueueVariables) => {
      const formData = new FormData();
      formData.set('values', JSON.stringify({ barcode, barcodeOwnerAction, date, grams }));
      for (const photo of photos) formData.append('photos', photo);
      return enqueueFoodPhotoScan({ data: formData });
    },
    onMutate: ({ draftId }, context) => {
      setFoodDraftSending(draftId, true);
      // A draft restored earlier is still cached, and would be offered while it uploads.
      context.client.setQueriesData({ queryKey: foodDraftKey }, null);
    },
    // Offers the draft again, because the form is already closed.
    onError: (_error, { draftId }, _onMutateResult, context) => {
      setFoodDraftSending(draftId, false);
      return context.client.invalidateQueries({ queryKey: foodDraftKey });
    },
    // Waiting for the refetch keeps the optimistic row until the server row replaces it.
    onSuccess: (_data, { draftId }, _onMutateResult, context) => {
      deleteFoodDraft(draftId);
      return context.client.invalidateQueries({ queryKey: foodPhotoScansKey });
    },
    onSettled: (_data, _error, variables) => URL.revokeObjectURL(variables.previewUrl),
  });
}

/** Photos still uploading for this day. Mutation state survives leaving the form and refetches. */
export function usePhotoScanUploads(date: string) {
  return useMutationState({
    filters: { mutationKey: enqueueMutationKey, status: 'pending' },
    select: (mutation) => ({
      id: mutation.mutationId,
      ...(mutation.state.variables as EnqueueVariables),
    }),
  }).filter((upload) => upload.date === date);
}

export function useRetryFoodPhotoScanMutation() {
  const { t } = useI18n();

  return useMutation({
    meta: {
      error: { title: t({ en: 'Could not retry', pl: 'Nie udało się ponowić' }) },
      invalidateQueryKey: foodPhotoScansKey,
    },
    mutationFn: (id: string) => retryFoodPhotoScan({ data: { id } }),
  });
}

export function useDeleteFoodPhotoScanMutation() {
  const { t } = useI18n();

  return useMutation({
    meta: {
      error: { title: t({ en: 'Could not delete', pl: 'Nie udało się usunąć' }) },
      invalidateQueryKey: foodPhotoScansKey,
    },
    mutationFn: (id: string) => deleteFoodPhotoScan({ data: { id } }),
  });
}
