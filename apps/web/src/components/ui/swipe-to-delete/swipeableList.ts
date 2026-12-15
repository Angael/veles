import { elementsAfter, peek, prefersReducedMotion, swipeParts } from './swipeMotion';

const SEEN_PREFIX = 'veles.swipe-hint.';
/** Lets the page settle first; a hint during loading goes unnoticed. */
const HINT_DELAY_MS = 1200;

/**
 * Ref for a list whose rows use `SwipeToDelete`. Rows slide together when one is removed, and the
 * swipe is hinted once per device for each `hintKey`. Create it outside the component.
 */
export function swipeableListRef(hintKey: string) {
  return (list: HTMLElement | null) => {
    if (!list) return;
    list.dataset.swipeHint = hintKey;
    const stopShifts = slideRowsTogether(list);
    const stopHint = hintOnce(list, hintKey);
    return () => {
      stopShifts();
      stopHint();
    };
  };
}

/** Whoever already swiped a row does not need the hint. */
export function markSwipeLearned(root: HTMLElement) {
  const hintKey = root.closest<HTMLElement>('[data-swipe-hint]')?.dataset.swipeHint;
  if (hintKey) localStorage.setItem(SEEN_PREFIX + hintKey, '1');
}

/**
 * When a row disappears, the layout changes at once and the rest slides from where it was. After a
 * swipe the rest is already in place (see `closeGap`), so this only lets go of it.
 */
function slideRowsTogether(list: HTMLElement) {
  const read = () =>
    new Map(
      [...list.children, ...elementsAfter(list)].filter(isHtml).map((el) => [el, el.offsetTop]),
    );
  let tops = read();

  const removals = new MutationObserver((records) => {
    const before = tops;
    tops = read();
    // Added rows mean new content, e.g. another day, not a gap to close.
    if (records.some(({ addedNodes }) => addedNodes.length) || prefersReducedMotion()) return;
    const shifts = [...tops].map(([element, top]) => {
      const { m42 } = new DOMMatrixReadOnly(getComputedStyle(element).transform);
      return { element, shift: (before.get(element) ?? top) + m42 - top };
    });
    for (const { element, shift } of shifts) {
      for (const animation of element.getAnimations()) {
        if (!(animation instanceof CSSAnimation || animation instanceof CSSTransition)) {
          animation.cancel();
        }
      }
      if (Math.abs(shift) < 1) continue;
      element.animate([{ transform: `translateY(${shift}px)` }, { transform: 'none' }], {
        duration: 220,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      });
    }
  });
  removals.observe(list, { childList: true });

  // Rows also move without a removal, e.g. when a task wraps to a second line.
  const resizes = new ResizeObserver(() => {
    tops = read();
  });
  resizes.observe(list);
  return () => {
    removals.disconnect();
    resizes.disconnect();
  };
}

/** Peeks one fully visible row after the list has been on screen for a moment. Touch only. */
function hintOnce(list: HTMLElement, hintKey: string) {
  const seen = () => localStorage.getItem(SEEN_PREFIX + hintKey) !== null;
  if (seen() || prefersReducedMotion() || !matchMedia('(pointer: coarse)').matches) return () => {};

  let timer: number | undefined;
  const observer = new IntersectionObserver(
    ([entry]) => {
      window.clearTimeout(timer);
      if (!entry?.isIntersecting) return;
      timer = window.setTimeout(() => {
        if (seen()) return;
        const root = [...list.querySelectorAll<HTMLElement>('[data-swipe-row]')].find(
          isInPlainSight,
        );
        const parts = root && swipeParts(root);
        if (!parts || !peek(parts)) return;
        localStorage.setItem(SEEN_PREFIX + hintKey, '1');
        observer.disconnect();
      }, HINT_DELAY_MS);
    },
    { rootMargin: '-20% 0px' },
  );
  observer.observe(list);
  return () => {
    window.clearTimeout(timer);
    observer.disconnect();
  };
}

/** Whether the row is on screen and no dialog or bar covers it. */
function isInPlainSight(root: HTMLElement) {
  const { bottom, left, top, width } = root.getBoundingClientRect();
  if (top < 0 || bottom > window.innerHeight) return false;
  return root.contains(document.elementFromPoint(left + width / 2, (top + bottom) / 2));
}

function isHtml(element: Element): element is HTMLElement {
  return element instanceof HTMLElement;
}
