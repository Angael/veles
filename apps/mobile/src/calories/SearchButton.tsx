import BarcodeIcon from 'lucide-react-native/icons/barcode';
import SearchIcon from 'lucide-react-native/icons/search';
import { Pressable, StyleSheet } from 'react-native';
import { t } from '../i18n';
import { nav } from '../navigation/navigation';
import { colors, radius } from '../theme';
import { Btn } from '../ui/Btn';
import { Txt } from '../ui/Txt';

/** Looks like the search field and opens the full-screen search. */
export function SearchButton({ date, disabled }: { date: string; disabled: boolean }) {
  return (
    <Pressable
      accessibilityLabel={t({ en: 'Search foods to log', pl: 'Szukaj jedzenia do dodania' })}
      accessibilityRole='search'
      android_ripple={{ color: colors.ripple, foreground: true }}
      disabled={disabled}
      onPress={() => nav.open('FoodSearch', { date })}
      style={[styles.button, disabled ? styles.disabled : null]}
    >
      <SearchIcon color={colors.muted} size={19} />
      <Txt numberOfLines={1} size={16} style={styles.text}>
        {t({
          en: 'Add food: banana, bread, yoghurt…',
          pl: 'Dodaj jedzenie: banan, chleb, jogurt…',
        })}
      </Txt>
      <Btn
        disabled={disabled}
        icon={BarcodeIcon}
        label={t({ en: 'Scan barcode', pl: 'Skanuj kod kreskowy' })}
        onPress={() => nav.open('ScanFood', { date })}
        size='sm'
        variant='ghost'
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: colors.inset,
    borderColor: colors.borderStrong,
    borderRadius: radius.sm,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    minHeight: 48,
    overflow: 'hidden',
    paddingLeft: 13,
    paddingRight: 5,
  },
  disabled: { opacity: 0.56 },
  text: { color: colors.mutedStrong, flex: 1 },
});
