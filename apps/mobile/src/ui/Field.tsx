import type { ReactNode } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { colors } from '../theme';
import { Txt } from './Txt';

type FieldProps = {
  children: ReactNode;
  /** Colored dot before the label, e.g. for one nutrient. */
  dot?: string;
  error?: string | null;
  hint?: string;
  label: string;
  required?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Field({ children, dot, error, hint, label, required, style }: FieldProps) {
  return (
    <View style={[styles.field, style]}>
      <View style={styles.label}>
        {dot ? <View style={[styles.dot, { backgroundColor: dot }]} /> : null}
        <Txt numberOfLines={1} size={13} style={styles.labelText}>
          {label}
          {required ? (
            <Txt size={13} tone='danger'>
              {' *'}
            </Txt>
          ) : null}
        </Txt>
      </View>
      {children}
      {error ? (
        <Txt accessibilityLiveRegion='polite' size={13} tone='danger'>
          {error}
        </Txt>
      ) : null}
      {hint && !error ? (
        <Txt size={13} style={{ color: colors.mutedStrong }}>
          {hint}
        </Txt>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  dot: { borderRadius: 4, height: 7, width: 7 },
  field: { gap: 6 },
  label: { alignItems: 'center', flexDirection: 'row', gap: 5 },
  labelText: { flexShrink: 1 },
});
