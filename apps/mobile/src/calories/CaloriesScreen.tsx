import type { CalorieLog } from '@/pages/calories/calories.api';
import { calorieWeekStart, productCountText } from '@/pages/calories/calorieHelpers';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useQueryClient } from '@tanstack/react-query';
import CalendarDaysIcon from 'lucide-react-native/icons/calendar-days';
import { useEffect, useRef, useState } from 'react';
import { BackHandler } from 'react-native';
import type { KeyboardAwareScrollViewRef } from 'react-native-keyboard-controller';
import { addDays, formatWhole, t } from '../i18n';
import { nav, type TabParams } from '../navigation/navigation';
import { Btn } from '../ui/Btn';
import { confirm } from '../ui/confirm';
import { Screen } from '../ui/Screen';
import { LoadState } from '../ui/States';
import { useRefresh } from '../ui/useRefresh';
import { useToday } from '../useToday';
import { AddMenu } from './AddMenu';
import {
  calorieDashboardKey,
  calorieDashboardQueryOptions,
  useCalorieDay,
} from './dashboard.query';
import { DayLogs } from './DayLogs';
import { DayNote } from './DayNote';
import { DaySummary } from './DaySummary';
import { DaySwipe } from './DaySwipe';
import { useDeleteLogsMutation } from './foodLogs.query';
import { type LogAction, LogActionSheets } from './LogActionSheets';
import { photoScansKey } from './photoScans.query';
import { PinnedSummary } from './PinnedSummary';
import { type SelectionAction, SelectionBar } from './SelectionBar';
import { receivedSharesQueryOptions } from './shares.query';
import { WeekStrip } from './WeekStrip';

/** Food diary of one day. Without a date it shows today, also after midnight. */
export function CaloriesScreen({ navigation, route }: BottomTabScreenProps<TabParams, 'Calories'>) {
  const today = useToday();
  const date = route.params?.date ?? today;
  const { data, day, error, refetch } = useCalorieDay(date);
  const queryClient = useQueryClient();
  const deleteLogs = useDeleteLogsMutation();
  const refresh = useRefresh(() =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: calorieDashboardKey }),
      queryClient.invalidateQueries({ queryKey: photoScansKey }),
      queryClient.invalidateQueries({ queryKey: receivedSharesQueryOptions.queryKey }),
    ]),
  );
  const scrollRef = useRef<KeyboardAwareScrollViewRef>(null);
  const macrosBottom = useRef(Number.POSITIVE_INFINITY);
  const [pinned, setPinned] = useState(false);
  const [selection, setSelection] = useState<string[]>([]);
  const [action, setAction] = useState<LogAction | null>(null);
  const [menuLog, setMenuLog] = useState<CalorieLog | null>(null);

  const selectedLogs = day?.logs.filter((log) => selection.includes(log.id)) ?? [];
  const selectedIds = selectedLogs.map((log) => log.id);
  const selecting = selectedIds.length > 0;

  function selectDay(next: string) {
    setSelection([]);
    navigation.setParams({ date: next === today ? undefined : next });
  }

  /** The previous week opens on its Sunday and the next one on its Monday: the nearest days. */
  function shiftWeek(direction: -1 | 1) {
    selectDay(addDays(calorieWeekStart(date), direction === -1 ? -1 : 7));
  }

  // The weeks next to this one are ready before the user swipes.
  useEffect(() => {
    for (const offset of [-7, 7]) {
      void queryClient.prefetchQuery(calorieDashboardQueryOptions(addDays(date, offset)));
    }
  }, [date, queryClient]);

  // The selection bar takes the place of the dock, and Back closes it first.
  useEffect(() => {
    navigation.setOptions({ tabBarStyle: selecting ? { display: 'none' } : undefined });
    if (!selecting) return undefined;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!navigation.isFocused()) return false;
      setSelection([]);
      return true;
    });
    return () => subscription.remove();
  }, [navigation, selecting]);

  async function deleteSelected() {
    const products = t(productCountText(selectedLogs.length));
    const kcal = formatWhole(selectedLogs.reduce((sum, log) => sum + log.kcal, 0));
    const ok = await confirm({
      action: t({ en: 'Delete', pl: 'Usuń' }),
      message: t({
        en: `They are removed from this day, taking ${kcal} kcal off your total. This can't be undone.`,
        pl: `Zostaną usunięte z tego dnia, co odejmie ${kcal} kcal od sumy. Tego nie można cofnąć.`,
      }),
      title: t({ en: `Delete ${products}?`, pl: `Usunąć ${products}?` }),
    });
    if (!ok) return;
    deleteLogs.mutate({ date, ids: selectedIds });
    setSelection([]);
  }

  function runSelectionAction(kind: SelectionAction) {
    if (kind === 'delete') void deleteSelected();
    else if (kind === 'recipe') nav.open('CreateRecipe', { logIds: selectedIds });
    else setAction({ kind, logs: selectedLogs });
  }

  return (
    <Screen
      {...refresh}
      actions={
        date === today ? null : (
          <Btn icon={CalendarDaysIcon} onPress={() => selectDay(today)}>
            {t({ en: 'Today', pl: 'Dzisiaj' })}
          </Btn>
        )
      }
      floating={
        <>
          {selecting ? (
            <SelectionBar
              count={selectedIds.length}
              onAction={runSelectionAction}
              onClear={() => setSelection([])}
            />
          ) : (
            <AddMenu date={date} />
          )}
          {pinned && day ? (
            <PinnedSummary
              goal={day.goal}
              onPress={() => scrollRef.current?.scrollTo({ animated: true, y: 0 })}
              totals={day.totals}
            />
          ) : null}
        </>
      }
      kind='section'
      onScrollY={(y) => setPinned(y > macrosBottom.current)}
      scrollRef={scrollRef}
      title={t({ en: 'Calories', pl: 'Kalorie' })}
    >
      <WeekStrip
        date={date}
        days={data?.days}
        onSelect={selectDay}
        onShiftWeek={shiftWeek}
        today={today}
      />
      {day ? (
        <>
          <DaySwipe onSwipe={(direction) => selectDay(addDays(date, direction))}>
            <DaySummary
              goal={day.goal}
              onMacrosBottom={(y) => {
                macrosBottom.current = y;
              }}
              totals={day.totals}
            />
          </DaySwipe>
          <DayNote date={date} key={date} note={day.note} offPlan={day.offPlan} />
          <DayLogs
            day={day}
            key={`logs-${date}`}
            menuLog={menuLog}
            onAction={setAction}
            onMenu={setMenuLog}
            onSelect={setSelection}
            selectedIds={selectedIds}
          />
        </>
      ) : (
        <LoadState error={error} onRetry={refetch} />
      )}
      <LogActionSheets
        action={action}
        date={date}
        onClose={() => setAction(null)}
        onDone={() => {
          setAction(null);
          setSelection([]);
        }}
      />
    </Screen>
  );
}
