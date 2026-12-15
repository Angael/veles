import {
  animate,
  AnimatePresence,
  motion,
  MotionConfig,
  type PanInfo,
  useDragControls,
  useIsPresent,
  useMotionValue,
  useMotionValueEvent,
} from 'motion/react';
import { useEffect, useRef } from 'react';
import { SwipeBackdrop } from './SwipeBackdrop';
import {
  dropFieldFocus,
  paintSwipe,
  releasedSide,
  type SwipeListProps,
  type SwipeRow,
} from './swipe';
import { useClickGuard } from './useClickGuard';
import css from './Swipe.module.css';

/** Motion handles the drag, the springs, and rows entering and leaving the list. */
export function MotionSwipeList({ divided, rows, ...props }: SwipeListProps) {
  return (
    <MotionConfig reducedMotion='user'>
      <ul {...props} className={css.list} data-divided={divided || undefined}>
        <AnimatePresence initial={false}>
          {rows.map((row) => (
            <MotionRow key={row.id} row={row} />
          ))}
        </AnimatePresence>
      </ul>
    </MotionConfig>
  );
}

function MotionRow({ row: { content, left, right } }: { row: SwipeRow }) {
  const ref = useRef<HTMLLIElement>(null);
  const x = useMotionValue(0);
  const controls = useDragControls();
  const isPresent = useIsPresent();
  const { handlers, markSwiped } = useClickGuard();

  useMotionValueEvent(x, 'change', (value) => {
    if (ref.current) paintSwipe(ref.current, value);
  });

  // Undo while the row is still leaving keeps this component, so bring it back from the side.
  useEffect(() => {
    if (isPresent && x.get() !== 0) animate(x, 0);
  }, [isPresent, x]);

  function release(event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    const row = ref.current;
    if (!row || event.type === 'pointercancel') return;
    const side = releasedSide(x.get(), info.velocity.x / 1000, row.offsetWidth);
    if (!side) return;
    const action = { left, right }[side];
    if (action.kind === 'delete') {
      animate(x, side === 'left' ? -row.offsetWidth : row.offsetWidth, {
        bounce: 0,
        type: 'spring',
        velocity: info.velocity.x,
        visualDuration: 0.2,
      });
    }
    action.onSwipe();
  }

  return (
    <motion.li
      animate={{ height: 'auto' }}
      className={css.row}
      exit={{ height: 0, transition: { delay: 0.12, duration: 0.22 } }}
      initial={{ height: 0 }}
      ref={ref}
      transition={{ duration: 0.22 }}
    >
      <SwipeBackdrop left={left} right={right} />
      <motion.div
        {...handlers}
        className={css.foreground}
        drag='x'
        dragControls={controls}
        dragDirectionLock
        // Motion ignores drags that start on text fields, which fill most of a checklist row, so
        // the drag is started by hand below.
        dragListener={false}
        dragSnapToOrigin
        dragTransition={{ bounceDamping: 32, bounceStiffness: 380 }}
        onDragEnd={release}
        onDragStart={() => {
          markSwiped();
          if (ref.current) dropFieldFocus(ref.current);
        }}
        onPointerDown={(event) => controls.start(event)}
        style={{ x }}
      >
        {content}
      </motion.div>
    </motion.li>
  );
}
