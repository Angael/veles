import { Trash2Icon } from 'lucide-react';
import { memo, type RefObject } from 'react';
import { Btn } from '@/components/ui/btn/Btn';
import { SwipeToDelete } from '@/components/ui/swipe-to-delete/SwipeToDelete';
import { ChecklistItemInput, focusField } from './ChecklistItemInput';
import { useListItemsCollection } from './listItems.collection';
import css from './TodosPage.module.css';
import { useI18n } from '@/lib/i18n/I18nProvider';

function itemField(id?: string) {
  return id ? document.querySelector<HTMLTextAreaElement>(`[data-item-id="${id}"]`) : null;
}

// Primitive props keep unchanged rows out of React even when a live query replaces its objects.
export const CheckedNoteItem = memo(function CheckedNoteItem({
  id,
  name,
  checked,
  match,
  previous,
  next,
  addRef,
}: {
  id: string;
  name: string;
  checked: boolean;
  match: boolean;
  previous?: string;
  next?: string;
  addRef: RefObject<HTMLTextAreaElement | null>;
}) {
  const { t } = useI18n();
  const listItems = useListItemsCollection();

  /** Skip the blur write on a removed row and keep the keyboard up on the nearest neighbor. */
  function onRemove(direction: 'previous' | 'next' = 'previous') {
    const field = itemField(id);
    field?.setAttribute('data-removed', '');
    if (field === document.activeElement) {
      if (direction === 'previous' && previous) focusField(itemField(previous), 'end');
      else if (next) focusField(itemField(next), 0);
      else focusField(itemField(previous) ?? addRef.current, 'end');
    }
    listItems.delete(id);
  }

  function merge(text: string) {
    const field = itemField(previous);
    if (!previous || !field || field.value.length + text.length > 240) return;
    itemField(id)?.setAttribute('data-removed', '');
    const caret = field.value.length;
    field.value += text;
    focusField(field, caret);
    listItems.update(previous, (draft) => {
      draft.name = field.value.trim();
    });
    listItems.delete(id);
  }

  function onToggle(keyboard: boolean) {
    if (keyboard) {
      const neighbor = itemField(next ?? previous)
        ?.closest('li')
        ?.querySelector('input');
      (neighbor ?? addRef.current)?.focus();
    }
    listItems.update(id, (draft) => {
      draft.checked = !checked;
    });
  }
  return (
    <li data-row={id}>
      <SwipeToDelete swipeWhileEditing onDelete={onRemove}>
        <div className={css.item} data-match={match}>
          <label>
            <input
              aria-label={
                checked
                  ? t(
                      name
                        ? {
                            en: `Mark ${name} as incomplete`,
                            pl: `Oznacz ${name} jako niezrobione`,
                          }
                        : { en: 'Mark item as incomplete', pl: 'Oznacz pozycję jako niezrobioną' },
                    )
                  : t(
                      name
                        ? {
                            en: `Mark ${name} as complete`,
                            pl: `Oznacz ${name} jako zrobione`,
                          }
                        : { en: 'Mark item as complete', pl: 'Oznacz pozycję jako zrobioną' },
                    )
              }
              checked={checked}
              onChange={(event) => onToggle(event.currentTarget.matches(':focus-visible'))}
              type='checkbox'
            />
          </label>
          <ChecklistItemInput
            aria-label={t({ en: 'Checklist item', pl: 'Pozycja listy' })}
            className={checked ? css.done : undefined}
            data-item-id={id}
            defaultValue={name}
            onBlur={(event) => {
              if (event.currentTarget.hasAttribute('data-removed')) return;
              const value = event.currentTarget.value.trim();
              if (value !== name) {
                listItems.update(id, (draft) => {
                  draft.name = value;
                });
              }
            }}
            onEnter={() => focusField(itemField(next) ?? addRef.current, 'end')}
            onMergeIntoPrevious={previous ? merge : undefined}
            onRemoveEmpty={onRemove}
            placeholder={t({ en: 'New item', pl: 'Nowa pozycja' })}
          />
          <Btn
            aria-label={t(
              name
                ? { en: `Delete ${name}`, pl: `Usuń: ${name}` }
                : { en: 'Delete item', pl: 'Usuń pozycję' },
            )}
            className={css.deleteItem}
            icon={<Trash2Icon aria-hidden='true' />}
            iconOnly
            onClick={() => onRemove()}
            // Keeps focus in the edited item, so the mobile keyboard does not close and reopen.
            onMouseDown={(event) => event.preventDefault()}
            size='sm'
            type='button'
            variant='ghostDanger'
          />
        </div>
      </SwipeToDelete>
    </li>
  );
});
