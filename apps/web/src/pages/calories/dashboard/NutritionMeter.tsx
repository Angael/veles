import css from './NutritionMeter.module.css';

/**
 * Progress track shared by kcal, macros, and extras, colored by `currentColor`. It scales to
 * whichever of value and goal is larger, so an overage grows from the goal notch instead of
 * clipping at 100%.
 */
export function NutritionMeter({
  goal,
  size,
  value,
}: {
  goal: number;
  size: 'xs' | 'sm' | 'lg' | 'overlay';
  value: number;
}) {
  const scale = Math.max(value, goal);
  const isOver = value > goal;
  const withinShare = scale > 0 ? (Math.min(value, goal) / scale) * 100 : 0;

  return (
    <div aria-hidden='true' className={css.meter} data-over={isOver || undefined} data-size={size}>
      <span className={css.meterFill} style={{ width: `${withinShare}%` }} />
      <span
        className={css.meterOver}
        style={{ left: `${withinShare}%`, width: `${isOver ? 100 - withinShare : 0}%` }}
      />
      <span className={css.meterMarker} style={{ left: `${withinShare}%` }} />
    </div>
  );
}
