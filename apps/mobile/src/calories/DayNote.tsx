import { useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, TextInput, View } from 'react-native';
import { t } from '../i18n';
import { colors, FONT, space } from '../theme';
import { tick } from '../ui/haptics';
import { Toggle } from '../ui/Toggle';
import { Txt } from '../ui/Txt';
import { useSetDayNoteMutation } from './dashboard.query';

const SAVE_DELAY_MS = 600;
const MAX_LENGTH = 500;

type DayNoteProps = { date: string; note: string | null; offPlan: boolean };

/**
 * Short note and the "cheat day" switch of one day. The note saves by itself: when typing pauses,
 * on blur, and when the app goes to the background. Mount it with `key={date}`.
 */
export function DayNote({ date, note, offPlan }: DayNoteProps) {
  const { mutate } = useSetDayNoteMutation();
  const [draft, setDraft] = useState<string | null>(null);
  const pending = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const flush = useRef(() => {});
  flush.current = () => {
    clearTimeout(timer.current);
    const text = pending.current?.trim();
    pending.current = null;
    if (text !== undefined && text !== (note ?? '')) mutate({ date, note: text });
  };

  useEffect(() => {
    const subscription = AppState.addEventListener('change', () => flush.current());
    return () => {
      subscription.remove();
      flush.current();
    };
  }, []);

  return (
    <View style={styles.row}>
      <TextInput
        accessibilityLabel={t({ en: 'Note for this day', pl: 'Notatka do tego dnia' })}
        cursorColor={colors.accent}
        maxFontSizeMultiplier={1.3}
        maxLength={MAX_LENGTH}
        multiline
        onBlur={() => {
          flush.current();
          setDraft(null);
        }}
        onChangeText={(text) => {
          setDraft(text);
          pending.current = text;
          clearTimeout(timer.current);
          timer.current = setTimeout(() => flush.current(), SAVE_DELAY_MS);
        }}
        placeholder={t({ en: 'Add a note for this day…', pl: 'Dodaj notatkę dnia' })}
        placeholderTextColor={colors.mutedStrong}
        style={styles.note}
        submitBehavior='blurAndSubmit'
        value={draft ?? note ?? ''}
      />
      <Txt size={14} tone={offPlan ? 'danger' : 'muted'}>
        Cheat day
      </Txt>
      <Toggle
        label='Cheat day'
        onChange={(checked) => {
          tick();
          mutate({ date, offPlan: checked });
        }}
        value={offPlan}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  note: {
    color: colors.muted,
    flex: 1,
    fontFamily: FONT,
    fontSize: 14,
    minHeight: 40,
    paddingHorizontal: 0,
    paddingVertical: 8,
    textAlignVertical: 'center',
  },
  row: { alignItems: 'center', flexDirection: 'row', gap: space.xs, paddingHorizontal: space.sm },
});
