import { isLoggableIngredient } from '@/pages/recipes/recipeNutrition';
import FlameIcon from 'lucide-react-native/icons/flame';
import PencilIcon from 'lucide-react-native/icons/pencil';
import Share2Icon from 'lucide-react-native/icons/share-2';
import { t, toLocalDate } from '../i18n';
import { nav } from '../navigation/navigation';
import { Menu, type MenuItem } from '../ui/Menu';
import type { Recipe } from './recipes.query';
import { shareRecipe } from './shareRecipe';

type RecipeMenuProps = { onClose: () => void; recipe: Recipe | null };

/** Long press on a recipe: the main actions without opening it. */
export function RecipeMenu({ onClose, recipe }: RecipeMenuProps) {
  const items: MenuItem[] = [];
  if (recipe?.ingredients.some(isLoggableIngredient)) {
    items.push({
      icon: FlameIcon,
      label: t({ en: 'Log calories', pl: 'Zapisz kalorie' }),
      onPress: () => nav.open('LogRecipe', { date: toLocalDate(new Date()), recipeId: recipe.id }),
    });
  }
  if (recipe) {
    items.push(
      {
        icon: PencilIcon,
        label: t({ en: 'Edit', pl: 'Edytuj' }),
        onPress: () => nav.open('RecipeForm', { id: recipe.id }),
      },
      {
        icon: Share2Icon,
        label: t({ en: 'Share link', pl: 'Udostępnij link' }),
        onPress: () => shareRecipe(recipe),
      },
    );
  }

  return <Menu items={items} onClose={onClose} open={recipe !== null} title={recipe?.name} />;
}
