import type { CalorieFood } from '../calories.api';
import {
  compareSearchMatches,
  matchFoods,
  matchSearchNames,
  parseSearchQuery,
  type SearchMatch,
  type SearchQuery,
} from '../add/filterFoods';
import { foodProductNames } from '../calorieHelpers';
import type { Locale } from '@/lib/i18n/locale';
import type { RecipeLibraryItem } from '@/pages/recipes/recipes.api';
import { isLoggableIngredient } from '@/pages/recipes/recipeNutrition';

export type FoodSearchResult =
  | { food: CalorieFood; kind: 'food' }
  | { kind: 'recipe'; recipe: RecipeLibraryItem }
  | { kind: 'more'; remaining: number }
  | { kind: 'create'; name: string };

/** Rows shown at first and added by each "Show more", so long lists stay fast to render. */
export const FOOD_SEARCH_PAGE_SIZE = 20;

/** Recipes match only typed text, never fuzzy, because their long names catch loose letters. */
function matchRecipes(recipes: RecipeLibraryItem[], query: SearchQuery) {
  if (query.every((terms) => terms.length === 0)) return [];
  const matches: SearchMatch<FoodSearchResult>[] = [];
  for (const recipe of recipes) {
    if (!recipe.ingredients.some(isLoggableIngredient)) continue;
    const match = matchSearchNames([recipe.name], query, { fuzzy: false });
    if (!match) continue;
    matches.push({
      ...match,
      id: recipe.id,
      item: { kind: 'recipe', recipe },
      label: recipe.name,
      lastLoggedAt: null,
    });
  }
  return matches;
}

/**
 * Builds one option list for the diary search: the first `limit` foods and recipes ranked together
 * by match quality and recent use, "Show more" when more match, then "create" for a typed name.
 * A single list keeps every result reachable with the arrow keys.
 */
export function foodSearchResults(
  foods: CalorieFood[],
  recipes: RecipeLibraryItem[],
  query: string,
  locale: Locale,
  limit: number,
): FoodSearchResult[] {
  const name = query.trim();
  const parsed = parseSearchQuery(query);
  const foodMatches = matchFoods(foods, parsed, locale).map(
    (match): SearchMatch<FoodSearchResult> => ({
      ...match,
      item: { food: match.item, kind: 'food' },
    }),
  );
  const ranked = [...foodMatches, ...matchRecipes(recipes, parsed)].toSorted((first, second) =>
    compareSearchMatches(first, second, locale),
  );
  const remaining = ranked.length - limit;
  return [
    ...ranked.slice(0, limit).map((match) => match.item),
    ...(remaining > 0 ? [{ kind: 'more' as const, remaining }] : []),
    ...(name ? [{ kind: 'create' as const, name }] : []),
  ];
}

export function foodSearchResultKey(result: FoodSearchResult) {
  if (result.kind === 'food') return result.food.id;
  if (result.kind === 'recipe') return result.recipe.id;
  return result.kind;
}

/** Text for the combobox's accessibility and input syncing. */
export function foodSearchResultLabel(result: FoodSearchResult, locale: Locale) {
  if (result.kind === 'food') return foodProductNames(result.food)[locale];
  if (result.kind === 'recipe') return result.recipe.name;
  // Never written to the input: picking "Show more" is canceled.
  return result.kind === 'create' ? result.name : '';
}
