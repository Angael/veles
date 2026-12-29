import PlusIcon from 'lucide-react-native/icons/plus';
import { StyleSheet, View } from 'react-native';
import { requestPinWidget } from 'react-native-android-widget';
import { t } from '../i18n';
import { space } from '../theme';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { showError } from '../ui/toast';
import { Txt } from '../ui/Txt';
import type { WidgetName } from '../widgets/CalorieWidgets';

const WIDGETS: { description: string; label: string; name: WidgetName }[] = [
  {
    description: t({ en: 'kcal in a ring, macros below', pl: 'Kcal w pierścieniu, pod nim makro' }),
    label: t({ en: 'Calorie ring', pl: 'Pierścień kalorii' }),
    name: 'CaloriesRing',
  },
  {
    description: t({ en: 'kcal and a barcode scan button', pl: 'Kcal i przycisk skanowania kodu' }),
    label: t({ en: 'Calories and scanner', pl: 'Kalorie i skaner' }),
    name: 'CaloriesScan',
  },
  {
    description: t({
      en: 'kcal, macros with goals, add buttons',
      pl: 'Kcal, makro z celami i przyciski dodawania',
    }),
    label: t({ en: 'Whole day', pl: 'Cały dzień' }),
    name: 'CaloriesDay',
  },
  {
    description: t({
      en: 'Also salt, saturated fat, and fiber',
      pl: 'Także sól, tłuszcze nasycone i błonnik',
    }),
    label: t({ en: 'Whole day, details', pl: 'Cały dzień, szczegóły' }),
    name: 'CaloriesDetails',
  },
  {
    description: t({ en: 'One row with kcal and macros', pl: 'Jeden rząd z kcal i makro' }),
    label: t({ en: 'Narrow strip', pl: 'Wąski pasek' }),
    name: 'CaloriesStrip',
  },
  {
    description: t({ en: 'Search, scan, photo, kcal', pl: 'Szukaj, skanuj, zdjęcie, kcal' }),
    label: t({ en: 'Add food', pl: 'Dodawanie jedzenia' }),
    name: 'AddFood',
  },
];

/** Puts a widget on the home screen without searching for it in the launcher. */
export function WidgetsCard() {
  async function add(widgetName: WidgetName) {
    const shown = await requestPinWidget({ widgetName }).catch(() => false);
    if (!shown) {
      showError(
        t({
          en: 'Hold an empty place on the home screen, choose Widgets, then Veles',
          pl: 'Przytrzymaj puste miejsce na ekranie głównym, wybierz Widżety, potem Veles',
        }),
      );
    }
  }

  return (
    <Card title={t({ en: 'Home screen widgets', pl: 'Widżety na ekran główny' })}>
      {WIDGETS.map(({ description, label, name }) => (
        <View key={name} style={styles.row}>
          <View style={styles.text}>
            <Txt tone='strong' weight='600'>
              {label}
            </Txt>
            <Txt size={13} tone='muted'>
              {description}
            </Txt>
          </View>
          <Btn
            icon={PlusIcon}
            label={t({ en: `Add widget: ${label}`, pl: `Dodaj widżet: ${label}` })}
            onPress={() => void add(name)}
            size='sm'
            variant='outline'
          />
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'center', flexDirection: 'row', gap: space.sm, minHeight: 48 },
  text: { flex: 1, gap: 1 },
});
