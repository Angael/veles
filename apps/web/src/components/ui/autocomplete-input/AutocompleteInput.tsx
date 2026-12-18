import { Autocomplete } from '@base-ui/react/autocomplete';
import clsx from 'clsx';
import type { ReactNode } from 'react';
import { type InputSize, TextInput } from '@/components/ui/text-input/TextInput';
import css from './AutocompleteInput.module.css';

/** The extra "show more" option, kept apart from the caller's items. */
const SHOW_MORE: unique symbol = Symbol('show more');

function isShowMore(item: unknown): item is typeof SHOW_MORE {
  return item === SHOW_MORE;
}

type AutocompleteInputProps<Item> = {
  'aria-label'?: string;
  /** Shown in the popup when nothing matches; not announced as a selectable option. */
  empty?: ReactNode;
  itemKey: (item: Item) => string;
  /** Suggestions already filtered and ranked by the caller. */
  items: Item[];
  itemToString: (item: Item) => string;
  onSelect: (item: Item) => void;
  /** Adds a last option with this label that calls `onShowMore`, for lists cut by the caller. */
  showMore?: { label: ReactNode; onShowMore: () => void };
  /** Free text typed by the user; picking a suggestion calls `onSelect` instead. */
  onValueChange: (value: string) => void;
  placeholder?: string;
  renderItem: (item: Item) => ReactNode;
  size?: InputSize;
  /** Content inside the input's right edge, e.g. an icon button. */
  trailing?: ReactNode;
  value: string;
};

/**
 * Free-text input with suggestions. Base UI owns the combobox semantics: arrow keys move the
 * active option, Enter picks it, Escape closes the popup. The text may stay a custom value.
 * Enter never submits the surrounding form.
 */
export function AutocompleteInput<Item>({
  empty,
  itemKey,
  items,
  itemToString,
  onSelect,
  onValueChange,
  placeholder,
  renderItem,
  showMore,
  size = 'md',
  trailing,
  value,
  ...props
}: AutocompleteInputProps<Item>) {
  const options: (Item | typeof SHOW_MORE)[] = showMore ? [...items, SHOW_MORE] : items;
  return (
    <Autocomplete.Root
      filter={null}
      itemToStringValue={(item) => (isShowMore(item) ? '' : itemToString(item))}
      items={options}
      onValueChange={(next, details) => {
        if (details.reason !== 'item-press') onValueChange(next);
      }}
      value={value}
    >
      <Autocomplete.Input
        aria-label={props['aria-label']}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.preventDefault();
        }}
        placeholder={placeholder}
        render={<TextInput hideAutofillBar size={size} trailing={trailing} />}
      />
      <Autocomplete.Portal>
        <Autocomplete.Positioner className={css.positioner} sideOffset={6}>
          <Autocomplete.Popup className={css.popup}>
            {empty ? <Autocomplete.Empty className={css.empty}>{empty}</Autocomplete.Empty> : null}
            <Autocomplete.List className={css.list}>
              {(item: Item | typeof SHOW_MORE) =>
                isShowMore(item) ? (
                  <Autocomplete.Item
                    className={clsx(css.item, css.showMore)}
                    key='show-more'
                    // Grows the list in place instead of picking: no input fill, no closing.
                    onClick={(event) => {
                      event.preventBaseUIHandler();
                      showMore?.onShowMore();
                    }}
                    onMouseUp={(event) => event.preventBaseUIHandler()}
                    value={item}
                  >
                    {showMore?.label}
                  </Autocomplete.Item>
                ) : (
                  <Autocomplete.Item
                    className={css.item}
                    key={itemKey(item)}
                    onClick={() => onSelect(item)}
                    value={item}
                  >
                    {renderItem(item)}
                  </Autocomplete.Item>
                )
              }
            </Autocomplete.List>
          </Autocomplete.Popup>
        </Autocomplete.Positioner>
      </Autocomplete.Portal>
    </Autocomplete.Root>
  );
}
