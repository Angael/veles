import type { Localized } from '@/lib/i18n/locale';
import type { ExtraNutrient } from '@/lib/nutrition';

/** Lowercase macro names, in display order: protein, fat, carbs. */
export const MACRO_LABELS = {
  protein: { en: 'protein', pl: 'białko' },
  fat: { en: 'fat', pl: 'tłuszcz' },
  carbs: { en: 'carbs', pl: 'węglowodany' },
} as const satisfies Record<'protein' | 'fat' | 'carbs', Localized>;

/** Extra nutrient names for labels and goals, in display order: salt, saturated fat, fiber. */
export const EXTRA_NUTRIENT_LABELS = {
  salt: { en: 'Salt', pl: 'Sól' },
  saturatedFat: { en: 'Saturated fat', pl: 'Tłuszcze nasycone' },
  fiber: { en: 'Fiber', pl: 'Błonnik' },
} as const satisfies Record<ExtraNutrient, Localized>;

/** Lowercase short names for compact rows beside the macros. */
export const EXTRA_NUTRIENT_SHORT_LABELS = {
  salt: { en: 'salt', pl: 'sól' },
  saturatedFat: { en: 'sat. fat', pl: 'nasycone' },
  fiber: { en: 'fiber', pl: 'błonnik' },
} as const satisfies Record<ExtraNutrient, Localized>;

/** Salt matters in tenths of a gram (daily limit ~5 g); the others show whole grams like macros. */
export const EXTRA_NUTRIENT_FRACTION_DIGITS = {
  salt: 1,
  saturatedFat: 0,
  fiber: 0,
} as const satisfies Record<ExtraNutrient, number>;
