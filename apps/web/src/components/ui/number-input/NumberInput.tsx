import { NumberField, type NumberFieldRootProps } from '@base-ui/react/number-field';
import clsx from 'clsx';
import { useState, type ComponentProps, type Ref } from 'react';
import { flushSync } from 'react-dom';
import { MinusIcon, PlusIcon } from 'lucide-react';
import type { InputSize } from '@/components/ui/text-input/TextInput';
import { textFieldEnterKeyHint } from '@/components/ui/text-input/textFieldEnterKeyHint';
import {
  evaluateArithmeticExpression,
  isArithmeticExpression,
  isArithmeticOperator,
} from './arithmeticExpression';
import css from './NumberInput.module.css';
import { useI18n } from '@/lib/i18n/I18nProvider';

type NumberInputProps = Omit<NumberFieldRootProps, 'className' | 'step'> & {
  className?: string;
  inputClassName?: string;
  inputRef?: Ref<HTMLInputElement>;
  placeholder?: string;
  enterKeyHint?: ComponentProps<'input'>['enterKeyHint'];
  /** Visual size matching `Btn` heights. */
  size?: InputSize;
  /** Stepper amount; also limits typed precision to this step. Defaults to 1 with any precision. */
  stepperStep?: number;
  /** Unit shown right after the value, e.g. `kg`; the value then centers in the field. */
  suffix?: string;
  /** Hides the −/+ buttons for compact fields where values are typed, e.g. a list of rows. */
  steppers?: boolean;
  /** Selects the whole value on focus, so typing replaces a prefilled number. */
  selectOnFocus?: boolean;
};

export function NumberInput({
  className,
  inputClassName,
  inputRef,
  enterKeyHint,
  placeholder,
  selectOnFocus = false,
  size = 'md',
  stepperStep,
  steppers = true,
  suffix,
  onValueChange,
  value,
  ...props
}: NumberInputProps) {
  const { locale, t } = useI18n();
  const decimalSeparator = getDecimalSeparator(locale);
  // Typed arithmetic such as `10*2`; Base UI only accepts plain numbers, so it's held here until committed.
  const [expression, setExpression] = useState<string | null>(null);

  /** Replaces a pending expression with its result so Base UI parses, clamps and commits it like typed input. */
  function commitExpression(input: HTMLInputElement) {
    if (expression === null) {
      return;
    }

    const result = evaluateArithmeticExpression(normalizeDecimalSeparator(expression, '.'));

    // Flush so Base UI's own blur/submit handling already sees the result.
    flushSync(() => {
      if (result === null) {
        setExpression(null);
        return;
      }

      const clamped = Math.min(Math.max(result, props.min ?? -Infinity), props.max ?? Infinity);
      replaceText(input, String(clamped));
    });
  }

  return (
    <NumberField.Root
      allowWheelScrub
      className={clsx(css.root, css[size], className)}
      locale={locale}
      data-required={props.required ? '' : undefined}
      step={stepperStep ?? 'any'}
      onValueChange={(nextValue, eventDetails) => {
        setExpression(null);
        onValueChange?.(snapToStep(nextValue, stepperStep), eventDetails);
      }}
      value={snapToStep(value, stepperStep)}
      {...props}
    >
      <NumberField.Group
        className={clsx(css.group, suffix && css.withSuffix, !steppers && css.noSteppers)}
      >
        {steppers ? (
          <NumberField.Decrement
            aria-label={t({ en: 'Decrease value', pl: 'Zmniejsz wartość' })}
            className={clsx(css.stepper, css.decrement)}
          >
            <MinusIcon aria-hidden='true' size={16} strokeWidth={1.8} />
          </NumberField.Decrement>
        ) : null}

        <NumberField.Input
          autoComplete='off'
          className={clsx(css.input, inputClassName)}
          enterKeyHint={enterKeyHint}
          {...(expression !== null && { value: expression })}
          onBlurCapture={(event) => commitExpression(event.currentTarget)}
          onFocus={(event) => {
            const input = event.currentTarget;
            if (enterKeyHint === undefined) input.enterKeyHint = textFieldEnterKeyHint(input);
            // Base UI and mobile taps place the caret after focus, so select on the next task.
            if (selectOnFocus) setTimeout(() => input.select());
          }}
          onChange={(event) => {
            const input = event.currentTarget;
            input.value = normalizeDecimalSeparator(input.value, decimalSeparator);

            if (isArithmeticExpression(input.value)) {
              event.preventBaseUIHandler();
              setExpression(input.value);
            } else {
              setExpression(null);
            }
          }}
          onKeyDown={(event) => {
            if ((event.key === ',' || event.key === '.') && event.key !== decimalSeparator) {
              event.preventDefault();
              insertText(event.currentTarget, decimalSeparator);
            } else if (isArithmeticOperator(event.key) && !event.ctrlKey && !event.metaKey) {
              // Base UI blocks operator keys, so insert them ourselves.
              event.preventDefault();
              insertText(event.currentTarget, event.key);
            } else if (event.key === 'Enter') {
              commitExpression(event.currentTarget);
            } else if (event.key === 'Escape') {
              // Browsers clear search inputs on Escape; popups and dialogs still close.
              event.preventDefault();
            }
          }}
          onPaste={(event) => {
            const pastedText = event.clipboardData.getData('text/plain');
            const normalizedText = normalizeDecimalSeparator(pastedText, decimalSeparator);

            if (normalizedText !== pastedText || /[-+*/]/.test(normalizedText)) {
              event.preventDefault();
              insertText(event.currentTarget, normalizedText);
            }
          }}
          placeholder={placeholder}
          ref={inputRef}
          // Keeps Chrome's password/card/address bar off the Android keyboard, as `TextInput`'s
          // `hideAutofillBar` does. Screen readers still hear the "Number field" role description.
          type='search'
        />

        {suffix ? (
          <span
            aria-hidden='true'
            className={css.suffix}
            onPointerDown={(event) => {
              // The unit is part of the field, so a tap on it should focus the value.
              const input = event.currentTarget.previousElementSibling;
              if (input instanceof HTMLInputElement) {
                event.preventDefault();
                input.focus();
              }
            }}
          >
            {suffix}
          </span>
        ) : null}

        {steppers ? (
          <NumberField.Increment
            aria-label={t({ en: 'Increase value', pl: 'Zwiększ wartość' })}
            className={clsx(css.stepper, css.increment)}
          >
            <PlusIcon aria-hidden='true' size={16} strokeWidth={1.8} />
          </NumberField.Increment>
        ) : null}
      </NumberField.Group>
    </NumberField.Root>
  );
}

