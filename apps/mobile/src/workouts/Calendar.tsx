import { Day } from './CalendarDay';
import { queryOptions, useQuery } from '@tanstack/react-query';
import ChevronLeftIcon from 'lucide-react-native/icons/chevron-left';
import ChevronRightIcon from 'lucide-react-native/icons/chevron-right';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { FadeIn } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import type { WorkoutSummary } from '@/pages/workouts/workouts.server';
import { callApi } from '../api/callApi';
import { queryClient } from '../api/queryClient';
import { addDays, formatDate, parseLocalDate, t, toLocalDate } from '../i18n';
import { colors } from '../theme';
import { Btn } from '../ui/Btn';
import { tick } from '../ui/haptics';
import { LoadState } from '../ui/States';
import { Txt } from '../ui/Txt';
import { useToday } from '../useToday';
import { compact } from './display';
import { WorkoutRow } from './WorkoutRow';
import { summariesKey } from './workouts.query';

const monday = (date: string) => addDays(date, -((parseLocalDate(date).getDay() + 6) % 7));
function month(date: string, offset = 0) {
  const d = parseLocalDate(date);
  d.setDate(1);
  d.setMonth(d.getMonth() + offset);
  return toLocalDate(d);
}
function calendar(start: string, week: boolean) {
  const from = monday(start);
  const to = addDays(from, week ? 6 : 41);
  return queryOptions({
    queryKey: [...summariesKey, from, to],
    queryFn: () => callApi('getWorkoutCalendar', { from, to }),
  });
}

const duration = (rows: WorkoutSummary[]) =>
  rows.reduce((sum, row) => sum + (row.durationSeconds ?? 0), 0);

/** Six fixed rows keep the agenda still while swiping months. Each page includes adjacent days. */
export function Calendar({ week }: { week: boolean }) {
  const today = useToday();
  const [picked, select] = useState<string | null>(null);
  const date = picked ?? today;
  const start = week ? monday(date) : month(date);
  const first = monday(start);
  const { data, error, refetch } = useQuery(calendar(start, week));
  const days = Array.from({ length: week ? 7 : 42 }, (_, i) => addDays(first, i));
  const rows = data ?? [];
  const current = week ? rows : rows.filter((row) => row.date.startsWith(start.slice(0, 7)));
  const chosen = rows.reduce<WorkoutSummary[]>(
    (list, row) => (row.date === date ? [row, ...list] : list),
    [],
  );
  const seconds = duration(current);
  const title = week
    ? [first, addDays(first, 6)]
        .map((day) => formatDate(day, { day: 'numeric', month: 'short' }))
        .join(' – ')
    : formatDate(start, { month: 'long', year: 'numeric' });
  useEffect(() => {
    for (const direction of [-1, 1])
      void queryClient.prefetchQuery(
        calendar(week ? addDays(start, direction * 7) : month(start, direction), week),
      );
  }, [start, week]);
  const min = month(today, -60);
  const max = month(today, 4);
  const canGoBack = first > min;
  const canGoForward = addDays(start, week ? 7 : 0) < max && (week || month(start, 1) < max);
  function page(direction: number) {
    if (direction < 0 ? !canGoBack : !canGoForward) return;
    tick();
    const next = week ? addDays(start, direction * 7) : month(start, direction);
    const includes = (day: string) => (week ? monday(day) === next : month(day) === next);
    const cached = queryClient.getQueryData(calendar(next, week).queryKey);
    select(includes(today) ? null : (cached?.find((row) => includes(row.date))?.date ?? next));
  }
  const swipe = Gesture.Pan()
    .activeOffsetX([-16, 16])
    .failOffsetY([-12, 12])
    .onEnd((e) => {
      if (Math.abs(e.translationX) > 42) scheduleOnRN(page, e.translationX > 0 ? -1 : 1);
    });
  return (
    <View style={{ gap: 10 }}>
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Txt weight='600' tone='strong' size={18}>
            {title.charAt(0).toUpperCase() + title.slice(1)}
          </Txt>
          <Txt tone='muted' size={13}>
            {data
              ? `${t({ en: 'Workouts', pl: 'Treningi' })}: ${current.length}${seconds ? ' · ' + compact(seconds) : ''}`
              : ' '}
          </Txt>
        </View>
        {date !== today ? (
          <Btn size='sm' variant='ghost' onPress={() => select(null)}>
            {t({ en: 'Today', pl: 'Dziś' })}
          </Btn>
        ) : null}
        <Btn
          icon={ChevronLeftIcon}
          disabled={!canGoBack}
          label={t({ en: 'Previous', pl: 'Wstecz' })}
          variant='ghost'
          onPress={() => page(-1)}
        />
        <Btn
          icon={ChevronRightIcon}
          disabled={!canGoForward}
          label={t({ en: 'Next', pl: 'Dalej' })}
          variant='ghost'
          onPress={() => page(1)}
        />
      </View>
      <GestureDetector gesture={swipe}>
        <View>
          <View style={styles.row}>
            {days.slice(0, 7).map((day) => (
              <Txt key={day} size={12} tone='muted' style={styles.label}>
                {formatDate(day, { weekday: 'short' })}
              </Txt>
            ))}
          </View>
          <Animated.View entering={FadeIn.duration(150)} key={start} style={styles.grid}>
            {days.map((day) => (
              <Day
                key={day}
                day={day}
                outside={!week && month(day) !== start}
                selected={day === date}
                today={day === today}
                onPress={() => {
                  if (day < min || day >= max) return;
                  tick();
                  select(day === today ? null : day);
                }}
                rows={rows.filter((row) => row.date === day)}
              />
            ))}
          </Animated.View>
        </View>
      </GestureDetector>
      {!data ? <LoadState error={error} onRetry={refetch} /> : null}
      {chosen.map((row) => (
        <WorkoutRow key={row.id} workout={row} detailed />
      ))}
      {data && !chosen.length ? (
        <Txt tone='muted' size={14} style={styles.empty}>
          {date === today
            ? t({ en: 'No workout yet today', pl: 'Dziś jeszcze nie było treningu' })
            : t({ en: `No workout on ${date}`, pl: `Brak treningu · ${date}` })}
        </Txt>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  label: { flex: 1, textAlign: 'center', paddingBottom: 5 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: colors.surface,
    borderRadius: 12,
    overflow: 'hidden',
  },
  empty: {
    textAlign: 'center',
    padding: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.primaryBorder,
    borderRadius: 12,
  },
});
