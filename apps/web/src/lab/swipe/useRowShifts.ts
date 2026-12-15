import { type RefObject, useLayoutEffect, useRef } from 'react';
import { currentOffset, EASE_OUT, prefersReducedMotion, type SwipeRow } from './swipe';

const TIMING = { duration: 240, easing: EASE_OUT };

/**
 * Closes the gap after a removed row, and opens one for a restored row. The list takes its new
 * layout at once; rows then slide from where they were with `transform`, instead of animating a
 * height, which would lay out the page on every frame.
 */
export function useRowShifts(listRef: RefObject<HTMLElement | null>, rows: SwipeRow[]) {
  const tops = useRef<Map<Element, number> | null>(null);
  const rowIds = rows.map(({ id }) => id).join('\n');

  // Rows also move without a change in the list, e.g. when a task wraps to a second line.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const observer = new ResizeObserver(() => {
      tops.current = readTops(list);
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, [listRef]);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const before = tops.current;
    const after = readTops(list);
    tops.current = after;
    if (!before || prefersReducedMotion()) return;

    // All reads first, then all animations, so the browser computes styles once.
    const moves = [...after].map(([row, top]) => {
      const oldTop = before.get(row);
      const shift =
        oldTop === undefined || !(row instanceof HTMLElement)
          ? null
          : oldTop + currentOffset(row).y - top;
      return { row, shift };
    });
    for (const { row, shift } of moves) {
      if (shift === null) {
        row.animate([{ opacity: 0 }, { opacity: 1 }], TIMING);
      } else if (Math.abs(shift) > 0.5) {
        row.animate([{ transform: `translateY(${shift}px)` }, { transform: 'none' }], TIMING);
      }
    }
  }, [listRef, rowIds]);
}

/** `offsetTop` ignores transforms, so running animations do not disturb it. */
function readTops(list: HTMLElement) {
  return new Map(
    [...list.children].map((row) => [row, row instanceof HTMLElement ? row.offsetTop : 0]),
  );
}
