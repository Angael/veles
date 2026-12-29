import type { WorkoutSessionData } from '@/pages/workouts/workouts.server';
import { floorDuration } from '@/pages/workouts/metrics';
import { formatDate, t } from '../../i18n';
import { Card } from '../../ui/Card';
import { Txt } from '../../ui/Txt';
import { elapsed } from '../display';
import { Clock } from '../WorkoutRow';

/** Logged time sets a lower bound when the workout timer was started late. */
export function SessionSummary({ session }: { session: WorkoutSessionData }) {
  const { slots, endedAt } = session;
  const seconds = slots.reduce(
    (total, slot) => total + slot.sets.reduce((sum, set) => sum + (set.durationSeconds ?? 0), 0),
    0,
  );
  const duration = endedAt
    ? floorDuration(
        session.startedAt ? (Date.parse(endedAt) - Date.parse(session.startedAt)) / 1000 : null,
        seconds,
      )
    : null;
  return (
    <Card
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 14,
      }}
    >
      <Txt weight='500'>
        {formatDate(session.date, { weekday: 'short', day: 'numeric', month: 'short' })}
      </Txt>
      {endedAt ? (
        <>
          <Txt>{duration === null ? '—' : elapsed(duration)}</Txt>
          <Txt size={13} tone='success'>
            {t({ en: 'Finished', pl: 'Zakończony' })}
          </Txt>
        </>
      ) : (
        <Clock start={session.startedAt} floor={seconds} />
      )}
    </Card>
  );
}
