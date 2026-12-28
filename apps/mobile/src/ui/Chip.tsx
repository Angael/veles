import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius } from '../theme';
import { Txt } from './Txt';

type ChipProps = {
  active?: boolean;
  children: string;
  disabled?: boolean;
  dot?: string;
  onPress: () => void;
};

export function Chip({ active = false, children, disabled = false, dot, onPress }: ChipProps) {
  return (
    <Pressable
      accessibilityRole='button'
      accessibilityState={{ disabled, selected: active }}
      android_ripple={{ color: colors.ripple, foreground: true }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.chip, active ? styles.active : null, disabled ? styles.disabled : null]}
    >
      {dot ? <View style={[styles.dot, { backgroundColor: dot }]} /> : null}
      <Txt size={14} tone={active ? 'strong' : 'default'} weight='500'>
        {children}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  active: { backgroundColor: colors.primarySurface, borderColor: colors.primaryBorder },
  chip: {
    alignItems: 'center',
    backgroundColor: colors.inset,
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 7,
    minHeight: 40,
    overflow: 'hidden',
    paddingHorizontal: 14,
  },
  disabled: { opacity: 0.5 },
  dot: { borderRadius: 5, height: 9, width: 9 },
});
