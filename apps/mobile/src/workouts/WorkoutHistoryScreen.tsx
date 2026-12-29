import { useQuery } from '@tanstack/react-query';
import { FlatList } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '../i18n';
import { Screen } from '../ui/Screen';
import { LoadState } from '../ui/States';
import { Txt } from '../ui/Txt';
import { useRefresh } from '../ui/useRefresh';
import { useToday } from '../useToday';
import { WorkoutRow } from './WorkoutRow';
import { workouts } from './workouts.query';

export function WorkoutHistoryScreen() {
  const { data, error, refetch } = useQuery(workouts);
  const today = useToday();
  const refresh = useRefresh(refetch);
  const { bottom } = useSafeAreaInsets();
  return (
    <Screen scroll={false} title={t({ en: 'All workouts', pl: 'Wszystkie treningi' })}>
      {data ? (
        <FlatList
          {...refresh}
          data={data}
          renderItem={({ item }) => <WorkoutRow workout={item} today={today} />}
          contentContainerStyle={{ padding: 12, gap: 12, paddingBottom: bottom + 24 }}
          ListEmptyComponent={<Txt>{t({ en: 'No workouts yet', pl: 'Brak treningów' })}</Txt>}
        />
      ) : (
        <LoadState error={error} onRetry={refetch} />
      )}
    </Screen>
  );
}
