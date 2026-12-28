import { useQuery } from '@tanstack/react-query';
import ChevronRightIcon from 'lucide-react-native/icons/chevron-right';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import type { WorkoutSummary } from '@/pages/workouts/workouts.server';
import { floorDuration, SET_BADGE } from '@/pages/workouts/metrics';
import { formatDate, formatWhole, parseLocalDate, t } from '../i18n';
import { nav } from '../navigation/navigation';
import { colors } from '../theme';
import { Card } from '../ui/Card';
import { longPressFeedback } from '../ui/haptics';
import { LoadState } from '../ui/States';
import { Txt } from '../ui/Txt';
import { describe, elapsed } from './display';
import { WorkoutMenu } from './WorkoutMenu';
import { sessionOptions } from './workouts.query';

export function Clock({ start, floor = 0 }: { start: string | null; floor?: number }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const value = floorDuration(start ? (now - Date.parse(start)) / 1000 : null, floor);
  return (
    <Txt tone='success' weight='600' style={{ fontVariant: ['tabular-nums'] }}>
      {value === null ? '—' : elapsed(value)}
    </Txt>
  );
}

function relative(day: string, today: string) {
  const days = Math.round(
    (parseLocalDate(today).getTime() - parseLocalDate(day).getTime()) / 86400000,
  );
  if (Math.abs(days) > 6) return '';
  if (!days) return t({ en: 'Today', pl: 'Dziś' });
  if (days === 1) return t({ en: 'Yesterday', pl: 'Wczoraj' });
  if (days === -1) return t({ en: 'Tomorrow', pl: 'Jutro' });
  if (days < 0) return t({ en: `in ${-days} days`, pl: `za ${-days} dni` });
  return t({ en: `${days} days ago`, pl: `${days} dni temu` });
}
export function WorkoutRow({
  today,
  workout,
  detailed = false,
}: {
  workout: WorkoutSummary;
  detailed?: boolean;
  today?: string;
}) {
  const when = today ? relative(workout.date, today) : '';
  const [menu, setMenu] = useState(false);
  const { id, name, date, endedAt, startedAt, durationSeconds, exerciseCount, doneSets, volumeKg } =
    workout;
  return (
    <>
      <Pressable
        onPress={() => nav.open('Workout', { id })}
        onLongPress={() => {
          longPressFeedback();
          setMenu(true);
        }}
        android_ripple={{ color: colors.ripple }}
      >
        <Card
          style={[
            { gap: 7 },
            !endedAt && {
              borderColor: colors.successBorder,
              backgroundColor: colors.primarySurfaceStrong,
            },
          ]}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Txt style={{ flex: 1 }} tone='muted' size={13}>
              {formatDate(date, { weekday: 'long' })} · {date}
              {when ? ' · ' + when : ''}
            </Txt>
            {endedAt ? null : (
              <Txt size={13} tone='success'>
                {t({ en: '● In progress', pl: '● W toku' })}
              </Txt>
            )}
            <ChevronRightIcon color={colors.muted} size={16} />
          </View>
          <Txt weight='600' size={17} tone='strong'>
            {name}
          </Txt>
          {detailed ? <Breakdown id={id} /> : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {endedAt && durationSeconds !== null ? (
              <Txt weight='600' size={14}>
                {elapsed(durationSeconds)}
              </Txt>
            ) : null}
            {!endedAt ? <Clock start={startedAt} /> : null}
            <Txt size={13} tone='muted'>
              {t({
                en: `Exercises: ${exerciseCount} · Sets: ${doneSets}`,
                pl: `Ćwiczenia: ${exerciseCount} · Serie: ${doneSets}`,
              })}
            </Txt>
            {volumeKg > 0 ? (
              <Txt size={13} tone='muted'>
                {formatWhole(volumeKg)} kg
              </Txt>
            ) : null}
          </View>
        </Card>
      </Pressable>
      <WorkoutMenu workout={workout} open={menu} close={() => setMenu(false)} />
    </>
  );
}

function Breakdown({ id }: { id: string }) {
  const { data, error, refetch } = useQuery(sessionOptions(id));
  if (!data) return <LoadState error={error} onRetry={refetch} />;
  return data.slots.map((slot) => {
    const done = slot.sets.filter((set) => set.done);
    return (
      <View key={slot.id} style={{ gap: 4 }}>
        <Txt weight='500' size={14}>
          {slot.name}
        </Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
          {done.length ? (
            done.map((set) => (
              <Txt
                key={set.id}
                size={12}
                tone='muted'
                style={{ backgroundColor: colors.inset, borderRadius: 8, padding: 5 }}
              >
                {set.type !== 'normal' ? t(SET_BADGE[set.type]) + ' ' : ''}
                {describe(set, slot.measure)}
              </Txt>
            ))
          ) : (
            <Txt size={13} tone='muted'>
              {t({ en: 'No sets done', pl: 'Brak wykonanych serii' })}
            </Txt>
          )}
        </View>
        {slot.note ? (
          <Txt tone='muted' size={13}>
            {slot.note}
          </Txt>
        ) : null}
      </View>
    );
  });
}
