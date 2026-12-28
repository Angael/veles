import { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { addDays, formatDate, formatNumber, t, toLocalDate } from '../i18n';
import { colors } from '../theme';
import { Button } from '../ui/Button';
import { ErrorText } from '../ui/ErrorText';
import { useSaveWeightMutation } from './weight.query';

const STEP_KG = 0.1;
/** Same limits as `saveWeightInputType` on the server. */
const MIN_KG = 30;
const MAX_KG = 300;

type WeightEntryCardProps = {
  date: string;
  latestKg: number | null;
  onDateChange: (date: string) => void;
  /** Weight already saved for the date. */
  savedKg: number | null;
};

/**
 * Weight field for one day with arrows to other days. The parent gives it `key={date}`, so another
 * day starts from what that day has saved, or from the newest weight.
 */
export function WeightEntryCard({ date, latestKg, onDateChange, savedKg }: WeightEntryCardProps) {
  const startKg = savedKg ?? latestKg;
  const [draft, setDraft] = useState(startKg === null ? '' : toDraft(startKg));
  const saveWeight = useSaveWeightMutation();
  const today = toLocalDate(new Date());
  const kg = parseKg(draft);

  function step(change: number) {
    if (kg !== null) setDraft(toDraft(Math.min(MAX_KG, Math.max(MIN_KG, kg + change))));
  }

  function save() {
    if (kg === null) return;
    Keyboard.dismiss();
    saveWeight.mutate({ date, weightKg: kg });
  }

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <RoundButton
          label={t({ en: 'Previous day', pl: 'Poprzedni dzień' })}
          onPress={() => onDateChange(addDays(date, -1))}
          symbol='‹'
        />
        <Text style={styles.date}>
          {date === today
            ? t({ en: 'Today', pl: 'Dziś' })
            : formatDate(date, { day: 'numeric', month: 'long', weekday: 'short' })}
        </Text>
        <RoundButton
          disabled={date >= today}
          label={t({ en: 'Next day', pl: 'Następny dzień' })}
          onPress={() => onDateChange(addDays(date, 1))}
          symbol='›'
        />
      </View>
      <View style={styles.row}>
        <RoundButton
          label={t({ en: 'Less', pl: 'Mniej' })}
          onPress={() => step(-STEP_KG)}
          symbol='−'
        />
        <View style={styles.field}>
          <TextInput
            accessibilityLabel={t({ en: 'Weight in kilograms', pl: 'Waga w kilogramach' })}
            inputMode='decimal'
            maxLength={6}
            onChangeText={setDraft}
            onSubmitEditing={save}
            placeholder='0'
            placeholderTextColor={colors.muted}
            selectTextOnFocus
            style={styles.input}
            value={draft}
          />
          <Text style={styles.unit}>kg</Text>
        </View>
        <RoundButton
          label={t({ en: 'More', pl: 'Więcej' })}
          onPress={() => step(STEP_KG)}
          symbol='+'
        />
      </View>
      {saveWeight.isError ? (
        <ErrorText>
          {t({
            en: 'The weight was not saved. Check the internet connection and try again.',
            pl: 'Waga nie została zapisana. Sprawdź internet i spróbuj ponownie.',
          })}
        </ErrorText>
      ) : null}
      <Button busy={saveWeight.isPending} disabled={kg === null || kg === savedKg} onPress={save}>
        {kg !== null && kg === savedKg
          ? t({ en: 'Saved', pl: 'Zapisano' })
          : t({ en: 'Save weight', pl: 'Zapisz wagę' })}
      </Button>
    </View>
  );
}

function toDraft(kg: number) {
  return formatNumber(kg, { maximumFractionDigits: 2, useGrouping: false });
}

/** Reads `82,4` and `82.4`; null when the value is not a weight the server accepts. */
function parseKg(draft: string) {
  const text = draft.trim().replace(',', '.');
  if (!/^\d{2,3}(\.\d{0,2})?$/.test(text)) return null;
  const kg = Number(text);
  return kg >= MIN_KG && kg <= MAX_KG ? kg : null;
}

type RoundButtonProps = { disabled?: boolean; label: string; onPress: () => void; symbol: string };

function RoundButton({ disabled = false, label, onPress, symbol }: RoundButtonProps) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole='button'
      android_ripple={{ color: colors.ripple }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.round, disabled ? styles.roundDisabled : null]}
    >
      <Text style={styles.symbol}>{symbol}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 24, gap: 16, padding: 16 },
  date: { color: colors.text, flex: 1, fontSize: 16, fontWeight: '600', textAlign: 'center' },
  field: { alignItems: 'baseline', flex: 1, flexDirection: 'row', justifyContent: 'center' },
  input: {
    color: colors.textStrong,
    fontSize: 44,
    fontWeight: '700',
    minWidth: 100,
    padding: 0,
    textAlign: 'center',
  },
  round: {
    alignItems: 'center',
    backgroundColor: colors.surfaceRaised,
    borderRadius: 24,
    height: 48,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 48,
  },
  roundDisabled: { opacity: 0.35 },
  row: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  symbol: { color: colors.text, fontSize: 26, lineHeight: 30 },
  unit: { color: colors.muted, fontSize: 18 },
});
