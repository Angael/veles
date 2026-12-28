import { StyleSheet, Text } from 'react-native';
import { colors } from '../theme';

export function ErrorText({ children }: { children: string }) {
  return (
    <Text accessibilityLiveRegion='polite' style={styles.error}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  error: {
    backgroundColor: colors.dangerSurface,
    borderRadius: 12,
    color: colors.danger,
    fontSize: 14,
    overflow: 'hidden',
    padding: 12,
  },
});
