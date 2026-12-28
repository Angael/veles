import { useQuery } from '@tanstack/react-query';
import { useIsFocused } from '@react-navigation/native';
import { useKeepAwake } from 'expo-keep-awake';
import EllipsisIcon from 'lucide-react-native/icons/ellipsis';
import PlusIcon from 'lucide-react-native/icons/plus';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, FlatList } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReducedMotion } from 'react-native-reanimated';
import type { WorkoutSlotData } from '@/pages/workouts/workouts.server';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { t } from '../../i18n';
import type { ScreenProps } from '../../navigation/navigation';
import { Btn } from '../../ui/Btn';
import { Screen } from '../../ui/Screen';
import { LoadState } from '../../ui/States';
import { Txt } from '../../ui/Txt';
import { useRefresh } from '../../ui/useRefresh';
import { ExercisePicker } from '../exercises/ExercisePicker';
import { RestDock } from '../rest/RestDock';
import { WorkoutMenu } from '../WorkoutMenu';
import { sessionOptions, stopRest } from '../workouts.query';
import { ExerciseCard } from './ExerciseCard';
import { Finish } from './Finish';
import { SessionSummary } from './SessionSummary';
import { Reorder } from './Reorder';
import { settleSessionEdits } from './editQueue';
import { useSessionActions } from './session.query';

function Awake() {
  useKeepAwake();
  return null;
}

export function WorkoutScreen({
  route: {
    params: { id },
  },
}: ScreenProps<'Workout'>) {
  const { data: session, error, refetch } = useQuery(sessionOptions(id));
  const actions = useSessionActions(id);
  const focused = useIsFocused();
  const [menu, setMenu] = useState(false);
  const [picker, setPicker] = useState(false);
  const [sorting, setSorting] = useState(false);
  const reorder = useCallback(() => setSorting(true), []);
  const scroll = useRef<FlatList<WorkoutSlotData>>(null);
  const { bottom } = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const adding = useRef(false);
  const refresh = useRefresh(async () => {
    await settleSessionEdits(id);
    await refetch();
  });
  const finished = Boolean(session?.endedAt);
  const slots = session?.slots ?? [];
  useEffect(() => {
    if (finished) stopRest(id);
  }, [id, finished]);
  useEffect(() => {
    if (!adding.current) return;
    adding.current = false;
    requestAnimationFrame(() => scroll.current?.scrollToEnd({ animated: !reduced }));
  }, [slots.length, reduced]);
  return (
    <Screen
      title={session?.name ?? t({ en: 'Workout', pl: 'Trening' })}
      scroll={false}
      actions={
        session ? (
          <>
            <Finish session={session} />
            <Btn
              variant='ghost'
              icon={EllipsisIcon}
              label={t({ en: 'Workout actions', pl: 'Akcje treningu' })}
              onPress={() => {
                Keyboard.dismiss();
                setMenu(true);
              }}
            />
          </>
        ) : null
      }
      floating={!finished && session ? <RestDock id={id} /> : null}
    >
      {!session ? (
        <LoadState error={error} onRetry={refetch} />
      ) : (
        <>
          {focused && !finished ? <Awake /> : null}
          <FlatList
            {...refresh}
            ref={scroll}
            data={slots}
            windowSize={5}
            initialNumToRender={4}
            maxToRenderPerBatch={3}
            keyboardShouldPersistTaps='handled'
            renderScrollComponent={(props) => (
              <KeyboardAwareScrollView {...props} bottomOffset={32} />
            )}
            contentContainerStyle={{
              paddingHorizontal: 12,
              paddingTop: 8,
              gap: 16,
              paddingBottom: bottom + 105,
            }}
            ListHeaderComponent={
              <>
                <SessionSummary session={session} />
                {!slots.length ? (
                  <Txt tone='muted' style={{ padding: 18, textAlign: 'center' }}>
                    {t({
                      en: 'Add the first exercise to start logging sets.',
                      pl: 'Dodaj pierwsze ćwiczenie, aby zapisywać serie.',
                    })}
                  </Txt>
                ) : null}
              </>
            }
            renderItem={({ item: slot, index }) => (
              <ExerciseCard
                key={slot.id}
                slot={slot}
                index={index}
                actions={actions}
                count={slots.length}
                finished={finished}
                workoutId={id}
                reorder={reorder}
              />
            )}
            ListFooterComponent={
              <Btn
                variant='outline'
                size='lg'
                icon={PlusIcon}
                onPress={() => {
                  Keyboard.dismiss();
                  setPicker(true);
                }}
              >
                {t({ en: 'Add exercise', pl: 'Dodaj ćwiczenie' })}
              </Btn>
            }
          />
          <WorkoutMenu workout={session} open={menu} close={() => setMenu(false)} />
          {picker ? (
            <ExercisePicker
              add={(pick) => {
                adding.current = true;
                actions.addExercise(pick);
              }}
              close={() => setPicker(false)}
            />
          ) : null}
          {sorting ? (
            <Reorder slots={slots} move={actions.move} close={() => setSorting(false)} />
          ) : null}
        </>
      )}
    </Screen>
  );
}
