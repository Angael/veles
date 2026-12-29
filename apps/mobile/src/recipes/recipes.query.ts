import type { RecipeLibraryItem } from '@/pages/recipes/recipes.api';
import { type QueryClient, useMutation } from '@tanstack/react-query';
import { type ApiInput, callApi } from '../api/callApi';
import { recipesQueryOptions } from '../calories/foods.query';
import { t } from '../i18n';
import { listItemsKey, notesKey } from '../notes/notes.query';

export type Recipe = RecipeLibraryItem;

/** Creates a recipe, or replaces the one with `recipeId`. */
export function useSaveRecipeMutation() {
  return useMutation({
    mutationFn: ({ form, recipeId }: { form: FormData; recipeId?: string }) =>
      callApi(recipeId ? 'updateRecipe' : 'createRecipe', form),
    // The recipe opens next, so wait until the list has its new version.
    onSuccess: (_data, _variables, _context, { client }) =>
      client.invalidateQueries({ queryKey: recipesQueryOptions.queryKey }),
  });
}

function setRating(client: QueryClient, id: string, rating: number | null) {
  client.setQueryData(recipesQueryOptions.queryKey, (recipes) =>
    recipes?.map((recipe) => (recipe.id === id ? { ...recipe, rating } : recipe)),
  );
}

/** Saves the rating; the stars change at once and go back if the server refuses. */
export function useRateRecipeMutation() {
  return useMutation({
    meta: { error: t({ en: 'Could not save the rating', pl: 'Nie udało się zapisać oceny' }) },
    mutationFn: ({ id, rating }: { id: string; previous: number | null; rating: number }) =>
      callApi('updateRecipeRating', { id, rating }),
    onMutate: async ({ id, rating }, { client }) => {
      await client.cancelQueries({ queryKey: recipesQueryOptions.queryKey });
      setRating(client, id, rating);
    },
    onError: (_error, { id, previous }, _context, { client }) => setRating(client, id, previous),
  });
}

/** Adds ingredient lines to a note, or to a new checklist when `noteId` is null. */
export function useAddRecipeToNoteMutation() {
  return useMutation({
    meta: {
      error: t({ en: 'Could not add to the note', pl: 'Nie udało się dodać do notatki' }),
      success: t({ en: 'Added to the note', pl: 'Dodano do notatki' }),
    },
    mutationFn: (data: ApiInput<'addRecipeToNote'>) => callApi('addRecipeToNote', data),
    // The note opens next.
    onSuccess: (_data, _variables, _context, { client }) =>
      Promise.all([
        client.invalidateQueries({ queryKey: notesKey }),
        client.invalidateQueries({ queryKey: listItemsKey }),
      ]),
  });
}
