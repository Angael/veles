import type { Ref } from 'react';
import { StyleSheet, TextInput, type TextInputInstance, View } from 'react-native';
import { t } from '../i18n';
import { colors, FONT } from '../theme';
import { LineInput } from './LineInput';

const MAX_TITLE_LENGTH = 160;
const MAX_CONTENT_LENGTH = 16_000;

type FieldProps = {
  autoFocus?: boolean;
  onBlur?: () => void;
  onChangeText: (text: string) => void;
  value: string;
};

export function NoteTitleField({ onEnter, ...props }: FieldProps & { onEnter: () => void }) {
  const label = t({ en: 'Note title', pl: 'Tytuł notatki' });
  return (
    <View style={styles.titleRow}>
      <LineInput
        {...props}
        label={label}
        maxLength={MAX_TITLE_LENGTH}
        onEnter={onEnter}
        placeholder={label}
        style={styles.title}
      />
    </View>
  );
}

export function NoteContentField({ ref, ...props }: FieldProps & { ref?: Ref<TextInputInstance> }) {
  return (
    <TextInput
      {...props}
      accessibilityLabel={t({ en: 'Note content', pl: 'Treść notatki' })}
      cursorColor={colors.accent}
      maxFontSizeMultiplier={1.3}
      maxLength={MAX_CONTENT_LENGTH}
      multiline
      placeholder={t({ en: 'Write your note…', pl: 'Napisz notatkę…' })}
      placeholderTextColor={colors.mutedStrong}
      ref={ref}
      // The whole page scrolls, not the field.
      scrollEnabled={false}
      selectionColor='rgba(125, 211, 252, 0.35)'
      style={styles.content}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    color: colors.text,
    fontFamily: FONT,
    fontSize: 16,
    includeFontPadding: false,
    lineHeight: 26,
    minHeight: 260,
    paddingHorizontal: 0,
    paddingVertical: 0,
    textAlignVertical: 'top',
  },
  title: { fontSize: 21, fontWeight: '600', lineHeight: 28, paddingVertical: 4 },
  titleRow: { flexDirection: 'row' },
});
