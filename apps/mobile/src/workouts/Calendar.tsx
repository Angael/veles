import { Day } from './CalendarDay';
import { queryOptions, useQuery } from '@tanstack/react-query';
import ChevronLeftIcon from 'lucide-react-native/icons/chevron-left';
import ChevronRightIcon from 'lucide-react-native/icons/chevron-right';
import { memo, useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { WorkoutSummary } from '@/pages/workouts/workouts.server';
import { callApi } from '../api/callApi';
import { queryClient } from '../api/queryClient';
import { addDays, formatDate, t } from '../i18n';
import { colors } from '../theme';
import { Btn } from '../ui/Btn';
import { monthIndex, monthStart, weekIndex, weekStart } from '../ui/calendarPages';
import { tick } from '../ui/haptics';
import { Pager } from '../ui/Pager';
import { LoadState } from '../ui/States';
import { Txt } from '../ui/Txt';
import { useToday } from '../useToday';
import { compact } from './display';
import { WorkoutRow } from './WorkoutRow';
import { summariesKey } from './workouts.query';

/** One page: a week, or six fixed rows, so the list below stays still. */
function pageStart(index: number, week: boolean) {
  return week ? weekStart(index) : weekStart(weekIndex(monthStart(index)));
}

function pageDays(index: number, week: boolean) {
  const first = pageStart(index, week);
  return Array.from({ length: week ? 7 : 42 }, (_, day) => addDays(first, day));
}

function calendar(index: number, week: boolean) {
  const from = pageStart(index, week);
  const to = addDays(from, week ? 6 : 41);
  return queryOptions({
    queryKey: [...summariesKey, from, to],
    queryFn: () => callApi('getWorkoutCalendar', { from, to }),
  });
}

/** Five years back and three months ahead. */
function limits(today: string) {
  const month = monthIndex(today);
  return { first: monthStart(month - 60), last: addDays(monthStart(month + 4), -1) };
}

const duration = (rows: WorkoutSummary[]) =>
  rows.reduce((sum, row) => sum + (row.durationSeconds ?? 0), 0);

/** Workouts by week or month; the pages follow the finger. Below is the chosen day. */
export function Calendar({ week }: { week: boolean }) {
  const today = useToday();
  const [picked, select] = useState<string | null>(null);
  const date = picked ?? today;
  const toIndex = week ? weekIndex : monthIndex;
  const index = toIndex(date);
  const { data, error, refetch } = useQuery(calendar(index, week));
  const firstDay = pageStart(index, week);
  const rows = data ?? [];
  const current = week ? rows : rows.filter((row) => monthIndex(row.date) === index);
  const chosen = rows.reduce<WorkoutSummary[]>(
    (list, row) => (row.date === date ? [row, ...list] : list),
    [],
  );
  const seconds = duration(current);
  const title = week
    ? [firstDay, addDays(firstDay, 6)]
        .map((day) => formatDate(day, { day: 'numeric', month: 'short' }))
        .join(' – ')
    : formatDate(monthStart(index), { month: 'long', year: 'numeric' });
  const { first, last } = limits(today);
  const min = toIndex(first);
  const max = toIndex(last);

  function openPage(next: number) {
    if (next < min || next > max) return;
    tick();
    const includes = (day: string) => toIndex(day) === next;
    const cached = queryClient.getQueryData(calendar(next, week).queryKey);
    const start = week ? weekStart(next) : monthStart(next);
    select(includes(today) ? null : (cached?.find((row) => includes(row.date))?.date ?? start));
  }

  const pick = useCallback(
    (day: string) => {
      const range = limits(today);
      if (day < range.first || day > range.last) return;
      tick();
      select(day === today ? null : day);
    },
    [today],
  );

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
          disabled={index <= min}
          label={t({ en: 'Previous', pl: 'Wstecz' })}
          variant='ghost'
          onPress={() => openPage(index - 1)}
        />
        <Btn
          icon={ChevronRightIcon}
          disabled={index >= max}
          label={t({ en: 'Next', pl: 'Dalej' })}
          variant='ghost'
          onPress={() => openPage(index + 1)}
        />
      </View>
      <View>
        <View style={styles.row}>
          {pageDays(index, week)
            .slice(0, 7)
            .map((day) => (
              <Txt key={day} size={12} tone='muted' style={styles.label}>
                {formatDate(day, { weekday: 'short' })}
              </Txt>
            ))}
        </View>
        <Pager
          // Weeks and months count differently, so each has its own row of pages.
          key={week ? 'week' : 'month'}
          index={index}
          max={max}
          min={min}
          onChange={openPage}
          renderPage={(page) => (
            <Page index={page} onPick={pick} selected={date} today={today} week={week} />
          )}
        />
      </View>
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

type PageProps = {
  index: number;
  onPick: (day: string) => void;
  selected: string;
  today: string;
  week: boolean;
};

const Page = memo(function Page({ index, onPick, selected, today, week }: PageProps) {
  const { data } = useQuery(calendar(index, week));
  return (
    <View style={styles.grid}>
      {pageDays(index, week).map((day) => (
        <Day
          key={day}
          day={day}
          outside={!week && monthIndex(day) !== index}
          selected={day === selected}
          today={day === today}
          onPress={() => onPick(day)}
          rows={data?.filter((row) => row.date === day) ?? []}
        />
      ))}
    </View>
  );
});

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
