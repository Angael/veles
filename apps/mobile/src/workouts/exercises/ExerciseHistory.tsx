import { useQuery } from '@tanstack/react-query';
import { View } from 'react-native';
import { type Measure, workingSetNumbers, SHORT_DAY } from '@/pages/workouts/metrics';
import { callApi } from '../../api/callApi';
import { formatDate, t } from '../../i18n';
import { Card } from '../../ui/Card';
import { Sheet } from '../../ui/Sheet';
import { LoadState } from '../../ui/States';
import { Txt } from '../../ui/Txt';
import { describe } from '../display';
import { Badge } from '../SetBadges';
import { exercisesKey } from '../workouts.query';

type Props = {
  exerciseId: string;
  excludeWorkoutId?: string;
  name: string;
  measure: Measure;
  close: () => void;
};

export function ExerciseHistory({ exerciseId, excludeWorkoutId, name, measure, close }: Props) {
  const { data, error, refetch } = useQuery({
    queryKey: [...exercisesKey, 'history', exerciseId, excludeWorkoutId],
    queryFn: () => callApi('getExerciseHistory', { exerciseId, excludeWorkoutId }),
  });
  return (
    <Sheet open onClose={close} title={name}>
      {!data ? <LoadState error={error} onRetry={refetch} /> : null}
      {data?.length === 0 ? (
        <Txt tone='muted'>
          {t({ en: 'No earlier workouts', pl: 'Brak wcześniejszych treningów' })}
        </Txt>
      ) : null}
      {data?.map((entry) => {
        const numbers = workingSetNumbers(entry.sets);
        return (
          <Card key={entry.id} style={{ gap: 7 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Txt weight='600'>{formatDate(entry.date, { ...SHORT_DAY, year: 'numeric' })}</Txt>
              <Txt tone='muted' size={14}>
                #{entry.position} / {entry.exerciseCount}
              </Txt>
            </View>
            <Txt tone='muted'>{entry.workoutName}</Txt>
            {entry.sets.length ? (
              entry.sets.map((set, index) => (
                <View key={set.id} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                  <Badge type={set.type} number={numbers[index] ?? 0} />
                  <Txt style={{ flex: 1 }} weight='500'>
                    {describe(set, measure)}
                  </Txt>
                </View>
              ))
            ) : (
              <Txt tone='muted'>{t({ en: 'No sets done', pl: 'Brak wykonanych serii' })}</Txt>
            )}
            {entry.note ? (
              <Txt selectable tone='muted'>
                {entry.note}
              </Txt>
            ) : null}
          </Card>
        );
      })}
    </Sheet>
  );
}
