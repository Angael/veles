import type { CalorieDashboardDay } from '@/pages/calories/calories.api';
import { useQuery } from '@tanstack/react-query';
import { calorieWeekDates } from '@/pages/calories/calorieHelpers';
import ChevronLeftIcon from 'lucide-react-native/icons/chevron-left';
import ChevronRightIcon from 'lucide-react-native/icons/chevron-right';
import { Pressable, StyleSheet, View } from 'react-native';
import { addDays, formatDate, formatWhole, locale, t } from '../i18n';
import { colors, macroColors, radius } from '../theme';
import { weekIndex, weekStart } from '../ui/calendarPages';
import { tick } from '../ui/haptics';
import { Pager } from '../ui/Pager';
import { Txt } from '../ui/Txt';
import { calorieDashboardQueryOptions } from './dashboard.query';

type WeekStripProps = {
  date: string;
  onSelect: (date: string) => void;
  today: string;
};

/** Monday to Sunday with each day's kcal progress. The weeks follow the finger; arrows work too. */
export function WeekStrip({ date, onSelect, today }: WeekStripProps) {
  const week = weekIndex(date);

  /** The previous week opens on its Sunday and the next one on its Monday: the nearest days. */
  function openWeek(next: number) {
    tick();
    const monday = weekStart(next);
    onSelect(next < week ? addDays(monday, 6) : monday);
  }

  return (
    <View style={styles.strip}>
      <Arrow direction={-1} onPress={() => openWeek(week - 1)} />
      <View style={styles.pager}>
        <Pager
          index={week}
          onChange={openWeek}
          renderPage={(index) => (
            <Week date={date} onSelect={onSelect} start={weekStart(index)} today={today} />
          )}
        />
      </View>
      <Arrow direction={1} onPress={() => openWeek(week + 1)} />
    </View>
  );
}

function Week({ date, onSelect, start, today }: WeekStripProps & { start: string }) {
  const { data } = useQuery(calorieDashboardQueryOptions(start));
  return (
    <View style={styles.days}>
      {calorieWeekDates(start).map((day) => (
        <DayButton
          date={day}
          day={data?.days.find((candidate) => candidate.date === day)}
          key={day}
          onPress={() => {
            if (day === date) return;
            tick();
            onSelect(day);
          }}
          selected={day === date}
          today={today}
        />
      ))}
    </View>
  );
}

function Arrow({ direction, onPress }: { direction: -1 | 1; onPress: () => void }) {
  const Icon = direction === 1 ? ChevronRightIcon : ChevronLeftIcon;
  return (
    <Pressable
      accessibilityLabel={
        direction === 1
          ? t({ en: 'Next week', pl: 'Następny tydzień' })
          : t({ en: 'Previous week', pl: 'Poprzedni tydzień' })
      }
      accessibilityRole='button'
      android_ripple={{ borderless: true, color: colors.ripple, radius: 22 }}
      onPress={onPress}
      style={styles.arrow}
    >
      <Icon color={colors.muted} size={18} />
    </Pressable>
  );
}

type DayButtonProps = {
  date: string;
  day: CalorieDashboardDay | undefined;
  onPress: () => void;
  selected: boolean;
  today: string;
};

function DayButton({ date, day, onPress, selected, today }: DayButtonProps) {
  const offPlan = day?.offPlan ?? false;
  const letter = formatDate(date, { weekday: 'narrow' });
  const longDate = formatDate(date, { day: 'numeric', month: 'long', weekday: 'long' });
  const kcal = day ? `, ${formatWhole(day.totals.kcal)} kcal` : '';

  return (
    <Pressable
      accessibilityLabel={`${longDate}${kcal}`}
      accessibilityRole='button'
      accessibilityState={{ selected }}
      android_ripple={{ color: colors.ripple, foreground: true }}
      onPress={onPress}
      style={[
        styles.day,
        date === today ? styles.today : null,
        date > today ? styles.future : null,
        offPlan ? styles.offPlan : null,
        selected ? styles.selected : null,
        selected && offPlan ? styles.selectedOffPlan : null,
      ]}
    >
      <Txt
        maxFontSizeMultiplier={1.1}
        size={12}
        style={{ color: offPlan ? colors.danger : letterColor(date, day, today) }}
      >
        {locale === 'pl' ? letter.toLowerCase() : letter}
      </Txt>
      <Txt
        maxFontSizeMultiplier={1.1}
        size={16}
        style={[styles.number, offPlan ? { color: colors.danger } : null]}
        weight='700'
      >
        {Number(date.slice(-2))}
      </Txt>
      <DayProgress date={date} day={day} today={today} />
    </Pressable>
  );
}

/** Past days show whether the goal was met; today and future days stay neutral. */
function letterColor(date: string, day: CalorieDashboardDay | undefined, today: string) {
  if (date === today) return colors.textStrong;
  if (date > today || !day?.hasLogs) return colors.muted;
  if (day.withinKcalGoal) return macroColors.carbs;
  return day.overKcalGoal ? colors.text : '#bce4f6';
}

function DayProgress({
  date,
  day,
  today,
}: {
  date: string;
  day: CalorieDashboardDay | undefined;
  today: string;
}) {
  if (!day?.goal) return <View style={styles.progressSpace} />;
  const goal = day.goal.kcal;
  const { kcal } = day.totals;
  const share = goal > 0 ? Math.min(1, kcal / goal) : 0;
  const over = date < today && kcal > goal && goal > 0 ? Math.min(1, (kcal - goal) / goal) : 0;
  const pastColor = day.withinKcalGoal ? macroColors.carbs : colors.accent;
  const color = date < today ? pastColor : 'rgba(226, 232, 240, 0.82)';

  return (
    <View style={styles.progress}>
      <View style={[styles.fill, { backgroundColor: color, width: `${share * 100}%` }]} />
      {over > 0 ? <View style={[styles.over, { width: `${over * 100}%` }]} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  arrow: { alignItems: 'center', height: 56, justifyContent: 'center', width: 36 },
  day: {
    alignItems: 'center',
    borderColor: 'transparent',
    borderRadius: 12,
    borderWidth: 1,
    flex: 1,
    height: 58,
    justifyContent: 'center',
    overflow: 'hidden',
    paddingBottom: 6,
  },
  days: { flexDirection: 'row', gap: 3 },
  fill: { height: '100%' },
  future: { opacity: 0.5 },
  number: { fontVariant: ['tabular-nums'] },
  offPlan: { backgroundColor: colors.dangerSurface },
  over: {
    backgroundColor: 'rgba(248, 113, 113, 0.88)',
    height: '100%',
    position: 'absolute',
    right: 0,
  },
  pager: { flex: 1 },
  progress: {
    backgroundColor: 'rgba(148, 163, 184, 0.2)',
    borderRadius: radius.pill,
    bottom: 5,
    height: 4,
    left: 7,
    overflow: 'hidden',
    position: 'absolute',
    right: 7,
  },
  progressSpace: { height: 0 },
  selected: { backgroundColor: colors.surfaceRaised, borderColor: colors.textStrong },
  selectedOffPlan: { backgroundColor: colors.dangerSurface, borderColor: colors.danger },
  strip: {
    alignItems: 'center',
    backgroundColor: colors.inset,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    padding: 3,
  },
  today: { backgroundColor: colors.surfaceRaised },
});
