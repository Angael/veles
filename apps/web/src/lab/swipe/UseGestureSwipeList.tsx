import { useDrag } from '@use-gesture/react';
import clsx from 'clsx';
import { useRef } from 'react';
import { SwipeBackdrop } from './SwipeBackdrop';
import {
  dropFieldFocus,
  paintSwipe,
  releasedSide,
  type SwipeListProps,
  type SwipeRow,
} from './swipe';
import css from './Swipe.module.css';

/** @use-gesture/react reads the finger; CSS transitions and one height animation do the rest. */
export function UseGestureSwipeList({ divided, rows, ...props }: SwipeListProps) {
  return (
    <ul {...props} className={css.list} data-divided={divided || undefined}>
      {rows.map((row) => (
        <UseGestureRow key={row.id} row={row} />
      ))}
    </ul>
  );
}

function UseGestureRow({ row: { content, left, right } }: { row: SwipeRow }) {
  const ref = useRef<HTMLLIElement>(null);
  const leaving = useRef(false);

  const bind = useDrag(
    ({ direction: [direction], event, first, last, movement: [x], velocity: [speed] }) => {
      const row = ref.current;
      if (!row || leaving.current) return;
      if (first) dropFieldFocus(row);
      row.toggleAttribute('data-dragging', !last);
      if (!last) {
        paintSwipe(row, x);
        return;
      }
      // The library reports a touch taken over by scrolling like a normal release.
      const canceled = event.type === 'pointercancel';
      const side = canceled ? null : releasedSide(x, speed * direction, row.offsetWidth);
      const action = side && { left, right }[side];
      if (action?.kind !== 'delete') {
        paintSwipe(row, 0);
        action?.onSwipe();
        return;
      }
      leaving.current = true;
      paintSwipe(row, side === 'left' ? -row.offsetWidth : row.offsetWidth);
      void collapse(row).then(action.onSwipe);
    },
    // Without `keys: false`, arrow keys in a text field inside the row would swipe it.
    { axis: 'x', filterTaps: true, pointer: { keys: false } },
  );

  return (
    <li className={clsx(css.row, css.animated)} ref={ref}>
      <SwipeBackdrop left={left} right={right} />
      <div {...bind()} className={css.foreground}>
        {content}
      </div>
    </li>
  );
}

/** Closes the gap after the row slid out; the library has no animations of its own. */
function collapse(row: HTMLElement) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  return row.animate([{ height: `${row.offsetHeight}px` }, { height: '0px' }], {
    delay: reduced ? 0 : 140,
    duration: reduced ? 0 : 200,
    easing: 'ease-out',
    fill: 'forwards',
  }).finished;
}
