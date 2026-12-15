import { type RefObject, useEffect } from 'react';
import { prefersReducedMotion } from './swipe';

const STORAGE_PREFIX = 'veles.swipe-hint.';
/** Lets the page settle first; a hint during loading goes unnoticed. */
const DELAY_MS = 1200;
const PEEK_PX = 64;

export function markHintSeen(hintKey: string) {
  localStorage.setItem(STORAGE_PREFIX + hintKey, '1');
}

export function forgetHint(hintKey: string) {
  localStorage.removeItem(STORAGE_PREFIX + hintKey);
}

function isHintSeen(hintKey: string) {
  return localStorage.getItem(STORAGE_PREFIX + hintKey) !== null;
}

/** Nudges the first row to both sides, so the colored panels peek out. */
export function playSwipeHint(list: HTMLElement) {
  const track = list.querySelector('[data-swipe-track]');
  if (!track || track.hasAttribute('data-moving')) return false;
  const at = (x: number, offset: number) => ({ offset, transform: `translateX(${x}px)` });
  track.animate(
    [at(0, 0), at(-PEEK_PX, 0.22), at(-PEEK_PX, 0.32), at(0, 0.5)]
      .concat([at(PEEK_PX, 0.72), at(PEEK_PX, 0.82), at(0, 1)])
      .map((frame) => ({ ...frame, easing: 'ease-in-out' })),
    { duration: 1800 },
  );
  return true;
}

/**
 * Teaches the swipe once per kind of list: after the first row has been on screen for a moment, it
 * peeks to both sides. Touch screens only, and never for someone who already swiped such a list.
 */
export function useSwipeHint(
  listRef: RefObject<HTMLElement | null>,
  hintKey: string,
  hasRows: boolean,
) {
  useEffect(() => {
    const list = listRef.current;
    const firstRow = list?.firstElementChild;
    if (!list || !firstRow || !hasRows || isHintSeen(hintKey)) return;
    if (!matchMedia('(pointer: coarse)').matches || prefersReducedMotion()) return;

    let timer: number | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        if (!entry?.isIntersecting) return;
        timer = window.setTimeout(() => {
          if (!isHintSeen(hintKey) && playSwipeHint(list)) markHintSeen(hintKey);
          observer.disconnect();
        }, DELAY_MS);
      },
      { threshold: 0.9 },
    );
    observer.observe(firstRow);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [hasRows, hintKey, listRef]);
}
