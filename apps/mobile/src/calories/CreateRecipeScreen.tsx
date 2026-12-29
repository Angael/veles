import { useQuery } from '@tanstack/react-query';
import { callApi } from '../api/callApi';
import { t } from '../i18n';
import { nav, type ScreenProps } from '../navigation/navigation';
import { emptyRecipe, RecipeForm } from '../recipes/RecipeForm';
import { Screen } from '../ui/Screen';
import { LoadState } from '../ui/States';
import { ingredientsFromLogs } from './ingredients';

/** Makes a recipe from diary entries that were eaten together. */
export function CreateRecipeScreen({ route }: ScreenProps<'CreateRecipe'>) {
  const ids = route.params.logIds;
  const { data, error, refetch } = useQuery({
    // New entries must not replace what the user already changed in the form.
    gcTime: 0,
    queryFn: () => callApi('getRecipeSourceLogs', { ids }),
    queryKey: ['recipe-source-logs', ids],
    staleTime: Number.POSITIVE_INFINITY,
  });

  return (
    <Screen title={t({ en: 'New recipe', pl: 'Nowy przepis' })}>
      {data ? (
        <RecipeForm
          initial={{ ...emptyRecipe, ingredients: ingredientsFromLogs(data) }}
          onSaved={(id) => nav.replace('Recipe', { id })}
        />
      ) : (
        <LoadState error={error} onRetry={refetch} />
      )}
    </Screen>
  );
}
