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
  rows: SwipeRow[];
};

/** Share of the row width after which letting go runs the action. */
export const COMMIT_RATIO = 0.35;
/** A flick (px/ms) runs the action before that distance, once it is clearly a swipe. */
const FLICK_SPEED = 0.5;
const FLICK_MIN_PX = 24;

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

/**
 * Moves the colored layer behind the row with the finger, without React renders. Crossing the
 * commit distance "arms" the row: the icon grows and the phone ticks.
 */
export function paintSwipe(row: HTMLElement, x: number) {
  row.style.setProperty('--swipe-x', `${x}px`);
  const armed = Math.abs(x) >= row.offsetWidth * COMMIT_RATIO;
  if (armed === row.hasAttribute('data-armed')) return;
  row.toggleAttribute('data-armed', armed);
  if (armed && 'vibrate' in navigator) navigator.vibrate(8);
}

/** A swipe that starts on a text field with a mouse would also select its text. */
export function dropFieldFocus(row: HTMLElement) {
  const { activeElement } = document;
  if (activeElement instanceof HTMLTextAreaElement && row.contains(activeElement)) {
    activeElement.blur();
  }
}
