import { queryOptions, useMutation } from '@tanstack/react-query';
import { callApi } from '../api/callApi';
import { t } from '../i18n';
import { nav } from '../navigation/navigation';
import { useToday } from '../useToday';
import { restTimer } from './rest/restTimer';

export const workoutsKey = ['workouts'] as const;
export const summariesKey = [...workoutsKey, 'summaries'];
export const workouts = queryOptions({
  queryKey: [...summariesKey, 'list'],
  queryFn: () => callApi('getWorkouts', undefined),
});
export const routines = queryOptions({
  queryKey: [...workoutsKey, 'routines'],
  queryFn: () => callApi('getRoutines', undefined),
});
export const routineOptions = (id: string) =>
  queryOptions({
    queryKey: [...routines.queryKey, id],
    queryFn: () => callApi('getRoutine', { id }),
  });
export const sessionOptions = (id: string) =>
  queryOptions({
    queryKey: [...workoutsKey, 'session', id],
    queryFn: () => callApi('getWorkoutSession', { id }),
  });
export const exercisesKey = [...workoutsKey, 'exercises'];
export const library = queryOptions({
  queryKey: [...exercisesKey, 'library'],
  queryFn: () => callApi('getExerciseLibrary', undefined),
});
export const picker = queryOptions({
  queryKey: [...exercisesKey, 'picker'],
  queryFn: () => callApi('getExercises', undefined),
});

export function stopRest(id: string) {
  if (restTimer.get()?.workoutId === id) restTimer.stop();
}

export function useStart(replace = false) {
  const date = useToday();
  return useMutation({
    meta: {
      error: t({ en: 'Could not start workout', pl: 'Nie udało się rozpocząć treningu' }),
      invalidate: [workoutsKey],
    },
    mutationFn: (routineId?: string) =>
      routineId ? callApi('startRoutine', { date, routineId }) : callApi('startWorkout', { date }),
    onSuccess: ({ id }) => {
      if (replace) nav.replace('Workout', { id });
      else nav.open('Workout', { id });
    },
  });
}

export function useWorkoutChange<Result>(
  mutationFn: () => Promise<Result>,
  onSuccess: (result: Result) => void,
) {
  return useMutation({
    mutationFn,
    meta: {
      error: t({ en: 'Could not save changes', pl: 'Nie udało się zapisać zmian' }),
      invalidate: [workoutsKey],
    },
    onSuccess,
  });
}
