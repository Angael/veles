import { useDrag } from '@use-gesture/react';
import { type ReactNode, useEffect, useRef } from 'react';
import { markSwipeLearned } from './swipeableList';
import {
  follow,
  grab,
  settle,
  shouldDelete,
  type SwipeParts,
  swipeParts,
  throwOut,
} from './swipeMotion';
import css from './SwipeToDelete.module.css';

type Props = {
  children: ReactNode;
  /** A quick swipe can start in a focused textarea. Long presses still select text. */
  swipeWhileEditing?: boolean;
  /** Must remove the row at once: by then it is out of sight and its gap is closed. */
  onDelete: () => void;
};

/**
 * Content of a list row that a finger can throw away to either side. Goes straight inside the `li`
 * of a list with `swipeableListRef`. Mouse users need a delete button: hide it on touch screens
 * with `@media (pointer: coarse)`, but keep it reachable for screen readers.
 */
export function SwipeToDelete({ children, onDelete, swipeWhileEditing = false }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const editingSince = useRef<number | null>(null);
  const swipe = useRef<{ parts: SwipeParts; startX: number } | null>(null);
  // The row leaves before `onDelete` runs, and the list may change in that time.
  const latestOnDelete = useRef(onDelete);
  useEffect(() => {
    latestOnDelete.current = onDelete;
  });

  const { onPointerDown, ...handlers } = useDrag(
    ({ direction: [direction], event, first, last, movement: [moved], velocity: [speed] }) => {
      const root = ref.current;
      if (!root || root.hasAttribute('data-deleting')) return;
      if (first) {
        const start = editingSince.current;
        if (start !== null && event.timeStamp - start > 300) return;
        // A long press opened the row's menu, so this finger picks from the menu.
        const parts = root.closest('[data-popup-open]') ? null : swipeParts(root);
        swipe.current = parts && { parts, startX: grab(parts) };
      }
      if (!swipe.current) return;
      const { parts, startX } = swipe.current;
      const x = startX + moved;
      if (!last) {
        follow(parts, x);
        return;
      }
      swipe.current = null;
      // The library reports a touch taken over by scrolling like a normal release.
      if (event.type === 'pointercancel' || !shouldDelete(x, speed * direction, parts.width)) {
        settle(parts, x);
        return;
      }
      markSwipeLearned(root);
      throwOut(parts, x, speed, () => latestOnDelete.current());
    },
    // Without `keys: false`, arrow keys in a text field inside the row would swipe it.
    { axis: 'x', pointer: { keys: false } },
  )();

  return (
    <div className={css.root} data-swipe-row ref={ref}>
      <div
        {...handlers}
        className={css.content}
        onPointerDown={(event) => {
          if (event.pointerType !== 'touch' || !event.isPrimary) return;
          const field = event.target;
          const editing = field instanceof HTMLTextAreaElement && field === document.activeElement;
          if (editing && (!swipeWhileEditing || field.selectionStart !== field.selectionEnd))
            return;
          editingSince.current = editing ? event.timeStamp : null;
          onPointerDown?.(event);
        }}
      >
        {children}
      </div>
      <div aria-hidden='true' className={css.band} />
      <div aria-hidden='true' className={css.bin}>
        <Bin />
      </div>
    </div>
  );
}

/** Lucide's `trash-2`, split in two layers so the lid can open without repainting. */
function Bin() {
  return (
    <div className={css.binIcon}>
      <svg className={css.lid} viewBox='0 0 24 24'>
        <path d='M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' />
      </svg>
      <svg viewBox='0 0 24 24'>
        <path d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M10 11v6M14 11v6' />
      </svg>
    </div>
  );
}
