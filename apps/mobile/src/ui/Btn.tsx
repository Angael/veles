import type { LucideIcon } from 'lucide-react-native';
import {
  ActivityIndicator,
  Pressable,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native';
import { colors, radius } from '../theme';
import { Txt } from './Txt';

const variants = {
  danger: {
    backgroundColor: colors.dangerSurface,
    borderColor: colors.dangerBorder,
    color: colors.danger,
  },
  ghost: { backgroundColor: 'transparent', borderColor: 'transparent', color: colors.text },
  ghostDanger: { backgroundColor: 'transparent', borderColor: 'transparent', color: colors.danger },
  ghostSuccess: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
    color: colors.success,
  },
  main: { backgroundColor: colors.primary, borderColor: 'transparent', color: '#ffffff' },
  outline: {
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.borderStrong,
    color: colors.text,
  },
  success: {
    backgroundColor: colors.successSurface,
    borderColor: colors.successBorder,
    color: colors.success,
  },
  white: { backgroundColor: '#eef1f5', borderColor: 'transparent', color: '#0f172a' },
} as const;

const sizes = {
  lg: { fontSize: 16, height: 52, icon: 20, paddingHorizontal: 20 },
  md: { fontSize: 15, height: 44, icon: 18, paddingHorizontal: 16 },
  sm: { fontSize: 14, height: 38, icon: 17, paddingHorizontal: 12 },
} as const;

type BtnProps = {
  /** Text of the button; an icon-only button needs `label` instead. */
  children?: string;
  disabled?: boolean;
  icon?: LucideIcon;
  /** Spoken name; required when there is no text. */
  label?: string;
  loading?: boolean;
  onPress?: () => void;
  size?: keyof typeof sizes;
  style?: StyleProp<ViewStyle>;
  variant?: keyof typeof variants;
};

export function Btn({
  children,
  disabled = false,
  icon: Icon,
  label,
  loading = false,
  onPress,
  size = 'md',
  style,
  variant = 'main',
}: BtnProps) {
  const { color, ...surface } = variants[variant];
  const { fontSize, height, icon, paddingHorizontal } = sizes[size];

  return (
    <Pressable
      accessibilityLabel={label ?? children}
      accessibilityRole='button'
      accessibilityState={{ busy: loading, disabled: disabled || loading }}
      android_ripple={{ color: colors.ripple, foreground: true }}
      disabled={disabled || loading}
      hitSlop={size === 'sm' ? 6 : undefined}
      onPress={onPress}
      style={[
        styles.button,
        surface,
        { minHeight: height },
        children === undefined ? { width: height } : { paddingHorizontal },
        disabled ? styles.disabled : null,
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={color} size={icon} /> : null}
      {Icon && !loading ? <Icon color={color} size={icon} strokeWidth={1.9} /> : null}
      {children === undefined ? null : (
        <Txt numberOfLines={1} size={fontSize} style={[styles.text, { color }]} weight='500'>
          {children}
        </Txt>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  disabled: { opacity: 0.5 },
  text: { flexShrink: 1 },
});
