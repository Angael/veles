import { useEffect, useMemo } from 'react';
import { AppState } from 'react-native';
import type {
  WorkoutSessionData as Session,
  WorkoutSlotData as Slot,
} from '@/pages/workouts/workouts.server';
import { callApi, type ApiInput } from '../../api/callApi';
import { queueFor } from './editQueue';
type ExercisePatch = Pick<ApiInput<'updateExercise'>, 'name' | 'measure' | 'restSeconds'>;
function changeSlots(update: (slot: Slot) => Slot | null) {
  return (session: Session) => ({
    ...session,
    slots: session.slots.flatMap((slot) => update(slot) ?? []),
  });
}

export type Actions = ReturnType<typeof useSessionActions>;

export function useSessionActions(workoutId: string) {
  const queue = useMemo(() => queueFor(workoutId), [workoutId]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') queue.flush();
    });
    return () => {
      sub.remove();
      queue.flush();
    };
  }, [queue]);
  return useMemo(() => {
    const { run, updateSet } = queue;
    return {
      updateSet,
      addExercise: (pick: Omit<ApiInput<'addWorkoutExercise'>, 'workoutId'>) =>
        run(() => callApi('addWorkoutExercise', { workoutId, ...pick })),
      addSet: (sessionExerciseId: string) =>
        run(() => callApi('addWorkoutSet', { sessionExerciseId })),
      duplicate: (id: string) => run(() => callApi('duplicateWorkoutSet', { id })),
      deleteSet: (id: string) =>
        run(
          () => callApi('deleteWorkoutSet', { id }),
          changeSlots((slot) => ({ ...slot, sets: slot.sets.filter((set) => set.id !== id) })),
        ),
      remove: (id: string) =>
        run(
          () => callApi('removeWorkoutExercise', { id }),
          changeSlots((slot) => (slot.id === id ? null : slot)),
        ),
      note: (id: string, notes: string) =>
        queue.debounce(id, {
          send: () => callApi('updateWorkoutExercise', { id, notes: notes.trim() }),
          apply: changeSlots((slot) => (slot.id === id ? { ...slot, note: notes } : slot)),
        }),
      exercise: (id: string, patch: ExercisePatch) =>
        run(
          () => callApi('updateExercise', { id, ...patch }),
          changeSlots((slot) => (slot.exerciseId === id ? { ...slot, ...patch } : slot)),
        ),
      move: (id: string, delta: number) => {
        if (!delta) return;
        run(
          async () => {
            for (let step = 0; step < Math.abs(delta); step++)
              await callApi('moveWorkoutExercise', { id, direction: delta < 0 ? 'up' : 'down' });
          },
          (session) => {
            const slots = [...session.slots];
            const index = slots.findIndex((slot) => slot.id === id);
            if (index < 0) return session;
            const [item] = slots.splice(index, 1);
            if (item) slots.splice(index + delta, 0, item);
            return { ...session, slots };
          },
        );
      },
    };
  }, [queue, workoutId]);
}
