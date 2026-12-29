import { useQuery } from '@tanstack/react-query';
import PlayIcon from 'lucide-react-native/icons/play';
import PlusIcon from 'lucide-react-native/icons/plus';
import DumbbellIcon from 'lucide-react-native/icons/dumbbell';
import HistoryIcon from 'lucide-react-native/icons/history';
import SparklesIcon from 'lucide-react-native/icons/sparkles';
import type { KeyboardAwareScrollViewRef } from 'react-native-keyboard-controller';
import { useRef, useState } from 'react';
import { View } from 'react-native';
import { queryClient } from '../api/queryClient';
import { t } from '../i18n';
import { nav } from '../navigation/navigation';
import { Btn } from '../ui/Btn';
import { Fab } from '../ui/Fab';
import { Menu } from '../ui/Menu';
import { Screen } from '../ui/Screen';
import { Segmented } from '../ui/Segmented';
import { LoadState } from '../ui/States';
import { useRefresh } from '../ui/useRefresh';
import { Calendar } from './Calendar';
import { RoutineList } from './routines/RoutineList';
import { workoutsKey, workouts, routines, useStart } from './workouts.query';

export function WorkoutsScreen() {
  const scroll = useRef<KeyboardAwareScrollViewRef>(null);
  const sessions = useQuery(workouts);
  const plans = useQuery(routines);
  const [period, setPeriod] = useState<'week' | 'month'>('month');
  const [open, setOpen] = useState(false);
  const refresh = useRefresh(() => queryClient.invalidateQueries({ queryKey: workoutsKey }));
  const active = sessions.data?.find((row) => !row.endedAt);
  const choices = plans.data?.filter((plan) => !plan.archived) ?? [];
  const start = useStart();
  const label = t({ en: 'Start workout', pl: 'Rozpocznij trening' });
  function begin() {
    if (start.isPending) return;
    if (active) nav.open('Workout', { id: active.id });
    else if (choices.length) setOpen(true);
    else start.mutate(undefined);
  }
  return (
    <Screen
      kind='section'
      scrollRef={scroll}
      title={t({ en: 'Workouts', pl: 'Treningi' })}
      {...refresh}
      actions={
        <View style={{ width: 190 }}>
          <Segmented
            label={t({ en: 'Period', pl: 'Okres' })}
            value={period}
            options={[
              { value: 'week', label: t({ en: 'Week', pl: 'Tydzień' }) },
              { value: 'month', label: t({ en: 'Month', pl: 'Miesiąc' }) },
            ]}
            onChange={(value) => {
              scroll.current?.scrollTo({ y: 0, animated: false });
              setPeriod(value);
            }}
          />
        </View>
      }
      floating={
        sessions.data && plans.data ? (
          <Fab icon={active ? PlayIcon : PlusIcon} onPress={begin}>
            {active ? t({ en: 'Continue workout', pl: 'Kontynuuj trening' }) : label}
          </Fab>
        ) : null
      }
    >
      <Calendar week={period === 'week'} />
      <View style={{ flexDirection: 'row', gap: 6 }}>
        <Btn
          style={{ flex: 1 }}
          size='sm'
          variant='outline'
          icon={SparklesIcon}
          onPress={() => nav.open('WorkoutStats')}
        >
          {t({ en: 'Training replay', pl: 'Podsumowanie' })}
        </Btn>
        <Btn
          style={{ flex: 1 }}
          size='sm'
          variant='outline'
          icon={HistoryIcon}
          onPress={() => nav.open('WorkoutHistory')}
        >
          {t({ en: 'All workouts', pl: 'Historia' })}
        </Btn>
      </View>
      {!sessions.data ? <LoadState error={sessions.error} onRetry={sessions.refetch} /> : null}
      {plans.data ? (
        <RoutineList routines={plans.data} />
      ) : (
        <LoadState error={plans.error} onRetry={plans.refetch} />
      )}
      <Btn icon={DumbbellIcon} variant='outline' onPress={() => nav.open('Exercises')}>
        {t({ en: 'Exercise library', pl: 'Biblioteka ćwiczeń' })}
      </Btn>
      <Menu
        open={open}
        onClose={() => setOpen(false)}
        title={label}
        items={[
          {
            icon: PlusIcon,
            label: t({ en: 'Empty workout', pl: 'Pusty trening' }),
            onPress: () => start.mutate(undefined),
          },
          ...choices.map((plan) => ({
            key: plan.id,
            icon: DumbbellIcon,
            label: plan.name,
            description: plan.exerciseNames.slice(0, 4).join(' · '),
            onPress: () => start.mutate(plan.id),
          })),
        ]}
      />
    </Screen>
  );
}
