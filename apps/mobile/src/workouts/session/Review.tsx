import { useState } from 'react';
import { View } from 'react-native';
import type { RoutineReview } from '@/pages/workouts/session/routineReview';
import { callApi } from '../../api/callApi';
import { t } from '../../i18n';
import { nav } from '../../navigation/navigation';
import { Btn } from '../../ui/Btn';
import { Card } from '../../ui/Card';
import { Sheet } from '../../ui/Sheet';
import { Txt } from '../../ui/Txt';
import { SetBadges } from '../SetBadges';
import { useWorkoutChange } from '../workouts.query';

type Props = { id: string; review: RoutineReview; compare: () => Promise<void> };

export function Review({ id, review, compare }: Props) {
  const { routineId, routineName, reviewed, plan, changes } = review;
  const [conflict, setConflict] = useState(false);
  const update = useWorkoutChange(
    async () => {
      if (conflict) {
        await compare();
        setConflict(false);
        return;
      }
      return callApi('updateRoutineFromWorkout', {
        routineId,
        workoutId: id,
        reviewed,
        exercises: plan,
      });
    },
    (result) => {
      if (result?.conflict) setConflict(true);
      else if (result) nav.back();
    },
  );
  const keep = () => {
    if (!update.isPending) nav.back();
  };
  return (
    <Sheet
      open
      onClose={keep}
      title={t({
        en: `Update routine “${routineName}”?`,
        pl: `Zaktualizować plan „${routineName}”?`,
      })}
    >
      <Txt tone='muted'>
        {t({
          en: 'Workout saved. Apply these changes to your routine?',
          pl: 'Trening zapisany. Wprowadzić te zmiany w planie?',
        })}
      </Txt>
      {changes.map(({ key, name, before, after, move, setsChanged }) => (
        <Card key={key} style={{ gap: 7 }}>
          <Txt weight='600' tone={!after ? 'danger' : 'strong'}>
            {!before ? '+ ' : ''}
            {!after ? '− ' : ''}
            {name}
          </Txt>
          {move ? (
            <Txt tone='muted'>
              #{move.from} → #{move.to}
            </Txt>
          ) : null}
          {setsChanged || !before || !after ? (
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              {before ? <SetBadges types={before} /> : null}
              {before && after ? <Txt>→</Txt> : null}
              {after ? <SetBadges types={after} /> : null}
            </View>
          ) : null}
        </Card>
      ))}
      {conflict ? (
        <Txt tone='danger'>
          {t({
            en: 'This routine changed elsewhere. Nothing was overwritten.',
            pl: 'Plan zmienił się w innym miejscu. Nic nie nadpisano.',
          })}
        </Txt>
      ) : null}
      <Btn loading={update.isPending} onPress={() => update.mutate()}>
        {conflict
          ? t({ en: 'Compare again', pl: 'Porównaj ponownie' })
          : t({ en: 'Update routine', pl: 'Zaktualizuj plan' })}
      </Btn>
      <Btn variant='outline' disabled={update.isPending} onPress={keep}>
        {t({ en: 'Keep routine unchanged', pl: 'Zostaw plan bez zmian' })}
      </Btn>
    </Sheet>
  );
}
