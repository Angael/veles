import { CheckIcon, Trash2Icon } from 'lucide-react';
import type { SwipeAction } from './swipe';
import css from './Swipe.module.css';

const ICONS = { check: CheckIcon, delete: Trash2Icon };

/**
 * Colored panels parked just outside the row. They sit inside the moving track, so the whole swipe
 * is one `transform` on one layer, with nothing to repaint.
 */
export function SwipePanels({ left, right }: { left: SwipeAction; right: SwipeAction }) {
  return (
    <>
      <SwipePanel kind={right.kind} swipe='right' />
      <SwipePanel kind={left.kind} swipe='left' />
    </>
  );
}

function SwipePanel({ kind, swipe }: { kind: SwipeAction['kind']; swipe: 'left' | 'right' }) {
  const Icon = ICONS[kind];
  return (
    <div aria-hidden='true' className={css.panel} data-kind={kind} data-swipe={swipe}>
      <Icon className={css.icon} size={22} />
    </div>
  );
}
