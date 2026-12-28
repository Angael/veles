import { useNavigation } from '@react-navigation/native';
import { useMutation } from '@tanstack/react-query';
import FlagIcon from 'lucide-react-native/icons/flag';
import { useState } from 'react';
import { Keyboard } from 'react-native';
import {
  finishSuggestions,
  type SuggestedExercise,
} from '@/pages/workouts/session/finishSuggestions';
import type { WorkoutSessionData } from '@/pages/workouts/workouts.server';
import { type RoutineReview, reviewRoutineChanges } from '@/pages/workouts/session/routineReview';
import { callApi } from '../../api/callApi';
import { queryClient } from '../../api/queryClient';
import { t } from '../../i18n';
import { nav } from '../../navigation/navigation';
import { Btn } from '../../ui/Btn';
import { successFeedback } from '../../ui/haptics';
import { showError, showToast } from '../../ui/toast';
import { sessionOptions, routineOptions, workoutsKey, stopRest } from '../workouts.query';
import { settleSessionEdits } from './editQueue';
import { Suggestions } from './Suggestions';
import { Review } from './Review';

async function compare(id: string) {
  const session = await queryClient.fetchQuery({ ...sessionOptions(id), staleTime: 0 });
  if (!session.routine) return null;
  const plan = await queryClient.fetchQuery({
    ...routineOptions(session.routine.id),
    staleTime: 0,
  });
  return reviewRoutineChanges(session, plan);
}

/** Stay mounted when the workout ends so a changed routine can still be reviewed. */
export function Finish({ session }: { session: WorkoutSessionData }) {
  const { id } = session;
  const navigation = useNavigation();
  const [review, setReview] = useState<RoutineReview | null>(null);
  const [suggestions, setSuggestions] = useState<SuggestedExercise[]>([]);
  const finish = useMutation({
    meta: { error: t({ en: 'Could not finish workout', pl: 'Nie udało się zakończyć treningu' }) },
    mutationFn: async (accepted: string[] | undefined) => {
      Keyboard.dismiss();
      await settleSessionEdits(id);
      const current = queryClient.getQueryData(sessionOptions(id).queryKey) ?? session;
      if (!accepted) {
        const pending = finishSuggestions(current);
        if (pending.length) {
          setSuggestions(pending);
          return;
        }
      }
      await callApi('updateWorkout', { id, finished: true, acceptSetIds: accepted ?? [] });
      stopRest(id);
      setSuggestions([]);
      successFeedback();
      showToast(t({ en: 'Workout complete!', pl: 'Trening ukończony!' }));
      void queryClient.invalidateQueries({ queryKey: workoutsKey });
      if (current.routine) {
        try {
          const result = await compare(id);
          if (result) {
            setReview(result);
            return;
          }
        } catch (error) {
          showError(
            t({
              en: 'Workout saved. Could not compare routine',
              pl: 'Zapisano trening. Nie udało się porównać planu',
            }),
            error,
          );
        }
      }
      if (navigation.isFocused()) nav.back();
    },
  });
  return (
    <>
      {!session.endedAt ? (
        <Btn
          icon={FlagIcon}
          size='sm'
          loading={finish.isPending}
          onPress={() => finish.mutate(undefined)}
        >
          {t({ en: 'Finish', pl: 'Zakończ' })}
        </Btn>
      ) : null}
      {suggestions.length ? (
        <Suggestions
          session={session}
          groups={suggestions}
          pending={finish.isPending}
          submit={(ids) => finish.mutate(ids)}
          close={() => setSuggestions([])}
        />
      ) : null}
      {review ? (
        <Review
          review={review}
          id={id}
          compare={async () => {
            const next = await compare(id);
            if (next) setReview(next);
            else nav.back();
          }}
        />
      ) : null}
    </>
  );
}
