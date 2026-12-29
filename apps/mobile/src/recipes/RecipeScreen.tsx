import { useQuery } from '@tanstack/react-query';
import PencilIcon from 'lucide-react-native/icons/pencil';
import Share2Icon from 'lucide-react-native/icons/share-2';
import { useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { recipesQueryOptions } from '../calories/foods.query';
import { t } from '../i18n';
import { nav, type ScreenProps } from '../navigation/navigation';
import { space } from '../theme';
import { Btn } from '../ui/Btn';
import { Screen } from '../ui/Screen';
import { EmptyState, LoadState } from '../ui/States';
import { Txt } from '../ui/Txt';
import { useRefresh } from '../ui/useRefresh';
import { IngredientList } from './IngredientList';
import { PhotoViewer } from './PhotoViewer';
import { RecipeNutrition } from './RecipeNutrition';
import { RecipePhotos, type RecipePhotosHandle } from './RecipePhotos';
import { type Recipe, useRateRecipeMutation } from './recipes.query';
import { shareRecipe } from './shareRecipe';
import { Stars } from './Stars';
import type { PhotoOrigin } from './usePhotoViewer';

export function RecipeScreen({ route }: ScreenProps<'Recipe'>) {
  const { data, error, refetch } = useQuery(recipesQueryOptions);
  const refresh = useRefresh(refetch);
  const recipe = data?.find(({ id }) => id === route.params.id);
  const photos = useRef<RecipePhotosHandle>(null);
  const [viewer, setViewer] = useState<{ index: number; origin: PhotoOrigin } | null>(null);

  return (
    <Screen
      {...refresh}
      actions={recipe ? <RecipeActions recipe={recipe} /> : null}
      floating={
        recipe && viewer ? (
          <PhotoViewer
            images={recipe.images}
            initialIndex={viewer.index}
            onClose={() => setViewer(null)}
            onIndexChange={(index) => photos.current?.show(index)}
            origin={viewer.origin}
          />
        ) : null
      }
      title={t({ en: 'Recipe', pl: 'Przepis' })}
    >
      {recipe ? (
        <>
          {recipe.images.length > 0 ? (
            <RecipePhotos
              images={recipe.images}
              onOpen={(index, origin) => setViewer({ index, origin })}
              ref={photos}
            />
          ) : null}
          {/* An edited recipe starts again with its own portions. */}
          <RecipeDetails key={recipe.portions} recipe={recipe} />
        </>
      ) : null}
      {data && !recipe ? (
        <EmptyState
          text={t({
            en: 'It was deleted or is no longer shared with you.',
            pl: 'Został usunięty albo nie jest już Tobie udostępniony.',
          })}
          title={t({ en: 'Recipe not found', pl: 'Nie znaleziono przepisu' })}
        />
      ) : null}
      {data ? null : <LoadState error={error} onRetry={refetch} />}
    </Screen>
  );
}

function RecipeActions({ recipe }: { recipe: Recipe }) {
  return (
    <>
      <Btn
        icon={Share2Icon}
        label={t({ en: 'Share link', pl: 'Udostępnij link' })}
        onPress={() => shareRecipe(recipe)}
        variant='outline'
      />
      <Btn
        icon={PencilIcon}
        label={t({ en: 'Edit', pl: 'Edytuj' })}
        onPress={() => nav.open('RecipeForm', { id: recipe.id })}
        variant='outline'
      />
    </>
  );
}

function RecipeDetails({ recipe }: { recipe: Recipe }) {
  const [portions, setPortions] = useState(recipe.portions);
  const rate = useRateRecipeMutation();

  return (
    <>
      <Txt accessibilityRole='header' size={26} style={styles.name} tone='strong' weight='700'>
        {recipe.name}
      </Txt>
      <Stars
        onChange={(rating) => {
          if (rating !== recipe.rating) {
            rate.mutate({ id: recipe.id, previous: recipe.rating, rating });
          }
        }}
        value={recipe.rating}
      />
      {recipe.description ? (
        <Txt selectable size={16} style={styles.description} tone='muted'>
          {recipe.description}
        </Txt>
      ) : null}
      <RecipeNutrition onPortionsChange={setPortions} portions={portions} recipe={recipe} />
      <IngredientList recipe={recipe} scale={portions / recipe.portions} />
    </>
  );
}

const styles = StyleSheet.create({
  description: { lineHeight: 25, paddingHorizontal: 4 },
  name: { letterSpacing: -0.6, marginBottom: -space.xs, paddingHorizontal: 4 },
});
