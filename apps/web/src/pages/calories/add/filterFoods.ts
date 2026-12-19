import { foodProductNames } from '../calorieHelpers';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/locale';

/** The fields food search reads; the app passes `CalorieFood`, the agent MCP its own rows. */
type SearchableFood = {
  id: string;
  name: string;
  namePl: string | null;
  lastLoggedAt?: string | null;
};

/**
 * Match quality, lower is better. A whole word beats a longer word that only starts with the
 * term, so "maka" ranks "Mąka pszenna" above "Makaron".
 */
const MatchTier = {
  Exact: 0,
  LeadingWord: 1,
  Prefix: 2,
  Word: 3,
  WordPrefix: 4,
  Substring: 5,
  Fuzzy: 6,
} as const;
type MatchTier = (typeof MatchTier)[keyof typeof MatchTier];

/** One query term; `accented` is set only when the user typed diacritics. */
type QueryTerm = { accented: string | null; normalized: string };

/** `|` alternatives of space-separated terms; `[[]]` matches everything. */
export type SearchQuery = QueryTerm[][];

/** How well a name matched. `accentMisses` counts typed diacritics the name lacks. */
type NameMatch = { accentMisses: number; tier: MatchTier };

/** A ranked search candidate; sort with `compareSearchMatches`. */
export type SearchMatch<Item> = NameMatch & {
  id: string;
  item: Item;
  label: string;
  lastLoggedAt: string | null;
};

/** Search options; the app picker keeps fuzzy matching, agents turn it off to avoid noise. */
type SearchOptions = { fuzzy?: boolean };

/** Lowercases and drops diacritics, so "zolty" finds "żółty". `ł` has no decomposed form. */
function normalizeSearchText(value: string) {
  return value.toLocaleLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ł', 'l');
}

export function parseSearchQuery(query: string): SearchQuery {
  const alternatives = query
    .toLocaleLowerCase()
    .normalize('NFC')
    .split('|')
    .map((alternative) => alternative.trim())
    .filter(Boolean)
    .map((alternative) =>
      alternative.split(/\s+/).map((term) => {
        const normalized = normalizeSearchText(term);
        return { accented: normalized === term ? null : term, normalized };
      }),
    );
  return alternatives.length ? alternatives : [[]];
}

/** Checks that the term's characters appear in order; this also covers plain substrings. */
function fuzzyTermMatches(value: string, term: string) {
  let valueIndex = 0;
  for (const character of term) {
    const matchIndex = value.indexOf(character, valueIndex);
    if (matchIndex < 0) return false;
    valueIndex = matchIndex + 1;
  }
  return true;
}

function isWordCharacter(character: string | undefined) {
  return character !== undefined && /[\p{L}\p{N}]/u.test(character);
}

/** Grades every occurrence of the term by its word boundaries and keeps the best one. */
function termTier(value: string, term: string, fuzzy: boolean): MatchTier | null {
  if (value === term) return MatchTier.Exact;
  let best: MatchTier | null = null;
  for (let index = value.indexOf(term); index >= 0; index = value.indexOf(term, index + 1)) {
    const startsWord = !isWordCharacter(value[index - 1]);
    const endsWord = !isWordCharacter(value[index + term.length]);
    let tier: MatchTier = MatchTier.Substring;
    if (index === 0) tier = endsWord ? MatchTier.LeadingWord : MatchTier.Prefix;
    else if (startsWord) tier = endsWord ? MatchTier.Word : MatchTier.WordPrefix;
    if (best === null || tier < best) best = tier;
  }
  if (best !== null) return best;
  return fuzzy && fuzzyTermMatches(value, term) ? MatchTier.Fuzzy : null;
}

/** Scores one name by its weakest term, so every term must match. */
function nameMatch(name: string, terms: QueryTerm[], fuzzy: boolean): NameMatch | null {
  const value = normalizeSearchText(name);
  const accentedValue = name.toLocaleLowerCase().normalize('NFC');
  let tier: MatchTier = MatchTier.Exact;
  let accentMisses = 0;
  for (const term of terms) {
    const termMatch = termTier(value, term.normalized, fuzzy);
    if (termMatch === null) return null;
    if (termMatch > tier) tier = termMatch;
    if (term.accented && !accentedValue.includes(term.accented)) accentMisses += 1;
  }
  return { accentMisses, tier };
}

function compareNameMatches(first: NameMatch, second: NameMatch) {
  return first.accentMisses - second.accentMisses || first.tier - second.tier;
}

/** Returns the best match across an item's names and all query alternatives. */
export function matchSearchNames(
  names: readonly (string | null)[],
  query: SearchQuery,
  { fuzzy = true }: SearchOptions = {},
): NameMatch | null {
  let best: NameMatch | null = null;
  for (const name of names) {
    if (!name) continue;
    for (const terms of query) {
      const match = nameMatch(name, terms, fuzzy);
      if (match && (best === null || compareNameMatches(match, best) < 0)) best = match;
    }
  }
  return best;
}

/**
 * Orders by typed diacritics first, so "mąk" puts "Mąka" above "Makaron"; then match tier. Recent
 * use only breaks ties inside one tier, so a better match always wins over a recently logged one.
 * Shared by the diary search so recipes and foods mix fairly.
 */
export function compareSearchMatches<Item>(
  first: SearchMatch<Item>,
  second: SearchMatch<Item>,
  locale: Locale,
) {
  return (
    compareNameMatches(first, second) ||
    (second.lastLoggedAt ?? '').localeCompare(first.lastLoggedAt ?? '') ||
    first.label.localeCompare(second.label, locale) ||
    first.id.localeCompare(second.id)
  );
}

/** Finds matching foods with their match quality; sort them with `compareSearchMatches`. */
export function matchFoods<Food extends SearchableFood>(
  foods: Food[],
  query: SearchQuery,
  locale: Locale,
  options: SearchOptions = {},
): SearchMatch<Food>[] {
  const matches: SearchMatch<Food>[] = [];
  for (const food of foods) {
    const match = matchSearchNames([food.name, food.namePl], query, options);
    if (!match) continue;
    matches.push({
      ...match,
      id: food.id,
      item: food,
      label: foodProductNames(food)[locale],
      lastLoggedAt: food.lastLoggedAt ?? null,
    });
  }
  return matches;
}

/**
 * Finds all matching foods, best first; see `compareSearchMatches`. Callers page the result.
 * `a|b` matches either alternative; letters match with or without diacritics.
 */
export function searchFoods<Food extends SearchableFood>(
  foods: Food[],
  query: string,
  locale: Locale = DEFAULT_LOCALE,
  options: SearchOptions = {},
) {
  return matchFoods(foods, parseSearchQuery(query), locale, options)
    .toSorted((first, second) => compareSearchMatches(first, second, locale))
    .map((match) => match.item);
}

/** `searchFoods` capped at `limit` results. */
export function filterFoods<Food extends SearchableFood>(
  foods: Food[],
  query: string,
  limit: number,
  locale: Locale = DEFAULT_LOCALE,
  options: SearchOptions = {},
) {
  return limit > 0 ? searchFoods(foods, query, locale, options).slice(0, limit) : [];
}
