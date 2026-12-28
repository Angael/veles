import type { LucideIcon } from 'lucide-react-native';
import CalendarArrowUpIcon from 'lucide-react-native/icons/calendar-arrow-up';
import ChefHatIcon from 'lucide-react-native/icons/chef-hat';
import CopyIcon from 'lucide-react-native/icons/copy';
import ScalingIcon from 'lucide-react-native/icons/scaling';
import SendIcon from 'lucide-react-native/icons/send';
import Trash2Icon from 'lucide-react-native/icons/trash-2';
import XIcon from 'lucide-react-native/icons/x';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '../i18n';
import { colors, radius, space } from '../theme';
import { Btn } from '../ui/Btn';
import { DOCK_MARGIN } from '../ui/dockMetrics';
import { Txt } from '../ui/Txt';

export type SelectionAction = 'copy' | 'delete' | 'move' | 'multiply' | 'recipe' | 'share';

const actions: { icon: LucideIcon; key: SelectionAction; label: string }[] = [
  { icon: ScalingIcon, key: 'multiply', label: t({ en: 'Multiply', pl: 'Pomnóż' }) },
  { icon: CalendarArrowUpIcon, key: 'move', label: t({ en: 'Move', pl: 'Przenieś' }) },
  { icon: CopyIcon, key: 'copy', label: t({ en: 'Copy', pl: 'Kopiuj' }) },
  { icon: ChefHatIcon, key: 'recipe', label: t({ en: 'Recipe', pl: 'Przepis' }) },
  { icon: Trash2Icon, key: 'delete', label: t({ en: 'Delete', pl: 'Usuń' }) },
];

type SelectionBarProps = {
  count: number;
  onAction: (action: SelectionAction) => void;
  onClear: () => void;
};

/** Takes the place of the dock while products are selected. */
export function SelectionBar({ count, onAction, onClear }: SelectionBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <Animated.View
      entering={FadeInDown.duration(180)}
      style={[styles.bar, { bottom: insets.bottom + DOCK_MARGIN }]}
    >
      <View style={styles.top}>
        <Btn
          icon={XIcon}
          label={t({ en: 'Clear selection', pl: 'Wyczyść zaznaczenie' })}
          onPress={onClear}
          variant='ghost'
        />
        <Txt numberOfLines={1} size={14} style={styles.count} tone='strong' weight='600'>
          {t({ en: `Selected: ${count}`, pl: `Zaznaczono: ${count}` })}
        </Txt>
        <Btn icon={SendIcon} onPress={() => onAction('share')}>
          {t({ en: 'Share', pl: 'Udostępnij' })}
        </Btn>
      </View>
      <View style={styles.actions}>
        {actions.map(({ icon: Icon, key, label }) => {
          const color = key === 'delete' ? colors.danger : colors.text;
          return (
            <Pressable
              accessibilityRole='button'
              android_ripple={{ color: colors.ripple, foreground: true }}
              key={key}
              onPress={() => onAction(key)}
              style={styles.action}
            >
              <Icon color={color} size={19} strokeWidth={1.9} />
              <Txt
                maxFontSizeMultiplier={1.1}
                numberOfLines={1}
                size={12}
                style={{ color }}
                weight='600'
              >
                {label}
              </Txt>
            </Pressable>
          );
        })}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  action: {
    alignItems: 'center',
    borderRadius: radius.sm,
    flex: 1,
    gap: 3,
    height: 52,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  actions: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    paddingTop: 6,
  },
  bar: {
    backgroundColor: colors.surfaceSolid,
    borderColor: 'rgba(148, 163, 184, 0.26)',
    borderRadius: radius.xl,
    borderWidth: 1,
    elevation: 12,
    gap: 6,
    left: space.xs,
    padding: space.xs,
    position: 'absolute',
    right: space.xs,
  },
  count: { flex: 1 },
  top: { alignItems: 'center', flexDirection: 'row', gap: 4 },
});
