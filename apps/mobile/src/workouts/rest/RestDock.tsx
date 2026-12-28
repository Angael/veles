import XIcon from 'lucide-react-native/icons/x';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatDuration } from '@/pages/workouts/metrics';
import { t } from '../../i18n';
import { colors } from '../../theme';
import { Btn } from '../../ui/Btn';
import { Txt } from '../../ui/Txt';
import { restTimer, useRest } from './restTimer';

export function RestDock({ id }: { id: string }) {
  const timer = useRest();
  const { bottom } = useSafeAreaInsets();
  if (!timer || timer.workoutId !== id) return null;
  const { remaining, total, label } = timer;
  const progress = Math.min(1, Math.max(0, (remaining * 1000) / total));
  return (
    <View style={[styles.dock, { bottom: bottom + 8 }]}>
      <View
        pointerEvents='none'
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: colors.primarySurfaceStrong,
            transformOrigin: 'left',
            transform: [{ scaleX: progress }],
          },
        ]}
      />
      <Btn variant='ghost' onPress={() => restTimer.adjust(-15)}>
        −15
      </Btn>
      <View style={{ flex: 1, alignItems: 'center' }}>
        <Txt
          size={21}
          weight='600'
          style={{
            fontVariant: ['tabular-nums'],
            color: remaining <= 0 ? colors.warning : colors.textStrong,
          }}
        >
          {remaining <= 0 ? '+' + formatDuration(-remaining) : formatDuration(Math.ceil(remaining))}
        </Txt>
        <Txt size={12} numberOfLines={1} tone='muted'>
          {label}
        </Txt>
      </View>
      <Btn variant='ghost' onPress={() => restTimer.adjust(15)}>
        +15
      </Btn>
      <Btn
        icon={XIcon}
        label={t({ en: 'Skip rest', pl: 'Pomiń przerwę' })}
        variant='ghost'
        onPress={() => restTimer.stop()}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  dock: {
    position: 'absolute',
    left: 12,
    right: 12,
    backgroundColor: colors.surfaceSolid,
    borderColor: colors.primaryBorder,
    borderWidth: 1,
    borderRadius: 40,
    elevation: 10,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
});
