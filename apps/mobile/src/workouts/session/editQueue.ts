import type { WorkoutSessionData as Session } from '@/pages/workouts/workouts.server';
import { callApi, type ApiInput } from '../../api/callApi';
import { queryClient } from '../../api/queryClient';
import { t } from '../../i18n';
import { showError } from '../../ui/toast';
import { exercisesKey, sessionOptions, summariesKey } from '../workouts.query';
export type SetPatch = Omit<ApiInput<'updateWorkoutSet'>, 'id'>;
type Edit = { apply: (session: Session) => Session; send: () => Promise<unknown> };
type Pending = { timer: ReturnType<typeof setTimeout>; patch: SetPatch; edit: Edit };
const queues = new Map<string, ReturnType<typeof createQueue>>();

/**
 * Serialize writes so a copy always includes the preceding keystrokes. Replay only outstanding
 * changes on the confirmed snapshot to roll back one failed edit without losing subsequent taps.
 */
function createQueue(workoutId: string) {
  const { queryKey } = sessionOptions(workoutId);
  let base: Session | undefined;
  let tail = Promise.resolve();
  let failed = false;
  const edits: Edit[] = [];
  const pending = new Map<string, Pending>();
  function render() {
    void queryClient.cancelQueries({ queryKey });
    if (base)
      queryClient.setQueryData(
        queryKey,
        edits.reduce((data, edit) => edit.apply(data), base),
      );
  }
  function stage(edit: Edit) {
    if (!edits.length) {
      base = queryClient.getQueryData(queryKey);
      failed = false;
    }
    queues.set(workoutId, queue);
    edits.push(edit);
    render();
  }
  function send(edit: Edit) {
    tail = tail.then(async () => {
      try {
        await edit.send();
        if (base) base = edit.apply(base);
      } catch (error) {
        failed = true;
        showError(t({ en: 'Could not save workout', pl: 'Nie udało się zapisać treningu' }), error);
      }
      edits.splice(edits.indexOf(edit), 1);
      render();
      if (edits.length) return;

      base = undefined;
      void queryClient.invalidateQueries({ queryKey: summariesKey });
      void queryClient.invalidateQueries({ queryKey: exercisesKey });
      await queryClient.invalidateQueries({ queryKey });
      if (!edits.length) queues.delete(workoutId);
    });
  }
  function flush() {
    for (const { timer, edit } of pending.values()) {
      clearTimeout(timer);
      send(edit);
    }
    pending.clear();
  }
  function run(sendRequest: Edit['send'], apply: Edit['apply'] = (session) => session) {
    flush();
    const edit = { apply, send: sendRequest };
    stage(edit);
    send(edit);
  }
  function debounce(id: string, edit: Edit, merged: SetPatch = {}) {
    const previous = pending.get(id);
    if (previous) {
      clearTimeout(previous.timer);
      edits.splice(edits.indexOf(previous.edit), 1);
      edits.push(edit);
      render();
    } else stage(edit);
    pending.set(id, { edit, patch: merged, timer: setTimeout(flush, 600) });
  }
  function updateSet(id: string, patch: SetPatch) {
    const merged = { ...pending.get(id)?.patch, ...patch };
    const edit: Edit = {
      apply: (session) => ({
        ...session,
        slots: session.slots.map((slot) =>
          slot.sets.some((set) => set.id === id)
            ? {
                ...slot,
                sets: slot.sets.map((set) => (set.id === id ? { ...set, ...merged } : set)),
              }
            : slot,
        ),
      }),
      send: () => callApi('updateWorkoutSet', { id, ...merged }),
    };
    debounce(id, edit, merged);
    if ('done' in patch || 'type' in patch) flush();
  }
  const queue = {
    run,
    debounce,
    updateSet,
    flush,
    async settle() {
      do {
        flush();
        await tail;
      } while (edits.length);
      if (failed)
        throw new Error(
          t({ en: 'Check the workout and try again.', pl: 'Sprawdź trening i spróbuj ponownie.' }),
        );
    },
  };
  return queue;
}

export async function settleSessionEdits(id: string) {
  await queues.get(id)?.settle();
}

export function queueFor(id: string) {
  return queues.get(id) ?? createQueue(id);
}
