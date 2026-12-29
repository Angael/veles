import DumbbellIcon from 'lucide-react-native/icons/dumbbell';
import TimerIcon from 'lucide-react-native/icons/timer';
import RouteIcon from 'lucide-react-native/icons/route';
import RepeatIcon from 'lucide-react-native/icons/repeat';
import WeightIcon from 'lucide-react-native/icons/weight';
import { View, Pressable } from 'react-native';
import {
  MEASURES,
  MEASURE_LABELS,
  formatDuration,
  REST_PRESETS,
  type Measure,
} from '@/pages/workouts/metrics';
import { t } from '../../i18n';
import { colors } from '../../theme';
import { Txt } from '../../ui/Txt';

const icons = {
  weight_reps: DumbbellIcon,
  reps: RepeatIcon,
  duration: TimerIcon,
  weight_duration: WeightIcon,
  distance_duration: RouteIcon,
};
export function MeasurePicker({
  value,
  onChange,
}: {
  value: Measure;
  onChange: (measure: Measure) => void;
}) {
  function option(measure: Measure) {
    const Icon = icons[measure];
    const active = measure === value;
    return (
      <Pressable
        key={measure}
        accessibilityRole='button'
        accessibilityState={{ selected: active }}
        onPress={() => onChange(measure)}
        android_ripple={{ color: colors.ripple }}
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 4,
          minHeight: 65,
          padding: 5,
          borderWidth: 1,
          borderRadius: 12,
          borderColor: active ? colors.primaryBorder : colors.border,
          backgroundColor: active ? colors.primarySurfaceStrong : colors.inset,
        }}
      >
        <Icon size={18} color={active ? colors.accent : colors.muted} />
        <Txt size={13} tone={active ? 'strong' : 'muted'} style={{ textAlign: 'center' }}>
          {t(MEASURE_LABELS[measure])}
        </Txt>
      </Pressable>
    );
  }
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', gap: 6 }}>{MEASURES.slice(0, 3).map(option)}</View>
      <View style={{ flexDirection: 'row', gap: 6 }}>{MEASURES.slice(3).map(option)}</View>
    </View>
  );
}
export function restOptions(current: number | null) {
  return [...new Set([...REST_PRESETS, current])].map((value) => ({
    value: String(value),
    label: value === null ? t({ en: 'Off', pl: 'Wyłączony' }) : formatDuration(value),
  }));
}
