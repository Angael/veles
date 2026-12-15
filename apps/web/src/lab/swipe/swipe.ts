import type { ReactNode } from 'react';

export type SwipeSide = 'left' | 'right';

/** `delete` throws the row away; `check` does its thing and lets the row spring back. */
export type SwipeAction = { kind: 'check' | 'delete'; onSwipe: () => void };

export type SwipeRow = {
  id: string;
  content: ReactNode;
  /** Runs when the row is swiped towards that side. */
  left: SwipeAction;
  right: SwipeAction;
};

/** Same contract for every library, so the demos can swap them. */
export type SwipeListProps = {
  'aria-label': string;
  divided?: boolean;
  /** Names the kind of list; the swipe hint plays once for each kind. */
  hintKey: string;
  rows: SwipeRow[];
};

/** Share of the row width after which letting go runs the action. */
const COMMIT_RATIO = 0.35;
/** A flick (px/ms) runs the action before that distance, once it is clearly a swipe. */
const FLICK_SPEED = 0.5;
const FLICK_MIN_PX = 24;

export const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';

/**
 * Decides what a released swipe does: far enough or flicked runs the action, while a flick back
 * towards the start cancels. `speed` is signed px/ms. Returns null when the row should return.
 */
export function releasedSide(x: number, speed: number, width: number): SwipeSide | null {
  const forwardSpeed = speed * Math.sign(x);
  if (forwardSpeed < -FLICK_SPEED) return null;
  const far = Math.abs(x) >= width * COMMIT_RATIO;
  const flicked = Math.abs(x) >= FLICK_MIN_PX && forwardSpeed >= FLICK_SPEED;
  if (!far && !flicked) return null;
  return x < 0 ? 'left' : 'right';
}

/** Crossing the commit distance "arms" the row: the icon grows and the phone ticks. */
export function updateArmed(track: HTMLElement, x: number, width: number) {
  const armed = Math.abs(x) >= width * COMMIT_RATIO;
  if (armed === track.hasAttribute('data-armed')) return;
  track.toggleAttribute('data-armed', armed);
  if (armed && 'vibrate' in navigator) navigator.vibrate(8);
}

/** Where the element is drawn right now, also halfway through an animation. */
export function currentOffset(element: HTMLElement) {
  const { m41: x, m42: y } = new DOMMatrixReadOnly(getComputedStyle(element).transform);
  return { x, y };
}

export function stopAnimations(element: HTMLElement) {
  for (const animation of element.getAnimations()) animation.cancel();
}

export function prefersReducedMotion() {
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}
