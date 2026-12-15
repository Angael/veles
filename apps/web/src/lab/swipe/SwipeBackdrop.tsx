import { CheckIcon, Trash2Icon } from 'lucide-react';
import type { SwipeAction } from './swipe';
import css from './Swipe.module.css';

const ICONS = { check: CheckIcon, delete: Trash2Icon };

export function SwipeIcon({ kind }: { kind: SwipeAction['kind'] }) {
  const Icon = ICONS[kind];
  return <Icon aria-hidden='true' className={css.icon} size={22} />;
}

/** Colored layers uncovered by the swiped row, driven by `--swipe-x` on the row. */
export function SwipeBackdrop({ left, right }: { left: SwipeAction; right: SwipeAction }) {
  return (
    <>
      <div aria-hidden='true' className={css.backdrop} data-kind={right.kind} data-swipe='right'>
        <SwipeIcon kind={right.kind} />
      </div>
      <div aria-hidden='true' className={css.backdrop} data-kind={left.kind} data-swipe='left'>
        <SwipeIcon kind={left.kind} />
      </div>
    </>
  );
}
