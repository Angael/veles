import { useQuery } from '@tanstack/react-query';
import EllipsisIcon from 'lucide-react-native/icons/ellipsis';
import PencilIcon from 'lucide-react-native/icons/pencil';
import PlayIcon from 'lucide-react-native/icons/play';
import { useState } from 'react';
import { View } from 'react-native';
import { MEASURE_LABELS } from '@/pages/workouts/metrics';
import { callApi } from '../../api/callApi';
import { t } from '../../i18n';
import { nav, type ScreenProps } from '../../navigation/navigation';
import { Btn } from '../../ui/Btn';
import { Card } from '../../ui/Card';
import { Screen } from '../../ui/Screen';
import { LoadState } from '../../ui/States';
import { Txt } from '../../ui/Txt';
import { useRefresh } from '../../ui/useRefresh';
import { EditName } from '../EditName';
import { SetBadges } from '../SetBadges';
import { routineOptions, useStart, workouts } from '../workouts.query';
import { lastUsed } from './RoutineList';
import { RoutineMenu } from './RoutineMenu';

export function RoutineScreen({
  route: {
    params: { id },
  },
}: ScreenProps<'Routine'>) {
  const { data: plan, error, refetch } = useQuery(routineOptions(id));
  const sessions = useQuery(workouts);
  const refresh = useRefresh(refetch, sessions.refetch);
  const start = useStart(true);
  const active = sessions.data?.find((row) => !row.endedAt);
  const [menu, setMenu] = useState(false);
  const [edit, setEdit] = useState(false);
  return (
    <Screen
      title={t({ en: 'Routine', pl: 'Plan' })}
      {...refresh}
      actions={
        <Btn
          icon={EllipsisIcon}
          label={t({ en: 'Routine actions', pl: 'Akcje planu' })}
          onPress={() => setMenu(true)}
          variant='ghost'
        />
      }
    >
      {!plan ? (
        <LoadState error={error} onRetry={refetch} />
      ) : (
        <>
          <Card
            title={plan.name}
            trailing={
              <Btn
                icon={PencilIcon}
                variant='ghost'
                label={t({ en: 'Edit', pl: 'Edytuj' })}
                onPress={() => setEdit(true)}
              />
            }
          >
            {plan.description ? <Txt>{plan.description}</Txt> : null}
            <Txt tone='muted'>{lastUsed(plan.lastUsed)}</Txt>
            {plan.archived ? (
              <Txt tone='muted'>
                {t({
                  en: 'Archived · hidden from the start menu',
                  pl: 'W archiwum · ukryty w menu startowym',
                })}
              </Txt>
            ) : null}
          </Card>
          <Btn
            icon={PlayIcon}
            size='lg'
            loading={start.isPending}
            onPress={() => (active ? nav.open('Workout', { id: active.id }) : start.mutate(id))}
          >
            {active
              ? t({ en: 'Continue open workout', pl: 'Kontynuuj otwarty trening' })
              : t({ en: 'Start routine', pl: 'Rozpocznij plan' })}
          </Btn>
          {plan.exercises.map((exercise, index) => (
            <Card
              key={exercise.id}
              style={{ flexDirection: 'row', alignItems: 'center', padding: 12 }}
            >
              <Txt tone='muted'>{index + 1}</Txt>
              <View style={{ flex: 1 }}>
                <Txt weight='600'>{exercise.name}</Txt>
                <Txt size={13} tone='muted'>
                  {t(MEASURE_LABELS[exercise.measure])}
                </Txt>
              </View>
              <View style={{ maxWidth: '45%' }}>
                <SetBadges types={exercise.setTypes} />
              </View>
            </Card>
          ))}
          <Txt tone='muted'>
            {t({
              en: 'To change exercises or sets, start this routine and edit the workout. Finish offers to update the routine.',
              pl: 'Aby zmienić ćwiczenia lub serie, rozpocznij plan i edytuj trening. Po zakończeniu możesz zaktualizować plan.',
            })}
          </Txt>
          {menu ? <RoutineMenu detail plan={plan} close={() => setMenu(false)} /> : null}
          {edit ? (
            <EditName
              title={t({ en: 'Edit routine', pl: 'Edytuj plan' })}
              name={plan.name}
              description={plan.description}
              save={(values) => callApi('updateRoutine', { id, ...values })}
              onClose={() => setEdit(false)}
            />
          ) : null}
        </>
      )}
    </Screen>
  );
}
