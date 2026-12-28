import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '../theme';

type ButtonProps = {
  busy?: boolean;
  children: string;
  disabled?: boolean;
  onPress: () => void;
};

export function Button({ busy = false, children, disabled = false, onPress }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole='button'
      android_ripple={{ color: colors.ripple }}
      disabled={disabled || busy}
      onPress={onPress}
      style={[styles.button, disabled ? styles.disabled : null]}
    >
      {busy ? <ActivityIndicator color='#fff' /> : <Text style={styles.text}>{children}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 16,
    justifyContent: 'center',
    minHeight: 52,
    overflow: 'hidden',
    paddingHorizontal: 20,
  },
  disabled: { opacity: 0.45 },
  text: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
