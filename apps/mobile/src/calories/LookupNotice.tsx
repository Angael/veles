import type { LookupState } from '@/components/ui/barcode-scanner/useBarcodeLookup';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { t } from '../i18n';
import { colors, radius, space } from '../theme';
import { Btn } from '../ui/Btn';
import { Txt } from '../ui/Txt';

type LookupNoticeProps = {
  lookup: LookupState;
  onAdd: (barcode: string) => void;
  onDismiss: () => void;
  onRetry: (barcode: string) => void;
};

/** What the scanner found and what the user can do next. */
export function LookupNotice({ lookup, onAdd, onDismiss, onRetry }: LookupNoticeProps) {
  if (lookup.status === 'idle') return null;
  const { barcode, status } = lookup;
  const texts = {
    error: {
      detail: t({
        en: `We could not check ${barcode}. Check your connection and try again.`,
        pl: `Nie udało się sprawdzić kodu ${barcode}. Sprawdź połączenie i spróbuj ponownie.`,
      }),
      title: t({ en: 'Lookup failed', pl: 'Wyszukiwanie nie powiodło się' }),
    },
    invalid: {
      detail: t({
        en: `${barcode} has no valid product number.`,
        pl: `${barcode} nie zawiera poprawnego numeru produktu.`,
      }),
      title: t({ en: 'Invalid barcode', pl: 'Niepoprawny kod kreskowy' }),
    },
    lookingUp: {
      detail: barcode,
      title: t({ en: 'Looking up product…', pl: 'Wyszukiwanie produktu…' }),
    },
    notFound: {
      detail: t({
        en: `No product matches ${barcode}.`,
        pl: `Brak produktu dla kodu ${barcode}.`,
      }),
      title: t({ en: 'Product not found', pl: 'Nie znaleziono produktu' }),
    },
  }[status];

  return (
    <View accessibilityLiveRegion='polite' style={styles.notice}>
      <View style={styles.message}>
        {status === 'lookingUp' ? <ActivityIndicator color={colors.accent} /> : null}
        <View style={styles.text}>
          <Txt tone='strong' weight='600'>
            {texts.title}
          </Txt>
          <Txt size={13} tone='muted'>
            {texts.detail}
          </Txt>
        </View>
      </View>
      {status === 'lookingUp' ? null : (
        <View style={styles.actions}>
          <Btn onPress={onDismiss} style={styles.action} variant='outline'>
            {t({ en: 'Scan again', pl: 'Skanuj ponownie' })}
          </Btn>
          {status === 'notFound' ? (
            <Btn onPress={() => onAdd(barcode)} style={styles.action}>
              {t({ en: 'Add product', pl: 'Dodaj produkt' })}
            </Btn>
          ) : null}
          {status === 'error' ? (
            <Btn onPress={() => onRetry(barcode)} style={styles.action}>
              {t({ en: 'Try again', pl: 'Ponów' })}
            </Btn>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  action: { flex: 1, paddingHorizontal: 8 },
  actions: { flexDirection: 'row', gap: space.xs },
  message: { alignItems: 'center', flexDirection: 'row', gap: space.sm },
  notice: {
    backgroundColor: colors.surfaceSolid,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: space.sm,
    padding: space.sm,
  },
  text: { flex: 1, gap: 2 },
});
