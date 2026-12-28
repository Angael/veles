import { type Ref, useRef } from 'react';
import {
  type StyleProp,
  StyleSheet,
  TextInput,
  type TextInputInstance,
  type TextStyle,
} from 'react-native';
import { colors, FONT } from '../theme';

type LineInputProps = {
  autoFocus?: boolean;
  label: string;
  maxLength: number;
  onBlur?: () => void;
  onChangeText: (text: string) => void;
  /** Enter: go on, e.g. to the next row. The keyboard stays open. */
  onEnter: () => void;
  /** Backspace before the first character of a filled field. */
  onMergeIntoPrevious?: () => void;
  onRemoveEmpty?: () => void;
  placeholder?: string;
  ref?: Ref<TextInputInstance>;
  style?: StyleProp<TextStyle>;
  value: string;
};

/** One line of text without a border. A long one wraps, but Enter never adds a line break. */
export function LineInput({
  autoFocus,
  label,
  maxLength,
  onBlur,
  onChangeText,
  onEnter,
  onMergeIntoPrevious,
  onRemoveEmpty,
  placeholder,
  ref,
  style,
  value,
}: LineInputProps) {
  const selection = useRef({ end: value.length, start: value.length });

  return (
    <TextInput
      accessibilityLabel={label}
      autoFocus={autoFocus}
      cursorColor={colors.accent}
      maxFontSizeMultiplier={1.3}
      maxLength={maxLength}
      multiline
      onBlur={onBlur}
      onChangeText={(text) => {
        // Some keyboards type a line break instead of sending Enter.
        if (text !== value && text.replace(/\r?\n/, '') === value) onEnter();
        else onChangeText(text);
      }}
      onKeyPress={({ nativeEvent }) => {
        if (nativeEvent.key !== 'Backspace') return;
        if (!value) onRemoveEmpty?.();
        else if (selection.current.start === 0 && selection.current.end === 0) {
          onMergeIntoPrevious?.();
        }
      }}
      onSelectionChange={({ nativeEvent }) => {
        selection.current = nativeEvent.selection;
      }}
      onSubmitEditing={onEnter}
      placeholder={placeholder}
      placeholderTextColor={colors.mutedStrong}
      ref={ref}
      returnKeyType='next'
      rows={1}
      selectionColor='rgba(125, 211, 252, 0.35)'
      style={[styles.input, style]}
      submitBehavior='submit'
      value={value}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    color: colors.textStrong,
    flex: 1,
    fontFamily: FONT,
    fontSize: 16,
    includeFontPadding: false,
    lineHeight: 22,
    paddingHorizontal: 0,
    paddingVertical: 11,
    textAlignVertical: 'center',
  },
});
