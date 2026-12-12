import type { calorieGoals, foodProducts } from '@veles/db/schema';
import { ClientSafeError } from '@/lib/errors/ClientSafeError';
import { translate } from '@/lib/i18n/getLocale';

export const HUNDREDTHS = 100;

export function toHundredths(value: number): number {
  const scaled = Math.round(value * HUNDREDTHS);

  if (!Number.isSafeInteger(scaled)) {
    throw new ClientSafeError(
      translate({
        en: 'Nutrition values are outside the supported range.',
        pl: 'Wartości odżywcze są poza obsługiwanym zakresem.',
      }),
    );
  }

  return scaled;
}

export function fromHundredths(value: number | null): number | null {
  return value === null ? null : value / HUNDREDTHS;
}

export function optionalHundredths(value: number | null | undefined): number | null {
  return value === null || value === undefined ? null : toHundredths(value);
}

export function toCalorieGoal(goal: typeof calorieGoals.$inferSelect) {
  return {
    id: goal.id,
    date: goal.effectiveDate,
    kcal: goal.kcalLimitHundredths / HUNDREDTHS,
    protein: fromHundredths(goal.proteinLimitHundredths),
    fat: fromHundredths(goal.fatLimitHundredths),
    carbs: fromHundredths(goal.carbsLimitHundredths),
    saturatedFat: fromHundredths(goal.saturatedFatLimitHundredths),
    salt: fromHundredths(goal.saltLimitHundredths),
    fiber: fromHundredths(goal.fiberLimitHundredths),
  };
}

/** Rounds to a whole number; decimals of kcal, macros, and food grams are insignificant. */
export function wholeOrNull(value: number | null | undefined): number | null {
  return value === null || value === undefined ? null : Math.round(value);
}

/**
 * Secondary nutrients tracked beside the macros, in display order. They are shown smaller than
 * the macros, and users can hide them in settings.
 */
export const EXTRA_NUTRIENTS = ['salt', 'saturatedFat', 'fiber'] as const;
export type ExtraNutrient = (typeof EXTRA_NUTRIENTS)[number];
/** Saturated fat, salt, and fiber in grams; null is not tracked. */
export type ExtraNutrients = Record<ExtraNutrient, number | null>;

export const NO_EXTRA_NUTRIENTS: ExtraNutrients = { saturatedFat: null, salt: null, fiber: null };

/** kcal, macros, and extra nutrients in kcal and grams; a null nutrient is not tracked. */
export type Nutrition = ExtraNutrients & {
  kcal: number;
  protein: number | null;
  fat: number | null;
  carbs: number | null;
};

/** Picks the extra nutrients out of any object that has them, e.g. a log or totals. */
export function extraNutrientsOf(
  values: Partial<ExtraNutrients> | null | undefined,
): ExtraNutrients {
  return {
    saturatedFat: values?.saturatedFat ?? null,
    salt: values?.salt ?? null,
    fiber: values?.fiber ?? null,
  };
}

/** Extra nutrients of `grams` of a food from its per-100 g fields (e.g. a `CalorieFood`). */
export function extraNutrientsPer100gAt(
  food: {
    saturatedFatPer100g: number | null;
    saltPer100g: number | null;
    fiberPer100g: number | null;
  },
  grams: number,
): ExtraNutrients {
  const at = (value: number | null) => (value === null ? null : (value * grams) / 100);
  return {
    saturatedFat: at(food.saturatedFatPer100g),
    salt: at(food.saltPer100g),
    fiber: at(food.fiberPer100g),
  };
}

/**
 * Nutrition of `grams` of a food from its values per 100 g. The one scaling rule for previews
 * and logged snapshots, so the kcal shown before saving matches the kcal that gets logged.
 */
export function nutritionForGrams(per100g: Nutrition, grams: number): Nutrition {
  const factor = grams / 100;
  const at = (value: number | null) => (value === null ? null : value * factor);
  return {
    kcal: per100g.kcal * factor,
    protein: at(per100g.protein),
    fat: at(per100g.fat),
    carbs: at(per100g.carbs),
    saturatedFat: at(per100g.saturatedFat),
    salt: at(per100g.salt),
    fiber: at(per100g.fiber),
  };
}

/** A catalog product's stored hundredths as nutrition per 100 g. */
export function productPer100g(product: typeof foodProducts.$inferSelect): Nutrition {
  return {
    kcal: product.kcalPer100gHundredths / HUNDREDTHS,
    protein: fromHundredths(product.proteinPer100gHundredths),
    fat: fromHundredths(product.fatPer100gHundredths),
    carbs: fromHundredths(product.carbsPer100gHundredths),
    saturatedFat: fromHundredths(product.saturatedFatPer100gHundredths),
    salt: fromHundredths(product.saltPer100gHundredths),
    fiber: fromHundredths(product.fiberPer100gHundredths),
  };
}

/** Saturated fat limit as a share of kcal (WHO: under 10%), at 9 kcal per gram. */
const SATURATED_FAT_KCAL_SHARE = 0.1;
/** WHO daily salt maximum in grams. */
const RECOMMENDED_SALT_GRAMS = 5;
/** Dietary guideline fiber target per 1000 kcal. */
const FIBER_GRAMS_PER_1000_KCAL = 14;

/**
 * Common guideline targets for the extra nutrients at a kcal goal: saturated fat and salt are
 * maximums, fiber is a minimum. Whole grams, except salt.
 */
export function recommendedExtraNutrients(kcal: number): ExtraNutrients {
  return {
    saturatedFat: Math.round((kcal * SATURATED_FAT_KCAL_SHARE) / 9),
    salt: RECOMMENDED_SALT_GRAMS,
    fiber: Math.round((kcal / 1000) * FIBER_GRAMS_PER_1000_KCAL),
  };
}
