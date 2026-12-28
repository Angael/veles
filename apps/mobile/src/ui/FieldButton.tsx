import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { colors, radius } from '../theme';
import { Txt } from './Txt';

type FieldButtonProps = {
  icon: ReactNode;
  label: string;
  muted?: boolean;
  onPress: () => void;
  text: string;
};

/** Looks like a text field but opens a picker. */
export function FieldButton({ icon, label, muted = false, onPress, text }: FieldButtonProps) {
  return (
    <Pressable
      accessibilityLabel={`${label}: ${text}`}
      accessibilityRole='button'
      android_ripple={{ color: colors.ripple, foreground: true }}
      onPress={onPress}
      style={styles.button}
    >
      <Txt numberOfLines={1} size={16} style={styles.text} tone={muted ? 'muted' : 'strong'}>
        {text}
      </Txt>
      {icon}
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
    gap: 8,
    minHeight: 48,
    overflow: 'hidden',
    paddingHorizontal: 14,
  },
  text: { flex: 1 },
});
