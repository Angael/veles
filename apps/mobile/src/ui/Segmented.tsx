import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius } from '../theme';
import { tick } from './haptics';
import { Txt } from './Txt';

type SegmentedProps<Value extends string> = {
  label: string;
  onChange: (value: Value) => void;
  options: readonly { icon?: LucideIcon; label: string; value: Value }[];
  value: Value;
};

/** Row of choices where one is always active, e.g. chart ranges or tabs. */
export function Segmented<Value extends string>({
  label,
  onChange,
  options,
  value,
}: SegmentedProps<Value>) {
  return (
    <View accessibilityLabel={label} accessibilityRole='tablist' style={styles.root}>
      {options.map(({ icon: Icon, label: text, value: optionValue }) => {
        const active = optionValue === value;
        return (
          <Pressable
            accessibilityRole='tab'
            accessibilityState={{ selected: active }}
            android_ripple={{ color: colors.ripple, foreground: true }}
            key={optionValue}
            onPress={() => {
              if (active) return;
              tick();
              onChange(optionValue);
            }}
            style={[styles.option, active ? styles.active : null]}
          >
            {Icon ? <Icon color={active ? colors.textStrong : colors.muted} size={17} /> : null}
            <Txt
              numberOfLines={1}
              size={14}
              tone={active ? 'strong' : 'muted'}
              weight={active ? '600' : '500'}
            >
              {text}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  active: { backgroundColor: colors.primarySurfaceStrong, borderColor: colors.primaryBorder },
  option: {
    alignItems: 'center',
    borderColor: 'transparent',
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    flexGrow: 1,
    gap: 6,
    justifyContent: 'center',
    minHeight: 38,
    overflow: 'hidden',
    paddingHorizontal: 8,
  },
  root: {
    backgroundColor: colors.inset,
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    padding: 3,
  },
});
