import { ingredientLine } from '@/pages/recipes/detail/ingredientLine';
import { useQuery } from '@tanstack/react-query';
import FileTextIcon from 'lucide-react-native/icons/file-text';
import ListChecksIcon from 'lucide-react-native/icons/list-checks';
import NotebookPenIcon from 'lucide-react-native/icons/notebook-pen';
import PlusIcon from 'lucide-react-native/icons/plus';
import { useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { formatNumber, formatWhole, t } from '../i18n';
import { nav } from '../navigation/navigation';
import { notesQueryOptions } from '../notes/notes.query';
import { Btn } from '../ui/Btn';
import { Menu } from '../ui/Menu';
import { type Recipe, useAddRecipeToNoteMutation } from './recipes.query';

type AddToNoteProps = { portions: number; recipe: Recipe; style?: StyleProp<ViewStyle> };

/** Adds the ingredients of the picked portions to an own or shared note, or to a new checklist. */
export function AddToNote({ portions, recipe, style }: AddToNoteProps) {
  const [open, setOpen] = useState(false);
  // Loaded with the page, so the list is ready when the sheet opens.
  const notes = useQuery({ ...notesQueryOptions, refetchInterval: false }).data ?? [];
  const mutation = useAddRecipeToNoteMutation();
  const { ingredients } = recipe;
  if (ingredients.length === 0) return null;

  function add(noteId: string | null) {
    const scale = portions / recipe.portions;
    mutation.mutate(
      {
        items: ingredients.map((ingredient) => ingredientLine(ingredient, scale, formatWhole)),
        noteId,
        title: t({ en: 'Shopping list', pl: 'Lista zakupów' }),
      },
      { onSuccess: ({ id }) => nav.open('Note', { id }) },
    );
  }

  return (
    <>
      <Btn
        icon={NotebookPenIcon}
        loading={mutation.isPending}
        onPress={() => setOpen(true)}
        style={style}
        variant='outline'
      >
        {t({ en: 'Add to notes', pl: 'Dodaj do notatek' })}
      </Btn>
      <Menu
        items={[
          {
            description: t({
              en: `${ingredients.length} ingredients for ${formatNumber(portions)} portions`,
              pl: `Składniki: ${ingredients.length}, porcje: ${formatNumber(portions)}`,
            }),
            icon: PlusIcon,
            key: 'new',
            label: t({ en: 'New shopping list', pl: 'Nowa lista zakupów' }),
            onPress: () => add(null),
          },
          ...notes.map((note) => ({
            description: note.isOwned
              ? undefined
              : t({ en: `from ${note.ownerName}`, pl: `od: ${note.ownerName}` }),
            icon: note.type === 'shopping_list' ? ListChecksIcon : FileTextIcon,
            key: note.id,
            label: note.title,
            onPress: () => add(note.id),
          })),
        ]}
        onClose={() => setOpen(false)}
        open={open}
        title={t({ en: 'Add ingredients to a note', pl: 'Dodaj składniki do notatki' })}
      />
    </>
  );
}
