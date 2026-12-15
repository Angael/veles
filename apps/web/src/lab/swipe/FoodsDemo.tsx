import { Trash2Icon } from 'lucide-react';
import type { ComponentType } from 'react';
import { Btn } from '@/components/ui/btn/Btn';
import { toastManager } from '@/components/ui/toast/toastManager';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { FoodSummary } from '@/pages/calories/FoodSummary';
import { EmptyDemo } from './EmptyDemo';
import type { SwipeListProps } from './swipe';
import { useDeletable } from './useDeletable';
import css from './Swipe.module.css';

const FOODS = [
  { carbs: 4, category: 'dairy', fat: 0, grams: 150, id: 'skyr', kcal: 96, protein: 18 },
  { carbs: 31, category: 'fruit', fat: 0, grams: 135, id: 'banana', kcal: 120, protein: 1 },
  { carbs: 0, category: 'poultry', fat: 5, grams: 180, id: 'chicken', kcal: 297, protein: 56 },
  { carbs: 56, category: 'grain', fat: 1, grams: 200, id: 'rice', kcal: 260, protein: 5 },
  { carbs: 1, category: 'egg', fat: 11, grams: 110, id: 'eggs', kcal: 157, protein: 14 },
  { carbs: 4, category: 'nut', fat: 15, grams: 30, id: 'almonds', kcal: 174, protein: 6 },
] as const;

const FOOD_NAMES = {
  almonds: { en: 'Almonds', pl: 'Migdały' },
  banana: { en: 'Banana', pl: 'Banan' },
  chicken: { en: 'Grilled chicken breast', pl: 'Grillowana pierś z kurczaka' },
  eggs: { en: 'Boiled eggs', pl: 'Jajka na twardo' },
  rice: { en: 'Cooked basmati rice', pl: 'Ugotowany ryż basmati' },
  skyr: { en: 'Natural skyr', pl: 'Skyr naturalny' },
};

/** Copy of the "Logged products" list: swiping either way deletes, tapping still opens. */
export function FoodsDemo({ SwipeList }: { SwipeList: ComponentType<SwipeListProps> }) {
  const { formatWhole, t } = useI18n();
  const { items, remove, restoreAll } = useDeletable(
    FOODS.map((food) => ({ ...food, name: t(FOOD_NAMES[food.id]) })),
  );
  const title = t({ en: 'Logged products', pl: 'Zapisane produkty' });

  return (
    <section className={css.demo}>
      <h2>{title}</h2>
      <SwipeList
        aria-label={title}
        divided
        hintKey='foods'
        rows={items.map((food) => {
          const action = { kind: 'delete' as const, onSwipe: () => remove(food) };
          return {
            content: (
              <FoodSummary
                action={
                  <Btn
                    aria-label={t({ en: `Delete ${food.name}`, pl: `Usuń: ${food.name}` })}
                    icon={<Trash2Icon aria-hidden='true' />}
                    iconOnly
                    onClick={() => remove(food)}
                    size='sm'
                    variant='ghostDanger'
                  />
                }
                carbs={food.carbs}
                category={food.category}
                density='compact'
                fat={food.fat}
                imageUrl={null}
                kcal={food.kcal}
                meta={`${formatWhole(food.grams)} g`}
                name={
                  <button
                    onClick={() =>
                      toastManager.add({
                        title: t({ en: `Opened: ${food.name}`, pl: `Otwarto: ${food.name}` }),
                      })
                    }
                    type='button'
                  >
                    {food.name}
                  </button>
                }
                protein={food.protein}
              />
            ),
            id: food.id,
            left: action,
            right: action,
          };
        })}
      />
      {items.length === 0 ? <EmptyDemo onRestore={restoreAll} /> : null}
    </section>
  );
}
