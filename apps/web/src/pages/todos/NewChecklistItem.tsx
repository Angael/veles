import { PlusIcon } from 'lucide-react';
import type { Ref } from 'react';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { ChecklistItemInput } from './ChecklistItemInput';
import css from './TodosPage.module.css';

/** Keep the same field mounted through successive inserts so the keyboard and IME stay open. */
export function NewChecklistItem({
  inputRef,
  onAdd,
  onPrevious,
}: {
  inputRef: Ref<HTMLTextAreaElement>;
  onAdd: (name: string) => void;
  onPrevious: () => void;
}) {
  const { t } = useI18n();
  const placeholder = t({ en: 'New item…', pl: 'Nowa pozycja…' });
  function commit(field: HTMLTextAreaElement) {
    const name = field.value.trim();
    field.value = '';
    if (!name) return;
    onAdd(name);
    if (document.activeElement === field) {
      requestAnimationFrame(() => {
        // The inverse transform still puts the field at its old position on the first frame.
        const reveal = () => {
          if (document.activeElement === field) field.scrollIntoView({ block: 'nearest' });
        };
        const slide = field.closest('li')?.getAnimations()[0];
        if (slide) slide.addEventListener('finish', reveal, { once: true });
        else reveal();
      });
    }
  }
  return (
    <li className={css.newItem}>
      <label className={css.item}>
        <PlusIcon aria-hidden='true' />
        <ChecklistItemInput
          ref={inputRef}
          name='draft-item'
          data-draft-body
          aria-label={placeholder}
          placeholder={placeholder}
          onBlur={(event) => {
            // The draft form reads this field directly. Don't move its submit button under a tap.
            if (event.currentTarget.form && event.relatedTarget instanceof HTMLButtonElement)
              return;
            commit(event.currentTarget);
          }}
          onEnter={commit}
          onRemoveEmpty={(direction) => {
            if (direction === 'previous') onPrevious();
          }}
        />
      </label>
    </li>
  );
}
