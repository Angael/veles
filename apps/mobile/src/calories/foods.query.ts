import { queryOptions, useMutation } from '@tanstack/react-query';
import { callApi } from '../api/callApi';
import { t, toLocalDate } from '../i18n';
import { calorieDashboardKey } from './dashboard.query';
import { toFoodForm } from './foodForm';
import type { ImageChange } from './foodLogs.query';
import type { BarcodeOwnerAction, FoodUnit } from './types';

const foodKey = ['calorie-food'] as const;

/** Under the dashboard key, because each new log changes the "last used" order of the search. */
export const foodsQueryOptions = queryOptions({
  queryFn: () => callApi('getFoodProducts', undefined),
  queryKey: [...calorieDashboardKey, 'foods'],
  staleTime: 30_000,
});

export function foodQueryOptions(id: string) {
  return queryOptions({
    queryFn: () => callApi('getFoodProduct', { id }),
    queryKey: [...foodKey, id],
    staleTime: 30_000,
  });
}

const recipesKey = ['recipes'] as const;

export const recipesQueryOptions = queryOptions({
  queryFn: () => callApi('getRecipeLibrary', undefined),
  queryKey: recipesKey,
  staleTime: 30_000,
});

export function useCreateRecipeMutation() {
  return useMutation({
    meta: {
      invalidate: [recipesKey],
      success: t({ en: 'Recipe created', pl: 'Utworzono przepis' }),
    },
    mutationFn: (form: FormData) => callApi('createRecipe', form),
  });
}

export type FoodValues = {
  barcode?: string;
  carbsPer100g?: number;
  fatPer100g?: number;
  fiberPer100g?: number;
  image: ImageChange;
  kcalPer100g: number;
  name: string;
  productSizeGrams?: number;
  proteinPer100g?: number;
  saltPer100g?: number;
  saturatedFatPer100g?: number;
  unit: FoodUnit;
};

const invalidate = [foodKey, calorieDashboardKey];

export function useCreateFoodMutation() {
  return useMutation({
    meta: { invalidate },
    mutationFn: ({ image, ...values }: FoodValues & { barcodeOwnerAction?: BarcodeOwnerAction }) =>
      callApi('createFoodProduct', toFoodForm(values, image)),
  });
}

export function useUpdateFoodMutation() {
  return useMutation({
    meta: { invalidate, success: t({ en: 'Saved', pl: 'Zapisano' }) },
    mutationFn: ({ image, ...values }: FoodValues & { id: string }) =>
      callApi(
        'updateFoodProduct',
        toFoodForm({ ...values, today: toLocalDate(new Date()) }, image),
      ),
  });
}

export function useLookupBarcodeMutation() {
  return useMutation({
    mutationFn: (barcode: string) => callApi('lookupFoodByBarcode', { barcode }),
    onSuccess: (result, _barcode, _context, { client }) => {
      if (result.status !== 'found') return;
      client.setQueryData(foodQueryOptions(result.food.id).queryKey, result.food);
      // An unknown barcode can add a product from a public database to the catalog.
      void client.invalidateQueries({ queryKey: foodsQueryOptions.queryKey });
    },
  });
}
