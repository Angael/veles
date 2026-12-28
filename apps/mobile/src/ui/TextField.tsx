import type { ReactNode, Ref } from 'react';
import {
  StyleSheet,
  TextInput,
  type TextInputInstance,
  type TextInputProps,
  View,
} from 'react-native';
import { colors, FONT, radius } from '../theme';

type TextFieldProps = TextInputProps & {
  leading?: ReactNode;
  ref?: Ref<TextInputInstance>;
  /** Button inside the right edge, e.g. a barcode scanner. */
  trailing?: ReactNode;
};

export function TextField({ leading, multiline, ref, style, trailing, ...props }: TextFieldProps) {
  return (
    <View style={[styles.box, multiline ? styles.multilineBox : null, style]}>
      {leading}
      <TextInput
        cursorColor={colors.accent}
        maxFontSizeMultiplier={1.3}
        multiline={multiline}
        placeholderTextColor={colors.mutedStrong}
        ref={ref}
        selectionColor='rgba(125, 211, 252, 0.35)'
        {...props}
        style={[styles.input, multiline ? styles.multilineInput : null]}
      />
      {trailing}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    backgroundColor: colors.inset,
    borderColor: colors.borderStrong,
    borderRadius: radius.sm,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    minHeight: 48,
    paddingHorizontal: 14,
  },
  input: {
    color: colors.textStrong,
    flex: 1,
    fontFamily: FONT,
    fontSize: 16,
    minHeight: 46,
    paddingVertical: 0,
  },
  multilineBox: { alignItems: 'flex-start' },
  multilineInput: { minHeight: 90, paddingVertical: 12, textAlignVertical: 'top' },
});
