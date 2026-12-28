import type { ApiOutput } from '../api/callApi';
import { newId } from '../newId';

/** One line of the recipe form; without a product it has no kcal. */
export type IngredientDraft = {
  /** Came from a diary entry without a product; the form asks to find one. */
  fromLog?: boolean;
  grams: number | null;
  key: string;
  name: string;
  productId: string | null;
};

export function newIngredient(): IngredientDraft {
  return { grams: null, key: newId(), name: '', productId: null };
}

/**
 * Ingredients from the selected diary entries. Entries of one product become one ingredient with
 * the sum of their grams. Entries without a product stay apart: the same name proves nothing.
 */
export function ingredientsFromLogs(logs: ApiOutput<'getRecipeSourceLogs'>) {
  const ingredients: IngredientDraft[] = [];
  for (const { grams, name, productId } of logs) {
    const same = productId ? ingredients.find((item) => item.productId === productId) : undefined;
    if (same)
      same.grams = same.grams === null && grams === null ? null : (same.grams ?? 0) + (grams ?? 0);
    else ingredients.push({ fromLog: !productId, grams, key: newId(), name, productId });
  }
  return ingredients;
}
