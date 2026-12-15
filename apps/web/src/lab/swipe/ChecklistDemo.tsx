import { Trash2Icon } from 'lucide-react';
import { type ComponentType, type SyntheticEvent, useState } from 'react';
import { Btn } from '@/components/ui/btn/Btn';
import { Card } from '@/components/ui/card/Card';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { ChecklistItemInput } from '@/pages/todos/ChecklistItemInput';
import todoCss from '@/pages/todos/TodosPage.module.css';
import { EmptyDemo } from './EmptyDemo';
import type { SwipeListProps } from './swipe';
import { useDeletable } from './useDeletable';
import css from './Swipe.module.css';

const TASKS = [
  { id: 'milk', label: { en: 'Buy milk', pl: 'Kupić mleko' } },
  { id: 'dentist', label: { en: 'Book a dentist visit', pl: 'Umówić dentystę' } },
  { id: 'bike', label: { en: 'Pump up the bike tires', pl: 'Napompować opony w rowerze' } },
  {
    id: 'parcel',
    label: {
      en: 'Return the parcel before Friday, the label is in the drawer by the door',
      pl: 'Zwrócić paczkę przed piątkiem, etykieta leży w szufladzie przy drzwiach',
    },
  },
  { id: 'plants', label: { en: 'Water the plants', pl: 'Podlać kwiaty' } },
];

/** While a field is being edited, dragging in it moves the caret or selects text, not the row. */
function keepForEditing(event: SyntheticEvent) {
  if (event.target === document.activeElement) event.stopPropagation();
}

type Props = {
  /** What swiping right does; swiping left always deletes. */
  swipeRight: 'check' | 'delete';
  SwipeList: ComponentType<SwipeListProps>;
};

/** Copy of a checklist note: the names stay editable, so swipes start on text fields. */
export function ChecklistDemo({ swipeRight, SwipeList }: Props) {
  const { t } = useI18n();
  const [checkedIds, setCheckedIds] = useState(['milk']);
  const { items, remove, restoreAll } = useDeletable(
    TASKS.map(({ id, label }) => ({ id, name: t(label) })),
  );
  const title = t({ en: 'This week', pl: 'W tym tygodniu' });

  function toggle(id: string) {
    setCheckedIds((ids) =>
      ids.includes(id) ? ids.filter((checkedId) => checkedId !== id) : [...ids, id],
    );
  }

  return (
    <Card as='section' className={css.demo}>
      <h2>{title}</h2>
      <SwipeList
        aria-label={title}
        rows={items.map((task) => {
          const checked = checkedIds.includes(task.id);
          const deleteAction = { kind: 'delete' as const, onSwipe: () => remove(task) };
          return {
            content: (
              <div className={todoCss.item}>
                <input
                  aria-label={t({ en: `Done: ${task.name}`, pl: `Zrobione: ${task.name}` })}
                  checked={checked}
                  onChange={() => toggle(task.id)}
                  type='checkbox'
                />
                <ChecklistItemInput
                  aria-label={t({ en: 'Checklist item', pl: 'Pozycja listy' })}
                  className={checked ? todoCss.done : undefined}
                  defaultValue={task.name}
                  onEnter={() => undefined}
                  onMouseDownCapture={keepForEditing}
                  onPointerDownCapture={keepForEditing}
                  onRemoveEmpty={() => remove(task)}
                  onTouchStartCapture={keepForEditing}
                />
                <Btn
                  aria-label={t({ en: `Delete ${task.name}`, pl: `Usuń: ${task.name}` })}
                  className={todoCss.deleteItem}
                  icon={<Trash2Icon aria-hidden='true' />}
                  iconOnly
                  onClick={() => remove(task)}
                  size='sm'
                  variant='ghostDanger'
                />
              </div>
            ),
            id: task.id,
            left: deleteAction,
            right:
              swipeRight === 'check'
                ? { kind: 'check', onSwipe: () => toggle(task.id) }
                : deleteAction,
          };
        })}
      />
      {items.length === 0 ? <EmptyDemo onRestore={restoreAll} /> : null}
    </Card>
  );
}
