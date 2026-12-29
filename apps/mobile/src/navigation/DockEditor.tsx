import { StyleSheet, View } from 'react-native';
import { t } from '../i18n';
import { colors, space } from '../theme';
import { Btn } from '../ui/Btn';
import { tick } from '../ui/haptics';
import { Sheet } from '../ui/Sheet';
import { SortableRows } from '../ui/SortableRows';
import { Toggle } from '../ui/Toggle';
import { Txt } from '../ui/Txt';
import { MAX_PINNED, setDockPrefs, useDockPrefs } from './dockPrefs';
import { type SectionKey, sections } from './sections';

/** Chooses and orders the sections in the bottom bar. Each change shows in the bar at once. */
export function DockEditor({ onClose, open }: { onClose: () => void; open: boolean }) {
  const prefs = useDockPrefs();
  const full = prefs.pinned.length >= MAX_PINNED;

  function setPinned(key: SectionKey, isPinned: boolean) {
    tick();
    const others = prefs.pinned.filter((item) => item !== key);
    setDockPrefs({ ...prefs, pinned: isPinned ? [...others, key] : others });
  }

  return (
    <Sheet onClose={onClose} open={open} title={t({ en: 'Bottom bar', pl: 'Dolny pasek' })}>
      <Txt size={14} tone='muted'>
        {t({
          en: 'Drag to change the order. Everything else stays in More.',
          pl: 'Przeciągnij, aby zmienić kolejność. Cała reszta zostaje w Więcej.',
        })}
      </Txt>
      <SortableRows
        items={prefs.order}
        labelOf={(key) => sections[key].label}
        onReorder={(order) => setDockPrefs({ ...prefs, order })}
        renderRow={(key) => {
          const { icon: Icon, label } = sections[key];
          const isPinned = prefs.pinned.includes(key);
          return (
            <View style={styles.row}>
              <Icon color={isPinned ? colors.accent : colors.mutedStrong} size={20} />
              <Txt style={styles.label} tone={isPinned ? 'strong' : 'muted'} weight='600'>
                {label}
              </Txt>
              <Toggle
                disabled={!isPinned && full}
                label={t({ en: `Show ${label} in the bar`, pl: `Pokaż na pasku: ${label}` })}
                onChange={(value) => setPinned(key, value)}
                value={isPinned}
              />
            </View>
          );
        }}
        rowHeight={56}
      />
      <View style={styles.buttons}>
        <Btn onPress={() => setDockPrefs(null)} style={styles.button} variant='ghost'>
          {t({ en: 'Reset', pl: 'Przywróć domyślne' })}
        </Btn>
        <Btn onPress={onClose} style={styles.button}>
          {t({ en: 'Done', pl: 'Gotowe' })}
        </Btn>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  button: { flex: 1 },
  buttons: { flexDirection: 'row', gap: space.sm },
  label: { flex: 1 },
  row: { alignItems: 'center', flex: 1, flexDirection: 'row', gap: space.sm },
});
