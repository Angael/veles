import {
  animate,
  motion,
  type PanInfo,
  useDragControls,
  useMotionValue,
  useMotionValueEvent,
} from 'motion/react';
import { useRef } from 'react';
import {
  prefersReducedMotion,
  releasedSide,
  stopAnimations,
  type SwipeListProps,
  updateArmed,
} from './swipe';
import { SwipeList, type SwipeRowProps } from './SwipeList';
import { SwipePanels } from './SwipePanels';
import css from './Swipe.module.css';

/** Motion handles the drag and the springs, which it computes in JavaScript on every frame. */
export function MotionSwipeList(props: SwipeListProps) {
  return <SwipeList {...props} Row={MotionRow} />;
}

function MotionRow({ onSwiped, row: { content, left, right } }: SwipeRowProps) {
  const ref = useRef<HTMLDivElement>(null);
  const width = useRef(0);
  const leaving = useRef(false);
  const x = useMotionValue(0);
  const controls = useDragControls();

  useMotionValueEvent(x, 'change', (value) => {
    if (ref.current && width.current) updateArmed(ref.current, value, width.current);
  });

  function release(event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    if (event.type === 'pointercancel') return;
    const side = releasedSide(x.get(), info.velocity.x / 1000, width.current);
    if (!side) return;
    onSwiped();
    const action = { left, right }[side];
    if (action.kind === 'check') {
      action.onSwipe();
      return;
    }
    leaving.current = true;
    animate(x, side === 'left' ? -width.current : width.current, {
      ...(prefersReducedMotion()
        ? { duration: 0 }
        : { bounce: 0, type: 'spring', velocity: info.velocity.x, visualDuration: 0.2 }),
      onComplete: action.onSwipe,
    });
  }

  return (
    <motion.div
      className={css.track}
      data-swipe-track
      drag='x'
      dragControls={controls}
      dragDirectionLock
      // Motion ignores drags that start on text fields, which fill most of a checklist row, and
      // has no touch-only option, so the drag is started by hand below.
      dragListener={false}
      dragSnapToOrigin
      dragTransition={{ bounceDamping: 32, bounceStiffness: 380 }}
      onDragEnd={release}
      onDragStart={() => {
        const track = ref.current;
        if (!track) return;
        stopAnimations(track);
        width.current = track.offsetWidth;
        track.setAttribute('data-moving', '');
      }}
      onDragTransitionEnd={() => ref.current?.removeAttribute('data-moving')}
      onPointerDown={(event) => {
        if (event.pointerType === 'touch' && !leaving.current) controls.start(event);
      }}
      ref={ref}
      style={{ x }}
    >
      <SwipePanels left={left} right={right} />
      {content}
    </motion.div>
  );
}
