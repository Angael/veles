import { useDrag } from '@use-gesture/react';
import { useRef } from 'react';
import {
  currentOffset,
  EASE_OUT,
  prefersReducedMotion,
  releasedSide,
  stopAnimations,
  type SwipeListProps,
  updateArmed,
} from './swipe';
import { SwipeList, type SwipeRowProps } from './SwipeList';
import { SwipePanels } from './SwipePanels';
import css from './Swipe.module.css';

/** @use-gesture/react reads the finger; the browser's own animations do the rest. */
export function UseGestureSwipeList(props: SwipeListProps) {
  return <SwipeList {...props} Row={UseGestureRow} />;
}

function UseGestureRow({ onSwiped, row: { content, left, right } }: SwipeRowProps) {
  const ref = useRef<HTMLDivElement>(null);
  const leaving = useRef(false);
  /** Measured once per swipe: measuring on every move would force extra layouts. */
  const start = useRef({ width: 0, x: 0 });

  const { onPointerDown, ...handlers } = useDrag(
    ({ direction: [direction], event, first, last, movement: [moved], velocity: [speed] }) => {
      const track = ref.current;
      if (!track || leaving.current) return;
      if (first) {
        // Catches a row that is still sliding back, right where it is.
        start.current = { width: track.offsetWidth, x: currentOffset(track).x };
        stopAnimations(track);
        track.setAttribute('data-moving', '');
      }
      const { width } = start.current;
      const x = start.current.x + moved;
      if (!last) {
        track.style.transform = `translateX(${x}px)`;
        updateArmed(track, x, width);
        return;
      }
      // The library reports a touch taken over by scrolling like a normal release.
      const canceled = event.type === 'pointercancel';
      const side = canceled ? null : releasedSide(x, speed * direction, width);
      const action = side && { left, right }[side];
      if (action) onSwiped();
      if (action?.kind === 'delete') {
        leaving.current = true;
        slide(track, x, side === 'left' ? -width : width, speed, action.onSwipe);
        return;
      }
      updateArmed(track, 0, width);
      slide(track, x, 0, 0, () => track.removeAttribute('data-moving'));
      action?.onSwipe();
    },
    // Without `keys: false`, arrow keys in a text field inside the row would swipe it.
    { axis: 'x', pointer: { keys: false } },
  )();

  return (
    <div
      {...handlers}
      className={css.track}
      data-swipe-track
      onPointerDown={(event) => {
        if (event.pointerType === 'touch') onPointerDown?.(event);
      }}
      ref={ref}
    >
      <SwipePanels left={left} right={right} />
      {content}
    </div>
  );
}

/**
 * Finishes the swipe without JavaScript on each frame. A faster finger (px/ms) throws the row out
 * faster. `onEnd` does not run when the next touch catches the row first.
 */
function slide(track: HTMLElement, from: number, to: number, speed: number, onEnd: () => void) {
  const throwMs = speed > 0 ? Math.abs(to - from) / speed : 260;
  track.style.transform = to === 0 ? '' : `translateX(${to}px)`;
  const animation = track.animate(
    [{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }],
    {
      duration: prefersReducedMotion() ? 0 : Math.min(260, Math.max(120, throwMs)),
      easing: EASE_OUT,
    },
  );
  animation.onfinish = onEnd;
}
