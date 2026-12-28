import { t } from '../i18n';
import { macroColors } from '../theme';

/** Macros in the order the app always uses: protein, fat, carbs. */
export const MACROS = [
  { color: macroColors.protein, key: 'protein', label: t({ en: 'Protein', pl: 'Białko' }) },
  { color: macroColors.fat, key: 'fat', label: t({ en: 'Fat', pl: 'Tłuszcz' }) },
  { color: macroColors.carbs, key: 'carbs', label: t({ en: 'Carbs', pl: 'Węglowodany' }) },
] as const;
