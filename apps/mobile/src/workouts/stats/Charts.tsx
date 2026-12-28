import { ScrollView, View } from 'react-native';
import type { WorkoutStats } from '@/pages/workouts/stats/stats.server';
import { formatDate, t } from '../../i18n';
import { colors } from '../../theme';
import { Card } from '../../ui/Card';
import { Txt } from '../../ui/Txt';

type Bar = { label: string; detail: string; value: number };

function Bars({ bars, title }: { bars: Bar[]; title: string }) {
  const max = Math.max(...bars.map((bar) => bar.value));
  const best = bars.find((bar) => bar.value === max);
  if (!best) return null;
  return (
    <Card title={title + ' · ' + best.detail}>
      <ScrollView
        horizontal
        contentContainerStyle={{ flexGrow: 1, gap: 4, alignItems: 'flex-end' }}
      >
        {bars.map((bar) => (
          <View
            key={bar.detail}
            accessible
            accessibilityLabel={`${bar.detail} · ${bar.value}`}
            style={{
              flex: 1,
              minWidth: bar.label.length > 2 ? 36 : 20,
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Txt weight='500' size={12}>
              {bar.value || ''}
            </Txt>
            <View
              style={{
                height: Math.max(3, (bar.value / max) * 100),
                width: '88%',
                maxWidth: 50,
                borderRadius: 5,
                backgroundColor: bar.value ? colors.primaryStrong : colors.border,
                ...(bar === best && { backgroundColor: colors.accent }),
              }}
            />
            <Txt tone='muted' size={12}>
              {bar.label}
            </Txt>
          </View>
        ))}
      </ScrollView>
    </Card>
  );
}

const parts = [
  { name: { en: 'Morning', pl: 'Rano' }, title: { en: 'Early bird', pl: 'Ranny ptaszek' } },
  {
    name: { en: 'Afternoon', pl: 'Popołudnie' },
    title: { en: 'Afternoon athlete', pl: 'Popołudniowy sportowiec' },
  },
  {
    name: { en: 'Evening', pl: 'Wieczór' },
    title: { en: 'Evening warrior', pl: 'Wieczorny wojownik' },
  },
  { name: { en: 'Night', pl: 'Noc' }, title: { en: 'Night owl', pl: 'Nocny marek' } },
];

/** Bucket the UTC start times in the phone's local time zone. */
function TimeOfDay({ starts }: { starts: string[] }) {
  const counts = [0, 0, 0, 0];
  for (const start of starts) {
    const hour = new Date(start).getHours();
    let index = 3;
    if (hour >= 5 && hour < 12) index = 0;
    if (hour >= 12 && hour < 17) index = 1;
    if (hour >= 17 && hour < 22) index = 2;
    counts[index] = (counts[index] ?? 0) + 1;
  }
  const peak = counts.indexOf(Math.max(...counts));
  const best = parts[peak];
  if (!best || !starts.length) return null;
  return (
    <Card title={t(best.title)}>
      <Txt tone='muted'>
        {t({ en: 'When your workouts start', pl: 'Pora rozpoczęcia treningu' })}
      </Txt>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {parts.map(({ name }, index) => (
          <View
            key={name.en}
            style={{
              flex: 1,
              alignItems: 'center',
              paddingVertical: 12,
              borderRadius: 10,
              backgroundColor: index === peak ? colors.primarySurfaceStrong : colors.inset,
            }}
          >
            <Txt weight='600' size={19}>
              {counts[index]}
            </Txt>
            <Txt size={12} numberOfLines={1} adjustsFontSizeToFit>
              {t(name)}
            </Txt>
          </View>
        ))}
      </View>
    </Card>
  );
}

export function Charts({ stats }: { stats: WorkoutStats }) {
  const weekdays = stats.weekdays.map((value, index) => {
    const day = '2024-01-0' + (index + 1);
    return {
      value,
      label: formatDate(day, { weekday: 'short' }),
      detail: formatDate(day, { weekday: 'long' }),
    };
  });
  const year = stats.period !== 'all';
  const timeline = stats.timeline.map(({ key, sessions }) => ({
    value: sessions,
    label: year ? formatDate(key + '-01', { month: 'narrow' }) : key,
    detail: year ? formatDate(key + '-01', { month: 'long' }) : key,
  }));
  return (
    <>
      <Bars bars={weekdays} title={t({ en: 'Your day', pl: 'Twój dzień' })} />
      <TimeOfDay starts={stats.startedAt} />
      <Bars
        bars={timeline}
        title={
          year
            ? t({ en: 'Busiest month', pl: 'Najaktywniejszy miesiąc' })
            : t({ en: 'Busiest year', pl: 'Najaktywniejszy rok' })
        }
      />
    </>
  );
}
