import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import type { StatsPeriod, WorkoutStats } from '@/pages/workouts/stats/stats.server';
import { callApi } from '../../api/callApi';
import { formatWhole, t } from '../../i18n';
import { colors } from '../../theme';
import { Card } from '../../ui/Card';
import { Chip } from '../../ui/Chip';
import { Screen } from '../../ui/Screen';
import { EmptyState, LoadState } from '../../ui/States';
import { Txt } from '../../ui/Txt';
import { useRefresh } from '../../ui/useRefresh';
import { summariesKey } from '../workouts.query';
import { Highlights } from './Highlights';
import { Charts } from './Charts';

export function WorkoutStatsScreen() {
  const [period, setPeriod] = useState<StatsPeriod>(() => new Date().getFullYear());
  const { data, error, refetch } = useQuery({
    queryKey: [...summariesKey, 'stats', period],
    queryFn: () => callApi('getWorkoutStats', { period }),
  });
  const refresh = useRefresh(refetch);
  const years = data?.years ?? [];
  const shown = period === 'all' || years.includes(period) ? years : [period, ...years];
  return (
    <Screen title={t({ en: 'Training replay', pl: 'Podsumowanie treningów' })} {...refresh}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8 }}
      >
        {shown.map((year) => (
          <Chip key={year} active={year === period} onPress={() => setPeriod(year)}>
            {String(year)}
          </Chip>
        ))}
        <Chip active={period === 'all'} onPress={() => setPeriod('all')}>
          {t({ en: 'All time', pl: 'Cały czas' })}
        </Chip>
      </ScrollView>
      {!data ? <LoadState error={error} onRetry={refetch} /> : null}
      {data && !data.sessions ? (
        <EmptyState
          title={t({ en: 'Nothing to replay yet', pl: 'Na razie nie ma czego podsumować' })}
          text={t({
            en: 'Log a few workouts in this period to see your highlights.',
            pl: 'Zapisz kilka treningów w tym okresie, by zobaczyć podsumowanie.',
          })}
        />
      ) : null}
      {data && data.sessions > 0 ? (
        <>
          <Overview stats={data} />
          <Charts stats={data} />
          <Highlights stats={data} />
        </>
      ) : null}
    </Screen>
  );
}

function Overview({ stats }: { stats: WorkoutStats }) {
  const { period, sessions, activeDays, totalSeconds, exercises, topExercises } = stats;
  const top = topExercises[0];
  const facts = [
    { label: t({ en: 'Active days', pl: 'Aktywne dni' }), value: activeDays },
    { label: t({ en: 'Hours trained', pl: 'Godziny treningu' }), value: totalSeconds / 3600 },
    { label: t({ en: 'Exercises', pl: 'Ćwiczenia' }), value: exercises },
  ];
  return (
    <>
      <Card
        style={{ backgroundColor: colors.primarySurface, borderColor: colors.primaryBorder }}
        title={
          period === 'all'
            ? t({ en: 'Your training so far', pl: 'Twoje treningi do tej pory' })
            : t({ en: `Your ${period} in training`, pl: `Twój rok ${period} w treningach` })
        }
      >
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 12 }}>
          <Txt weight='700' size={52} style={{ color: colors.accent }}>
            {formatWhole(sessions)}
          </Txt>
          <Txt weight='500' size={18}>
            {t({ en: 'Workouts', pl: 'Treningi' })}
          </Txt>
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {facts.map(({ value, label }) => (
            <View key={label} style={{ flex: 1 }}>
              <Txt weight='600' size={21}>
                {formatWhole(value)}
              </Txt>
              <Txt size={13} tone='muted'>
                {label}
              </Txt>
            </View>
          ))}
        </View>
      </Card>
      {top ? (
        <Card title={t({ en: 'Your top exercises', pl: 'Twoje ulubione ćwiczenia' })}>
          <Txt tone='muted'>
            {t({
              en: `${top.name} featured in ${formatWhole(top.share * 100)}% of your workouts.`,
              pl: `${top.name} pojawia się w ${formatWhole(top.share * 100)}% treningów.`,
            })}
          </Txt>
          {topExercises.map((item, index) => (
            <View key={item.id} style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Txt tone='muted'>{index + 1}</Txt>
                <Txt weight='500' style={{ flex: 1 }}>
                  {item.name}
                </Txt>
                <Txt>{item.sessions}×</Txt>
              </View>
              <View style={{ backgroundColor: colors.inset, borderRadius: 6 }}>
                <View
                  style={{
                    backgroundColor: index ? colors.primaryStrong : colors.accent,
                    height: 7,
                    borderRadius: 6,
                    width: `${(100 * item.sessions) / top.sessions}%`,
                  }}
                />
              </View>
            </View>
          ))}
        </Card>
      ) : null}
    </>
  );
}
