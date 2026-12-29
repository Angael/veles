import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, space } from '../theme';
import { Toggle } from '../ui/Toggle';
import { Txt } from '../ui/Txt';

type SettingRowProps = {
  description?: string;
  disabled?: boolean;
  label: string;
  onChange: (value: boolean) => void;
  /** Replaces the switch, e.g. for a setting that does not work yet. */
  trailing?: ReactNode;
  value: boolean;
};

/** Setting with a switch; the whole row can be tapped. */
export function SettingRow({
  description,
  disabled = false,
  label,
  onChange,
  trailing,
  value,
}: SettingRowProps) {
  return (
    <Pressable
      accessible={false}
      android_ripple={{ color: colors.ripple, foreground: true }}
      disabled={disabled || trailing !== undefined}
      onPress={() => onChange(!value)}
      style={styles.row}
    >
      <View style={styles.text}>
        <Txt tone='strong' weight='500'>
          {label}
        </Txt>
        {description ? (
          <Txt size={13} tone='muted'>
            {description}
          </Txt>
        ) : null}
      </View>
      {trailing ?? <Toggle disabled={disabled} label={label} onChange={onChange} value={value} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    backgroundColor: colors.inset,
    borderRadius: radius.sm,
    flexDirection: 'row',
    gap: space.sm,
    minHeight: 60,
    overflow: 'hidden',
    paddingHorizontal: 14,
    paddingVertical: space.sm,
  },
  text: { flex: 1, gap: 2 },
});
