import { PHOTOS_FORM_FIELD } from '@/lib/storage/imageLimits';
import { useRef, useState } from 'react';
import { StyleSheet, type TextInputInstance, View } from 'react-native';
import type { IngredientDraft } from '../calories/ingredients';
import { IngredientsField } from '../calories/IngredientsField';
import { t } from '../i18n';
import { colors, space } from '../theme';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { ErrorText } from '../ui/ErrorText';
import { Field } from '../ui/Field';
import { NumberField } from '../ui/NumberField';
import { appendPhoto } from '../ui/photos';
import { type FormPhoto, PhotosField } from '../ui/PhotosField';
import { TextField } from '../ui/TextField';
import { Txt } from '../ui/Txt';
import { useDiscardGuard } from '../ui/useDiscardGuard';
import { useSaveRecipeMutation } from './recipes.query';
import { Stars } from './Stars';

const MAX_PHOTOS = 8;

export type RecipeDraft = {
  description: string;
  ingredients: IngredientDraft[];
  name: string;
  photos: FormPhoto[];
  portions: number | null;
  rating: number | null;
};

export const emptyRecipe: RecipeDraft = {
  description: '',
  ingredients: [],
  name: '',
  photos: [],
  portions: 1,
  rating: null,
};

type RecipeFormProps = {
  initial: RecipeDraft;
  /** Called after the recipe is saved, with leaving already allowed. */
  onSaved: (id: string) => void;
  /** The recipe being edited; without it the form creates one. */
  recipeId?: string;
};

/** The form of a new recipe, a recipe from eaten food, and an edited recipe. */
export function RecipeForm({ initial, onSaved, recipeId }: RecipeFormProps) {
  const [draft, setDraft] = useState(initial);
  const description = useRef<TextInputInstance>(null);
  const mutation = useSaveRecipeMutation();
  const { markDirty, markSaved } = useDiscardGuard();

  function change(patch: Partial<RecipeDraft>) {
    markDirty();
    setDraft((current) => ({ ...current, ...patch }));
  }

  function save() {
    mutation.mutate(
      { form: toRecipeFormData(draft, recipeId), recipeId },
      {
        onSuccess: ({ id }) => {
          markSaved();
          onSaved(id);
        },
      },
    );
  }

  const nameLabel = t({ en: 'Name', pl: 'Nazwa' });
  const descriptionLabel = t({ en: 'Description', pl: 'Opis' });
  const portionsLabel = t({ en: 'Portions it makes', pl: 'Liczba porcji' });

  return (
    <Card>
      <Field label={nameLabel} required>
        <TextField
          accessibilityLabel={nameLabel}
          onChangeText={(name) => change({ name })}
          onSubmitEditing={() => description.current?.focus()}
          placeholder={t({
            en: 'Smoky chicken burrito bowl',
            pl: 'Miska burrito z wędzonym kurczakiem',
          })}
          returnKeyType='next'
          submitBehavior='submit'
          value={draft.name}
        />
      </Field>
      <Field label={descriptionLabel}>
        <TextField
          accessibilityLabel={descriptionLabel}
          multiline
          onChangeText={(text) => change({ description: text })}
          placeholder={t({ en: 'Short recipe description', pl: 'Krótki opis przepisu' })}
          ref={description}
          // The page scrolls, not the field.
          scrollEnabled={false}
          value={draft.description}
        />
      </Field>
      <IngredientsField
        ingredients={draft.ingredients}
        onChange={(ingredients) => change({ ingredients })}
      />
      <Field label={portionsLabel}>
        <NumberField
          digits={0}
          label={portionsLabel}
          min={1}
          onChange={(portions) => change({ portions })}
          value={draft.portions}
        />
      </Field>
      <View style={styles.rating}>
        <Txt size={13}>{t({ en: 'Rating', pl: 'Ocena' })}</Txt>
        <View style={styles.stars}>
          <Stars onChange={(rating) => change({ rating })} value={draft.rating} />
          {draft.rating === null ? (
            <Txt size={13} style={styles.noRating}>
              {t({ en: 'No rating', pl: 'Brak oceny' })}
            </Txt>
          ) : (
            <Btn onPress={() => change({ rating: null })} size='sm' variant='ghost'>
              {t({ en: 'Clear', pl: 'Wyczyść' })}
            </Btn>
          )}
        </View>
      </View>
      <PhotosField
        max={MAX_PHOTOS}
        onChange={(photos) => change({ photos })}
        photos={draft.photos}
      />
      {mutation.error ? <ErrorText>{mutation.error.message}</ErrorText> : null}
      <Btn disabled={!draft.name.trim()} loading={mutation.isPending} onPress={save} size='lg'>
        {recipeId ? t({ en: 'Save', pl: 'Zapisz' }) : t({ en: 'Add recipe', pl: 'Dodaj przepis' })}
      </Btn>
    </Card>
  );
}

/** The same form the website sends: a kept photo goes as its id, a new one as a file, in order. */
function toRecipeFormData(draft: RecipeDraft, id: string | undefined) {
  const form = new FormData();
  if (id) form.append('id', id);
  form.append('name', draft.name.trim());
  form.append('description', draft.description.trim());
  form.append(
    'ingredients',
    JSON.stringify(
      draft.ingredients.map(({ grams, name, productId }) => ({ grams, name, productId })),
    ),
  );
  form.append('rating', draft.rating === null ? '' : String(draft.rating));
  form.append('portions', String(draft.portions ?? 1));
  for (const photo of draft.photos) {
    if (photo.id) form.append(PHOTOS_FORM_FIELD, photo.id);
    else appendPhoto(form, PHOTOS_FORM_FIELD, photo);
  }
  return form;
}

const styles = StyleSheet.create({
  noRating: { color: colors.mutedStrong },
  rating: { gap: 0 },
  stars: { alignItems: 'center', flexDirection: 'row', gap: space.sm },
});