/**
 * Rounds to the step's decimal places. Base UI mirrors the value into a hidden native
 * `<input type="number" step>`, so a value such as `84.15` (imported) or `84.10000000000001`
 * (float drift from stepper taps) fails the browser's step check and blocks form submit.
 */
function snapToStep<Value extends number | null | undefined>(
  value: Value,
  step: number | undefined,
) {
  if (typeof value !== 'number' || step === undefined) {
    return value;
  }

  const decimals = String(step).split('.')[1]?.length ?? 0;
  const factor = 10 ** decimals;

  return Math.round(value * factor) / factor;
}

/** Base UI parses with the app locale, so typed `.` or `,` must match that locale's decimal separator. */
function getDecimalSeparator(locale: string) {
  return (
    new Intl.NumberFormat(locale).formatToParts(0.1).find((part) => part.type === 'decimal')
      ?.value ?? '.'
  );
}

function normalizeDecimalSeparator(value: string, separator: string) {
  return value.replaceAll(/[.,]/g, separator);
}

/** Inserts normalized text at the caret and emits the input event Base UI uses to parse it. */
function insertText(input: HTMLInputElement, text: string) {
  const selectionStart = input.selectionStart ?? input.value.length;
  const selectionEnd = input.selectionEnd ?? selectionStart;

  setText(input, text, selectionStart, selectionEnd);
}

function replaceText(input: HTMLInputElement, text: string) {
  setText(input, text, 0, input.value.length);
}

function setText(input: HTMLInputElement, text: string, start: number, end: number) {
  input.setRangeText(text, start, end, 'end');
  input.dispatchEvent(
    new InputEvent('input', {
      bubbles: true,
      data: text,
      inputType: 'insertText',
    }),
  );
}
