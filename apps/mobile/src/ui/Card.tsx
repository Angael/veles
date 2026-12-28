import type { ReactNode } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { colors, radius, space } from '../theme';
import { Txt } from './Txt';

type CardProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  title?: string;
  /** Right side of the title row, e.g. a date or a button. */
  trailing?: ReactNode;
};

export function Card({ children, style, title, trailing }: CardProps) {
  return (
    <View style={[styles.card, style]}>
      {title === undefined ? null : (
        <View style={styles.header}>
          <Txt accessibilityRole='header' size={18} style={styles.title} tone='strong' weight='600'>
            {title}
          </Txt>
          {trailing}
        </View>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: space.sm,
    padding: space.md,
  },
  header: { alignItems: 'center', flexDirection: 'row', gap: space.xs, minHeight: 28 },
  title: { flex: 1 },
});
