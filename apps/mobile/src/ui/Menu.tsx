import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, space } from '../theme';
import { Sheet } from './Sheet';
import { Txt } from './Txt';

export type MenuItem = {
  danger?: boolean;
  description?: string;
  icon?: LucideIcon;
  /** Defaults to the label. */
  key?: string;
  label: string;
  onPress: () => void;
  selected?: boolean;
};

type MenuProps = {
  items: MenuItem[];
  onClose: () => void;
  open: boolean;
  title?: string;
};

/** List of actions or choices in a bottom sheet. */
export function Menu({ items, onClose, open, title }: MenuProps) {
  return (
    <Sheet onClose={onClose} open={open} title={title}>
      <View style={styles.list}>
        {items.map(({ danger, description, icon: Icon, key, label, onPress, selected }) => (
          <Pressable
            accessibilityRole='menuitem'
            accessibilityState={{ selected }}
            android_ripple={{ color: colors.ripple, foreground: true }}
            key={key ?? label}
            onPress={() => {
              onClose();
              onPress();
            }}
            style={[styles.item, selected ? styles.selected : null]}
          >
            {Icon ? <Icon color={danger ? colors.danger : colors.accent} size={20} /> : null}
            <View style={styles.text}>
              <Txt size={16} tone={danger ? 'danger' : 'strong'} weight='500'>
                {label}
              </Txt>
              {description ? (
                <Txt size={13} tone='muted'>
                  {description}
                </Txt>
              ) : null}
            </View>
          </Pressable>
        ))}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  item: {
    alignItems: 'center',
    borderRadius: radius.sm,
    flexDirection: 'row',
    gap: space.md,
    minHeight: 54,
    overflow: 'hidden',
    paddingHorizontal: space.sm,
    paddingVertical: space.xs,
  },
  list: { gap: 2, marginHorizontal: -space.xs },
  selected: { backgroundColor: colors.primarySurface },
  text: { flex: 1, gap: 2 },
});
