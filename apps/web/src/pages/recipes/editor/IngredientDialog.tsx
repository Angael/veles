import { BarcodeIcon } from 'lucide-react';
import { useState } from 'react';
import type { CalorieFood } from '@/pages/calories/calories.api';
import { foodProductNames } from '@/pages/calories/calorieHelpers';
import { searchFoods } from '@/pages/calories/add/filterFoods';
import { AutocompleteInput } from '@/components/ui/autocomplete-input/AutocompleteInput';
import { Btn } from '@/components/ui/btn/Btn';
import {
  DialogActions,
  DialogClose,
  DialogPopup,
  DialogRoot,
  DialogTitle,
} from '@/components/ui/dialog/Dialog';
import { ScrubCell } from '@/components/ui/scrub/ScrubCell';
import { IngredientScanDialog } from './IngredientScanDialog';
import type { IngredientDraft } from './recipeDraft';
import css from './IngredientDialog.module.css';
import { useI18n } from '@/lib/i18n/I18nProvider';

/** Suggestions shown at first and added by each "Show more". */
const SUGGESTIONS_PAGE_SIZE = 8;
/** Slow drags move by 1 g, faster ones by 5, 10 and 50 g. */
const GRAM_TIERS = [
  { from: 0, step: 1 },
  { from: 0.3, step: 5 },
  { from: 0.65, step: 10 },
  { from: 1.1, step: 50 },
];

const parseGrams = (text: string) => {
  const value = Number(text.trim().replace(',', '.'));
  return text.trim() && Number.isFinite(value) && value >= 0 ? Math.round(value) : null;
};

type Props = {
  foods: CalorieFood[];
  /** The ingredient being edited; null keeps the dialog closed. */
  ingredient: IngredientDraft | null;
  onChange: (ingredient: IngredientDraft) => void;
  onClose: () => void;
};

/** Edits one ingredient live: search or scan a product to link it, or keep typed text as custom. */
export function IngredientDialog({ foods, ingredient, onChange, onClose }: Props) {
  const { formatWhole, locale, t } = useI18n();
  const [scanning, setScanning] = useState(false);
  const [suggestionLimit, setSuggestionLimit] = useState(SUGGESTIONS_PAGE_SIZE);
  const matches = ingredient ? searchFoods(foods, ingredient.name, locale) : [];
  const remaining = matches.length - suggestionLimit;
  const productName = (food: CalorieFood) => t(foodProductNames(food));

  function link(food: CalorieFood) {
    if (!ingredient) return;
    onChange({
      ...ingredient,
      grams: ingredient.grams ?? food.productSizeGrams ?? 100,
      name: productName(food),
      productId: food.id,
    });
  }

  return (
    <DialogRoot
      onOpenChange={(open) => {
        if (open) return;
        setSuggestionLimit(SUGGESTIONS_PAGE_SIZE);
        onClose();
      }}
      open={ingredient !== null}
    >
      <DialogPopup>
        <DialogTitle>{t({ en: 'Ingredient', pl: 'Składnik' })}</DialogTitle>
        {ingredient ? (
          <div className={css.fields}>
            <AutocompleteInput
              aria-label={t({ en: 'Ingredient', pl: 'Składnik' })}
              empty={t({
                en: 'No product found. The text stays a custom ingredient.',
                pl: 'Nie znaleziono produktu. Tekst zostanie własnym składnikiem.',
              })}
              itemKey={(food) => food.id}
              items={matches.slice(0, suggestionLimit)}
              itemToString={productName}
              onSelect={link}
              onValueChange={(name) => {
                setSuggestionLimit(SUGGESTIONS_PAGE_SIZE);
                onChange({ ...ingredient, name, productId: null });
              }}
              placeholder={t({ en: 'Search a product or type', pl: 'Szukaj produktu lub wpisz' })}
              renderItem={(food) => (
                <span className={css.suggestion}>
                  <span>{productName(food)}</span>
                  <small>{formatWhole(food.kcalPer100g)} kcal / 100 g</small>
                </span>
              )}
              showMore={
                remaining > 0
                  ? {
                      label: t({
                        en: `Show more products (${formatWhole(remaining)} left)`,
                        pl: `Pokaż więcej produktów (pozostało: ${formatWhole(remaining)})`,
                      }),
                      onShowMore: () =>
                        setSuggestionLimit((limit) => limit + SUGGESTIONS_PAGE_SIZE),
                    }
                  : undefined
              }
              trailing={
                <Btn
                  aria-label={t({ en: 'Scan barcode', pl: 'Skanuj kod kreskowy' })}
                  icon={<BarcodeIcon aria-hidden='true' />}
                  iconOnly
                  onClick={() => setScanning(true)}
                  size='sm'
                  type='button'
                  variant='ghost'
                />
              }
              value={ingredient.name}
            />
            <div className={css.grams}>
              <ScrubCell
                aria-label={t({ en: 'Grams', pl: 'Gramy' })}
                format={(grams) => formatWhole(grams, { useGrouping: false })}
                max={20000}
                onChange={(grams) => onChange({ ...ingredient, grams: grams || null })}
                parse={parseGrams}
                placeholder={null}
                tiers={GRAM_TIERS}
                unit='g'
                value={ingredient.grams}
              />
            </div>
          </div>
        ) : null}
        <DialogActions>
          <DialogClose render={<Btn type='button' variant='main' />}>
            {t({ en: 'Done', pl: 'Gotowe' })}
          </DialogClose>
        </DialogActions>
        <IngredientScanDialog
          onFound={(food) => {
            setScanning(false);
            link(food);
          }}
          onOpenChange={setScanning}
          open={scanning}
        />
      </DialogPopup>
    </DialogRoot>
  );
}
