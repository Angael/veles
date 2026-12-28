import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { type ApiOutput, callApi } from '../api/callApi';
import { t } from '../i18n';
import { nav, type ScreenProps } from '../navigation/navigation';
import { space } from '../theme';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { ErrorText } from '../ui/ErrorText';
import { Field } from '../ui/Field';
import { NumberField } from '../ui/NumberField';
import { appendPhoto, type PickedPhoto } from '../ui/photos';
import { PhotosField } from '../ui/PhotosField';
import { Screen } from '../ui/Screen';
import { LoadState } from '../ui/States';
import { TextField } from '../ui/TextField';
import { useDiscardGuard } from '../ui/useDiscardGuard';
import { useCreateRecipeMutation } from './foods.query';
import { ingredientsFromLogs } from './ingredients';
import { IngredientsField } from './IngredientsField';

const MAX_PHOTOS = 8;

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
      {data ? <RecipeForm logs={data} /> : <LoadState error={error} onRetry={refetch} />}
    </Screen>
  );
}

function RecipeForm({ logs }: { logs: ApiOutput<'getRecipeSourceLogs'> }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [ingredients, setIngredients] = useState(() => ingredientsFromLogs(logs));
  const [rating, setRating] = useState<number | null>(null);
  const [portions, setPortions] = useState<number | null>(1);
  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  const mutation = useCreateRecipeMutation();
  const { markDirty, markSaved } = useDiscardGuard();

  /** Wraps a setter, so each change also turns on the unsaved changes question. */
  const edit =
    <Value,>(set: (value: Value) => void) =>
    (value: Value) => {
      markDirty();
      set(value);
    };

  function save() {
    const form = new FormData();
    form.append('name', name.trim());
    form.append('description', description.trim());
    form.append(
      'ingredients',
      JSON.stringify(
        ingredients.map(({ grams, name: text, productId }) => ({ grams, name: text, productId })),
      ),
    );
    form.append('rating', rating === null ? '' : String(rating));
    form.append('portions', String(portions ?? 1));
    for (const photo of photos) appendPhoto(form, 'photos', photo);
    mutation.mutate(form, {
      onSuccess: () => {
        markSaved();
        nav.back();
      },
    });
  }

  const nameLabel = t({ en: 'Name', pl: 'Nazwa' });
  const descriptionLabel = t({ en: 'Description', pl: 'Opis' });
  const ratingLabel = t({ en: 'Rating (1–5)', pl: 'Ocena (1–5)' });
  const portionsLabel = t({ en: 'Portions it makes', pl: 'Liczba porcji' });

  return (
    <Card>
      <Field label={nameLabel} required>
        <TextField
          accessibilityLabel={nameLabel}
          onChangeText={edit(setName)}
          placeholder={t({
            en: 'Smoky chicken burrito bowl',
            pl: 'Miska burrito z wędzonym kurczakiem',
          })}
          value={name}
        />
      </Field>
      <Field label={descriptionLabel}>
        <TextField
          accessibilityLabel={descriptionLabel}
          multiline
          onChangeText={edit(setDescription)}
          placeholder={t({ en: 'Short recipe description', pl: 'Krótki opis przepisu' })}
          value={description}
        />
      </Field>
      <IngredientsField ingredients={ingredients} onChange={edit(setIngredients)} />
      <View style={styles.row}>
        <Field label={ratingLabel} style={styles.cell}>
          <NumberField
            digits={0}
            label={ratingLabel}
            max={5}
            min={1}
            onChange={edit(setRating)}
            value={rating}
          />
        </Field>
        <Field label={portionsLabel} style={styles.cell}>
          <NumberField
            digits={0}
            label={portionsLabel}
            min={1}
            onChange={edit(setPortions)}
            value={portions}
          />
        </Field>
      </View>
      <PhotosField max={MAX_PHOTOS} onChange={edit(setPhotos)} photos={photos} />
      {mutation.error ? <ErrorText>{mutation.error.message}</ErrorText> : null}
      <Btn disabled={!name.trim()} loading={mutation.isPending} onPress={save} size='lg'>
        {t({ en: 'Add recipe', pl: 'Dodaj przepis' })}
      </Btn>
    </Card>
  );
}

const styles = StyleSheet.create({
  cell: { flex: 1 },
  row: { flexDirection: 'row', gap: space.sm },
});
