import { Input, type InputProps } from '@base-ui/react/input';
import clsx from 'clsx';
import type { ReactNode } from 'react';
import { textFieldEnterKeyHint } from './textFieldEnterKeyHint';
import css from './TextInput.module.css';

export type InputSize = 'sm' | 'md' | 'lg';

type TextInputProps = Omit<InputProps, 'className' | 'size'> & {
  className?: string;
  /**
   * Keeps Chrome's password/card/address bar off the Android keyboard. Chrome ignores
   * `autocomplete` for that bar and skips only search inputs, so this renders `type="search"`
   * but keeps text field behavior: no clear button, Escape keeps the text, same Enter key.
   */
  hideAutofillBar?: boolean;
  /** Visual size matching `Btn` heights; replaces the native character-width `size` attribute. */
  size?: InputSize;
  /** Compact control rendered inside the field's end edge, such as an icon button. */
  trailing?: ReactNode;
};

export function TextInput({
  className,
  hideAutofillBar = false,
  size = 'md',
  trailing,
  ...props
}: TextInputProps) {
  const input = (
    <Input
      className={clsx(
        css.root,
        css[size],
        trailing !== undefined && css.withTrailing,
        hideAutofillBar && css.hideAutofillBar,
        className,
      )}
      data-required={props.required ? '' : undefined}
      {...props}
      {...(hideAutofillBar && {
        onFocus: (event) => {
          if (props.enterKeyHint === undefined) {
            event.currentTarget.enterKeyHint = textFieldEnterKeyHint(event.currentTarget);
          }
          props.onFocus?.(event);
        },
        onKeyDown: (event) => {
          props.onKeyDown?.(event);
          // Browsers clear search inputs on Escape; popups and dialogs still close.
          if (event.key === 'Escape') event.preventDefault();
        },
        type: 'search',
      })}
    />
  );

  if (trailing === undefined) return input;

  return (
    <div className={css.field}>
      {input}
      <div className={css.trailing}>{trailing}</div>
    </div>
  );
}
