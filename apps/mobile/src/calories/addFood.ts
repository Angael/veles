import type { CalorieFood } from '@/pages/calories/calories.api';
import { useSyncExternalStore } from 'react';
import { queryClient } from '../api/queryClient';
import { foodQueryOptions } from './foods.query';

type AddFoodState = { date: string; foodId: string } | null;

let state: AddFoodState = null;
const listeners = new Set<() => void>();

function set(next: AddFoodState) {
  state = next;
  for (const listener of listeners) listener();
}

/** Opens the "Add food" sheet above any screen: after a search, a scan, or a new product. */
export function openAddFood(food: CalorieFood, date: string) {
  queryClient.setQueryData(foodQueryOptions(food.id).queryKey, food);
  set({ date, foodId: food.id });
}

/** Opens it again with fresh values, e.g. after the product was edited. */
export function reopenAddFood(foodId: string, date: string) {
  set({ date, foodId });
}

export function closeAddFood() {
  set(null);
}

export function useAddFoodState() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
  );
}
