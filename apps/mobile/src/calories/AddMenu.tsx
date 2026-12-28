import AppleIcon from 'lucide-react-native/icons/apple';
import CameraIcon from 'lucide-react-native/icons/camera';
import PlusIcon from 'lucide-react-native/icons/plus';
import ScanLineIcon from 'lucide-react-native/icons/scan-line';
import SparklesIcon from 'lucide-react-native/icons/sparkles';
import { useState } from 'react';
import { t } from '../i18n';
import { nav } from '../navigation/navigation';
import { Fab } from '../ui/Fab';
import { Menu } from '../ui/Menu';

/** The main button of the diary with every other way to add food. */
export function AddMenu({ date }: { date: string }) {
  const [open, setOpen] = useState(false);
  const title = t({ en: 'Log food', pl: 'Dodaj wpis' });

  return (
    <>
      <Fab icon={PlusIcon} onPress={() => setOpen(true)}>
        {title}
      </Fab>
      <Menu
        items={[
          {
            description: t({
              en: 'Use the camera or enter a barcode',
              pl: 'Użyj kamery lub wpisz kod kreskowy',
            }),
            icon: ScanLineIcon,
            label: t({ en: 'Scan barcode', pl: 'Skanuj kod kreskowy' }),
            onPress: () => nav.open('ScanFood', { date }),
          },
          {
            description: t({
              en: 'Take photos; AI fills in the product and logs it',
              pl: 'Zrób zdjęcia; AI uzupełni produkt i doda wpis',
            }),
            icon: CameraIcon,
            label: t({ en: 'Log from photos', pl: 'Dodaj ze zdjęć' }),
            onPress: () => nav.open('CreateFood', { date, log: true }),
          },
          {
            description: t({
              en: 'Enter calories and macros directly',
              pl: 'Wpisz kalorie i makroskładniki bezpośrednio',
            }),
            icon: SparklesIcon,
            label: t({ en: 'Quick add', pl: 'Szybkie dodawanie' }),
            onPress: () => nav.open('QuickAdd', { date }),
          },
          {
            description: t({
              en: 'Save nutrition details for reuse',
              pl: 'Zapisz wartości odżywcze do ponownego użycia',
            }),
            icon: AppleIcon,
            label: t({ en: 'Create a new food', pl: 'Utwórz nowy produkt' }),
            onPress: () => nav.open('CreateFood', { date }),
          },
        ]}
        onClose={() => setOpen(false)}
        open={open}
        title={title}
      />
    </>
  );
}
