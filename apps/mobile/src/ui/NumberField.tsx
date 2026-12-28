import MinusIcon from 'lucide-react-native/icons/minus';
import PlusIcon from 'lucide-react-native/icons/plus';
import { type Ref, useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, type TextInputInstance, View } from 'react-native';
import {
  evaluateArithmeticExpression,
  isArithmeticExpression,
} from '@/components/ui/number-input/arithmeticExpression';
import { formatNumber, t } from '../i18n';
import { colors, FONT, radius } from '../theme';
import { tick } from './haptics';
import { Txt } from './Txt';

type NumberFieldProps = {
  autoFocus?: boolean;
  /** Decimal places that are kept; food values use 0. */
  digits?: number;
  invalid?: boolean;
  label: string;
  max?: number;
  min?: number;
  onChange: (value: number | null) => void;
  onSubmit?: () => void;
  placeholder?: string;
  ref?: Ref<TextInputInstance>;
  size?: 'md' | 'sm';
  step?: number;
  steppers?: boolean;
  suffix?: string;
  /** Shows a value that was not entered yet, e.g. the last weight, in gray. */
  untouched?: boolean;
  value: number | null;
};

const HOLD_REPEAT_MS = 90;

/**
 * Number field with − and + buttons that repeat while held. Tapping the value selects it, so typing
 * replaces it. It accepts a comma or a dot, and small sums such as `120+35`.
 */
export function NumberField({
  autoFocus,
  digits = 1,
  invalid = false,
  label,
  max = Number.POSITIVE_INFINITY,
  min = 0,
  onChange,
  onSubmit,
  placeholder,
  ref,
  size = 'md',
  step = 1,
  steppers = true,
  suffix,
  untouched = false,
  value,
}: NumberFieldProps) {
  // The text being typed. Without it the field shows `value`.
  const [draft, setDraft] = useState<string | null>(null);
  const input = useRef<TextInputInstance>(null);
  const repeat = useRef<ReturnType<typeof setInterval>>(undefined);
  const latest = useRef(value);
  latest.current = value;

  function setInput(instance: TextInputInstance | null) {
    input.current = instance;
    if (typeof ref === 'function') ref(instance);
    else if (ref) ref.current = instance;
  }

  // Not `selectTextOnFocus`: Android applies it late, so the next digit replaces the first ones.
  function selectAll() {
    const { length } = toText(value, digits);
    if (length > 0) input.current?.setSelection(0, length);
  }

  const clean = (next: number) => {
    const factor = 10 ** digits;
    return Math.min(max, Math.max(min, Math.round(next * factor) / factor));
  };

  function type(text: string) {
    setDraft(text);
    onChange(parse(text, clean));
  }

  function stepBy(direction: 1 | -1) {
    const next = clean((latest.current ?? 0) + direction * step);
    if (next === latest.current && !untouched) return;
    tick();
    latest.current = next;
    setDraft(null);
    onChange(next);
  }

  const stopRepeat = () => clearInterval(repeat.current);

  const stepper = (direction: 1 | -1) => {
    const Icon = direction === 1 ? PlusIcon : MinusIcon;
    return (
      <Pressable
        accessibilityLabel={
          direction === 1
            ? t({ en: `Increase: ${label}`, pl: `Zwiększ: ${label}` })
            : t({ en: `Decrease: ${label}`, pl: `Zmniejsz: ${label}` })
        }
        accessibilityRole='button'
        android_ripple={{ color: colors.ripple }}
        delayLongPress={350}
        onLongPress={() => {
          stopRepeat();
          repeat.current = setInterval(() => stepBy(direction), HOLD_REPEAT_MS);
        }}
        onPress={() => stepBy(direction)}
        onPressOut={stopRepeat}
        style={[styles.stepper, direction === 1 ? styles.increment : styles.decrement]}
      >
        <Icon color={colors.muted} size={17} strokeWidth={1.9} />
      </Pressable>
    );
  };

  return (
    <View
      style={[styles.box, size === 'sm' ? styles.small : null, invalid ? styles.invalid : null]}
    >
      {steppers ? stepper(-1) : null}
      <View style={styles.value}>
        <TextInput
          accessibilityLabel={label}
          autoFocus={autoFocus}
          cursorColor={colors.accent}
          keyboardType='numeric'
          maxFontSizeMultiplier={1.2}
          onBlur={() => setDraft(null)}
          onChangeText={type}
          onSubmitEditing={onSubmit}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedStrong}
          onFocus={selectAll}
          ref={setInput}
          returnKeyType={onSubmit ? 'done' : 'next'}
          selectionColor='rgba(125, 211, 252, 0.35)'
          style={[
            styles.input,
            suffix ? styles.inputWithSuffix : null,
            untouched && draft === null ? styles.untouched : null,
          ]}
          value={draft ?? toText(value, digits)}
        />
        {suffix ? (
          <Txt pointerEvents='none' size={15} style={styles.suffix} tone='muted'>
            {suffix}
          </Txt>
        ) : null}
      </View>
      {steppers ? stepper(1) : null}
    </View>
  );
}

function parse(text: string, clean: (value: number) => number) {
  const normalized = text.replaceAll(',', '.').replaceAll(/\s/g, '');
  if (!normalized) return null;
  const value = isArithmeticExpression(normalized)
    ? evaluateArithmeticExpression(normalized)
    : Number(normalized);
  return value === null || !Number.isFinite(value) ? null : clean(value);
}

function toText(value: number | null, digits: number) {
  if (value === null) return '';
  return formatNumber(value, { maximumFractionDigits: digits, useGrouping: false });
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'stretch',
    backgroundColor: colors.inset,
    borderColor: colors.borderStrong,
    borderRadius: radius.sm,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: 48,
    overflow: 'hidden',
  },
  decrement: { borderRightWidth: 1 },
  increment: { borderLeftWidth: 1 },
  input: {
    color: colors.textStrong,
    flex: 1,
    fontFamily: FONT,
    fontSize: 16,
    fontVariant: ['tabular-nums'],
    minWidth: 0,
    paddingHorizontal: 12,
    paddingVertical: 0,
  },
  inputWithSuffix: { flex: 1.5, paddingLeft: 4, paddingRight: 5, textAlign: 'right' },
  invalid: { borderColor: colors.dangerStrong },
  small: { minHeight: 42 },
  stepper: {
    alignItems: 'center',
    borderColor: colors.border,
    justifyContent: 'center',
    width: 44,
  },
  suffix: { flex: 1 },
  untouched: { color: colors.mutedStrong },
  value: { alignItems: 'center', flex: 1, flexDirection: 'row' },
});
