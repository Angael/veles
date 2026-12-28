import {
  formatDuration,
  type MetricField,
  type SetMetrics,
  type Measure,
  setValues,
} from '@/pages/workouts/metrics';
import { formatNumber, t } from '../i18n';

export function metric(field: MetricField, value: number) {
  return field.kind === 'time'
    ? formatDuration(value)
    : formatNumber(value, { maximumFractionDigits: 2, useGrouping: false });
}

const missing = {
  distanceKm: { en: 'no distance', pl: 'brak dystansu' },
  durationSeconds: { en: 'no time', pl: 'brak czasu' },
  reps: { en: 'no reps', pl: 'brak powtórzeń' },
  weightKg: { en: 'no weight', pl: 'brak ciężaru' },
};
export function describe(set: SetMetrics, measure: Measure) {
  return setValues(set, measure)
    .map(({ field, value }) =>
      value === null
        ? t(missing[field.key])
        : `${metric(field, value)} ${field.kind === 'time' ? 'min' : t(field.unit)}`,
    )
    .join(' · ');
}

export function elapsed(value: number) {
  const seconds = Math.floor(Math.max(0, value));
  return seconds < 3600
    ? formatDuration(seconds)
    : `${Math.floor(seconds / 3600)}:${formatDuration(seconds % 3600).padStart(5, '0')}`;
}
export function compact(seconds: number) {
  const mins = Math.round(seconds / 60);
  return mins < 60 ? `${mins}m` : `${Math.floor(mins / 60)}h${mins % 60 ? ` ${mins % 60}m` : ''}`;
}
