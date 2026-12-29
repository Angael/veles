import { Pressable, View } from 'react-native';
import type { WorkoutStats, Streak } from '@/pages/workouts/stats/stats.server';
import { formatDate, t } from '../../i18n';
import { nav } from '../../navigation/navigation';
import { colors } from '../../theme';
import { Txt } from '../../ui/Txt';
import { compact } from '../display';

function range({ from, to }: Streak) {
  return from === to ? from : from + ' – ' + to;
}

export function Highlights({ stats }: { stats: WorkoutStats }) {
  const {
    firstSession: first,
    weekStreak: weeks,
    dayStreak: days,
    favouriteRoutine: plan,
    longestSession: longest,
  } = stats;
  return (
    <>
      <Txt size={19} weight='600'>
        {t({ en: 'Highlights', pl: 'Wyróżnienia' })}
      </Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {first ? (
          <Tile
            title={t({ en: 'Where it started', pl: 'Pierwszy trening' })}
            value={formatDate(first.date, { day: 'numeric', month: 'short', year: 'numeric' })}
            note={first.name}
            open={() => nav.open('Workout', { id: first.id })}
          />
        ) : null}
        {weeks ? (
          <Tile
            title={t({ en: 'Longest weekly streak', pl: 'Najdłuższa seria tygodni' })}
            value={String(weeks.length)}
            note={range(weeks)}
          />
        ) : null}
        {days && days.length > 1 ? (
          <Tile
            title={t({ en: 'Days in a row', pl: 'Dni z rzędu' })}
            value={String(days.length)}
            note={range(days)}
          />
        ) : null}
        {plan ? (
          <Tile
            title={t({ en: 'Favourite routine', pl: 'Ulubiony plan' })}
            value={plan.name}
            note={plan.sessions + '×'}
            open={() => nav.open('Routine', { id: plan.id })}
          />
        ) : null}
        {longest ? (
          <Tile
            title={t({ en: 'Longest workout', pl: 'Najdłuższy trening' })}
            value={compact(longest.seconds)}
            note={longest.name + ' · ' + longest.date}
            open={() => nav.open('Workout', { id: longest.id })}
          />
        ) : null}
        <Tile
          title={t({ en: 'New exercises tried', pl: 'Nowe ćwiczenia' })}
          value={String(stats.newExercises)}
          note={t({ en: `${stats.exercises} in total`, pl: `Łącznie: ${stats.exercises}` })}
        />
      </View>
    </>
  );
}

function Tile({
  title,
  value,
  note,
  open,
}: {
  title: string;
  value: string;
  note: string;
  open?: () => void;
}) {
  return (
    <Pressable
      onPress={open}
      disabled={!open}
      android_ripple={{ color: colors.ripple }}
      style={{
        flexBasis: '47%',
        flexGrow: 1,
        borderRadius: 16,
        padding: 14,
        gap: 6,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <Txt tone='muted' size={13}>
        {title}
      </Txt>
      <Txt weight='600' tone='strong' size={19}>
        {value}
      </Txt>
      <Txt size={13} style={{ color: open ? colors.accent : colors.muted }}>
        {note}
      </Txt>
    </Pressable>
  );
}
