import { Pressable, StyleSheet, View } from 'react-native';
import type { WorkoutSummary } from '@/pages/workouts/workouts.server';
import { t } from '../i18n';
import { colors } from '../theme';
import { Txt } from '../ui/Txt';
import { compact } from './display';
export function Day({
  day,
  rows,
  today,
  selected,
  outside,
  onPress,
}: {
  day: string;
  rows: WorkoutSummary[];
  today: boolean;
  selected: boolean;
  outside: boolean;
  onPress: () => void;
}) {
  const count = rows.reduce((sum, row) => sum + row.exerciseCount, 0);
  const open = rows.some((row) => !row.endedAt);
  const seconds = rows.reduce((sum, row) => sum + (row.durationSeconds ?? 0), 0);
  const heat = Math.min(4, Math.max(1, Math.ceil(seconds / 1800)));
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole='button'
      accessibilityState={{ selected }}
      style={[styles.day, outside && { opacity: 0.55 }, selected && styles.selected]}
    >
      <View style={[styles.date, today && { backgroundColor: colors.primaryStrong }]}>
        <Txt tone={today || selected ? 'strong' : 'muted'} size={13} weight='500'>
          {Number(day.slice(-2))}
        </Txt>
      </View>
      {rows.length ? (
        <View
          style={[
            styles.tile,
            {
              backgroundColor: open ? colors.successSurface : `rgba(48,119,205,${heat * 0.17})`,
              borderColor: open ? colors.successBorder : colors.primaryBorder,
            },
          ]}
        >
          <Txt size={11} weight='600' numberOfLines={1} adjustsFontSizeToFit>
            {t({ en: `${count} ex.`, pl: `${count} ćw.` })}
          </Txt>
          {open || seconds ? (
            <Txt size={10} numberOfLines={1} adjustsFontSizeToFit tone={open ? 'success' : 'muted'}>
              {open ? '●' : compact(seconds)}
            </Txt>
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );
}
const styles = StyleSheet.create({
  day: {
    width: '14.2857%',
    height: 65,
    alignItems: 'center',
    borderColor: colors.border,
    borderWidth: 0.5,
    padding: 2,
    gap: 2,
  },
  selected: { backgroundColor: colors.primarySurface, borderColor: colors.accent, borderWidth: 1 },
  date: { height: 24, width: 24, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  tile: { borderWidth: 1, width: '100%', alignItems: 'center', borderRadius: 7 },
});
