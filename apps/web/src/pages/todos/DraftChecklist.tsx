import { Trash2Icon } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { v7 as uuidv7 } from 'uuid';
import { Btn } from '@/components/ui/btn/Btn';
import { SwipeToDelete } from '@/components/ui/swipe-to-delete/SwipeToDelete';
import { ChecklistItemInput, focusField } from './ChecklistItemInput';
import { NewChecklistItem } from './NewChecklistItem';
import { checklistRef } from './checklistRef';
import css from './TodosPage.module.css';
import { useI18n } from '@/lib/i18n/I18nProvider';

/** An unsaved checklist row; the id only keys React rows and focus, the server assigns its own. */
export type DraftItem = { id: string; name: string };

export function newDraftItem(name = ''): DraftItem {
  return { id: uuidv7(), name };
}

/** Splits text note lines into draft rows, matching the server's note to checklist conversion. */
export function linesToDraftItems(content: string) {
  return content
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => newDraftItem(line));
}

/**
 * Local checklist editor for a note that does not exist yet. Enter goes to the next row (adding one
 * on the last row) and Backspace on an empty row removes it, like the saved checklist card, but
 * nothing is sent until submit.
 */
export function DraftChecklist({
  items,
  onItemsChange,
}: {
  items: DraftItem[];
  onItemsChange: (items: DraftItem[]) => void;
}) {
  const { t } = useI18n();
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => checklistRef(listRef.current), []);
  const addRef = useRef<HTMLTextAreaElement>(null);
  const itemField = (id: string | undefined) =>
    id ? listRef.current?.querySelector<HTMLTextAreaElement>(`[data-item-id="${id}"]`) : null;

  /** Moves focus to a neighbor before the row unmounts, so the mobile keyboard stays open. */
  const removeItem = (index: number, direction: 'previous' | 'next' = 'previous') => {
    const previous = items[index - 1];
    const next = items[index + 1];
    if (itemField(items[index]?.id) === document.activeElement) {
      if (direction === 'previous' && previous) focusField(itemField(previous.id), 'end');
      else if (next) focusField(itemField(next.id), 0);
      else focusField(itemField(previous?.id) ?? addRef.current, 'end');
    }
    onItemsChange(items.filter((_, itemIndex) => itemIndex !== index));
  };

  /** Backspace at the start of a row joins its text onto the previous row. */
  const mergeIntoPrevious = (index: number, text: string) => {
    const previous = items[index - 1];
    const field = itemField(previous?.id);
    if (!previous || !field || field.value.length + text.length > 240) return;
    // Set the joined text first: React then sees no change and keeps the caret at the join.
    const caret = field.value.length;
    field.value += text;
    focusField(field, caret);
    onItemsChange(
      items.flatMap((row, rowIndex) => {
        if (rowIndex === index) return [];
        return rowIndex === index - 1 ? [{ ...row, name: field.value }] : [row];
      }),
    );
  };

  return (
    <ul className={css.items} ref={listRef}>
      {items.map((item, index) => (
        <li key={item.id}>
          <SwipeToDelete swipeWhileEditing onDelete={() => removeItem(index)}>
            <div className={css.item}>
              <label>
                <input aria-hidden='true' disabled tabIndex={-1} type='checkbox' />
              </label>
              <ChecklistItemInput
                aria-label={t({ en: 'Checklist item', pl: 'Pozycja listy' })}
                data-draft-body
                data-item-id={item.id}
                name='draft-item'
                defaultValue={item.name}
                onEnter={() => focusField(itemField(items[index + 1]?.id) ?? addRef.current, 'end')}
                onMergeIntoPrevious={
                  index > 0 ? (text) => mergeIntoPrevious(index, text) : undefined
                }
                onRemoveEmpty={(direction) => {
                  removeItem(index, direction);
                }}
                placeholder={t({ en: 'List item', pl: 'Pozycja listy' })}
              />
              <Btn
                aria-label={t({ en: 'Delete item', pl: 'Usuń pozycję' })}
                className={css.deleteItem}
                icon={<Trash2Icon aria-hidden='true' />}
                iconOnly
                onClick={() => removeItem(index)}
                // Keeps focus in the edited row, so the mobile keyboard does not close and reopen.
                onMouseDown={(event) => event.preventDefault()}
                size='sm'
                type='button'
                variant='ghostDanger'
              />
            </div>
          </SwipeToDelete>
        </li>
      ))}
      <NewChecklistItem
        inputRef={addRef}
        onAdd={(name) => onItemsChange([...items, newDraftItem(name)])}
        onPrevious={() => focusField(itemField(items.at(-1)?.id), 'end')}
      />
    </ul>
  );
}
