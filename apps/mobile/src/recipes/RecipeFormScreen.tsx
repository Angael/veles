import { useQuery } from '@tanstack/react-query';
import { callApi } from '../api/callApi';
import { t } from '../i18n';
import { nav, type ScreenProps } from '../navigation/navigation';
import { newId } from '../newId';
import { Screen } from '../ui/Screen';
import { EmptyState, LoadState } from '../ui/States';
import { emptyRecipe, type RecipeDraft, RecipeForm } from './RecipeForm';
import type { Recipe } from './recipes.query';

/** Creates a recipe, or edits an own or shared one. */
export function RecipeFormScreen({ route }: ScreenProps<'RecipeForm'>) {
  const id = route.params?.id;

  return (
    <Screen
      title={
        id
          ? t({ en: 'Edit recipe', pl: 'Edytuj przepis' })
          : t({ en: 'New recipe', pl: 'Nowy przepis' })
      }
    >
      {id ? (
        <EditRecipe id={id} />
      ) : (
        <RecipeForm
          initial={emptyRecipe}
          onSaved={(savedId) => nav.replace('Recipe', { id: savedId })}
        />
      )}
    </Screen>
  );
}

function EditRecipe({ id }: { id: string }) {
  const { data, error, refetch } = useQuery({
    // Always the newest version, and one that stays the same while the form is open.
    gcTime: 0,
    queryFn: () => callApi('getEditableRecipeById', { id }),
    queryKey: ['recipe-editor', id],
    staleTime: Number.POSITIVE_INFINITY,
  });

  if (data) {
    return <RecipeForm initial={toDraft(data)} onSaved={() => nav.back()} recipeId={id} />;
  }
  if (data === null) {
    return (
      <EmptyState
        text={t({
          en: 'It was deleted or is no longer shared with you.',
          pl: 'Został usunięty albo nie jest już Tobie udostępniony.',
        })}
        title={t({ en: 'Recipe not found', pl: 'Nie znaleziono przepisu' })}
      />
    );
  }
  return <LoadState error={error} onRetry={refetch} />;
}

function toDraft(recipe: Recipe): RecipeDraft {
  return {
    description: recipe.description,
    ingredients: recipe.ingredients.map(({ grams, name, productId }) => ({
      grams,
      key: newId(),
      name,
      productId,
    })),
    name: recipe.name,
    photos: recipe.images.map(({ id, url }) => ({ id, uri: url })),
    portions: recipe.portions,
    rating: recipe.rating,
  };
}
