/** Share of the row width after which letting go deletes. */
const COMMIT_RATIO = 0.35;
/** A flick (px/ms) deletes before that distance, once it is clearly a swipe. */
const FLICK_SPEED = 0.5;
const FLICK_MIN_PX = 24;
/** Space between the row and the red band that follows it. */
const GAP_PX = 8;
const PEEK_PX = 76;

const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';

export type SwipeParts = {
  root: HTMLElement;
  content: HTMLElement;
  band: HTMLElement;
  bin: HTMLElement;
  /** Measured once per swipe: measuring on every move would force extra layouts. */
  width: number;
};

export function swipeParts(root: HTMLElement): SwipeParts | null {
  const [content, band, bin] = root.children;
  if (!(content instanceof HTMLElement)) return null;
  if (!(band instanceof HTMLElement) || !(bin instanceof HTMLElement)) return null;
  return { band, bin, content, root, width: root.offsetWidth };
}

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Far enough or flicked deletes; a flick back towards the start cancels. `speed` is signed. */
export function shouldDelete(x: number, speed: number, width: number) {
  const forwardSpeed = speed * Math.sign(x);
  if (forwardSpeed < -FLICK_SPEED) return false;
  const flicked = Math.abs(x) >= FLICK_MIN_PX && forwardSpeed >= FLICK_SPEED;
  return flicked || Math.abs(x) >= width * COMMIT_RATIO;
}

/**
 * How a row looks when moved by `x`: only transforms and opacity, so nothing is laid out or
 * repainted. The row dims as it leaves, the band follows its edge, and the bin grows into the gap.
 */
function looks(x: number, width: number) {
  const distance = Math.abs(x);
  const shown = Math.min(1, Math.max(0, (distance - 20) / 44));
  const bandX = x < 0 ? x + width + GAP_PX : x - width - GAP_PX;
  return {
    band: { transform: `translateX(${bandX}px)` },
    bin: { opacity: String(shown), transform: `scale(${0.5 + shown / 2})` },
    content: {
      opacity: String(1 - 0.7 * Math.min(1, distance / (width * 0.6))),
      transform: `translateX(${x}px)`,
    },
  };
}

/** Catches the row where it is now, also halfway back or during the hint. */
export function grab(parts: SwipeParts) {
  const { content, root } = parts;
  const { m41 } = new DOMMatrixReadOnly(getComputedStyle(content).transform);
  stop(parts);
  root.setAttribute('data-swiping', '');
  return m41;
}

/** Follows the finger. Crossing the commit distance opens the bin and ticks the phone. */
export function follow({ band, bin, content, root, width }: SwipeParts, x: number) {
  const look = looks(x, width);
  Object.assign(content.style, look.content);
  Object.assign(band.style, look.band);
  Object.assign(bin.style, look.bin);
  setSide(root, x);

  const armed = Math.abs(x) >= width * COMMIT_RATIO;
  if (armed === root.hasAttribute('data-armed')) return;
  root.toggleAttribute('data-armed', armed);
  if (armed) vibrate(8);
}

/** Slides the row back. */
export function settle(parts: SwipeParts, x: number) {
  const { root, width } = parts;
  root.removeAttribute('data-armed');
  rest(parts);
  play(parts, [looks(x, width), looks(x < 0 ? -0.01 : 0.01, width)], 280, () => letGo(parts));
}

/**
 * Throws the row out as fast as the finger went (px/ms), snaps the bin shut, then closes the gap.
 * `onDelete` runs last and must remove the row at once.
 */
export function throwOut(parts: SwipeParts, x: number, speed: number, onDelete: () => void) {
  const { band, bin, root, width } = parts;
  const end = looks(Math.sign(x) * (width + GAP_PX), width);
  const distance = width + GAP_PX - Math.abs(x);
  const duration = Math.min(260, Math.max(160, distance / Math.max(speed, 0.1)));
  setSide(root, x);
  root.setAttribute('data-deleting', '');
  vibrate(12);

  const frames = [looks(x, width), { ...end, content: { ...end.content, opacity: '0' } }];
  play(parts, frames, duration, () => {
    const timing: KeyframeAnimationOptions = {
      // Leaves a moment to see the lid close.
      delay: prefersReducedMotion() ? 0 : 310 - duration,
      duration: prefersReducedMotion() ? 0 : 200,
      easing: EASE_OUT,
      fill: 'forwards',
    };
    closeGap(root, timing);
    // Gone before the next row slides in under it.
    bin.animate({ opacity: 0, transform: 'scale(0.4)' }, { ...timing, duration: 90 });
    const collapse = band.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], timing);
    collapse.onfinish = onDelete;
  });
}

/** Shows that a row can be swiped: a short peek with one small bounce. */
export function peek(parts: SwipeParts) {
  const { root, width } = parts;
  if (root.hasAttribute('data-swiping')) return false;
  root.setAttribute('data-swiping', '');
  setSide(root, -1);
  const stops = [-0.01, -PEEK_PX, -PEEK_PX, -0.01, -10, -0.01];
  const offsets = [0, 0.3, 0.48, 0.78, 0.88, 1];
  const frames = stops.map((x) => looks(x, width));
  play(
    parts,
    frames,
    1300,
    () => letGo(parts),
    offsets.map((offset) => ({ easing: 'ease-in-out', offset })),
  );
  return true;
}

/** Plays all three parts in step; browsers run these without JavaScript on each frame. */
function play(
  { band, bin, content }: SwipeParts,
  frames: ReturnType<typeof looks>[],
  ms: number,
  onEnd: () => void,
  stops: Keyframe[] = [],
) {
  const timing: KeyframeAnimationOptions = {
    duration: prefersReducedMotion() ? 0 : ms,
    easing: stops.length ? 'linear' : EASE_OUT,
    // Held until the next step or the next grab takes over, so no frame shows the old position.
    fill: 'forwards',
  };
  const of = (part: 'band' | 'bin' | 'content') =>
    frames.map((frame, index) => ({ ...frame[part], ...stops[index] }));
  band.animate(of('band'), timing);
  bin.animate(of('bin'), timing);
  const main = content.animate(of('content'), timing);
  main.onfinish = onEnd;
}

function stop({ band, bin, content }: SwipeParts) {
  for (const part of [content, band, bin]) {
    for (const animation of part.getAnimations()) animation.cancel();
  }
}

function letGo(parts: SwipeParts) {
  stop(parts);
  parts.root.removeAttribute('data-swiping');
}

function rest({ band, bin, content }: SwipeParts) {
  for (const { style } of [content, band, bin]) {
    style.transform = '';
    style.opacity = '';
  }
}

function setSide(root: HTMLElement, x: number) {
  const side = x < 0 ? 'left' : 'right';
  if (root.dataset.side !== side) root.dataset.side = side;
}

function vibrate(ms: number) {
  if ('vibrate' in navigator) navigator.vibrate(ms);
}

/** Moves everything below a thrown out row up over it. Transforms only, so no layout per frame. */
function closeGap(root: HTMLElement, timing: KeyframeAnimationOptions) {
  const row = root.closest('li');
  if (!row) return;
  const below = [
    ...elementsAfter(row),
    ...(row.parentElement ? elementsAfter(row.parentElement) : []),
  ];
  const height = row.offsetHeight;
  const bottom = window.innerHeight + height;
  const visible = below.filter((element) => element.getBoundingClientRect().top < bottom);
  for (const element of visible) {
    element.animate({ transform: `translateY(${-height}px)` }, timing);
  }
}

export function elementsAfter(element: Element) {
  const siblings = [...(element.parentElement?.children ?? [])];
  return siblings.slice(siblings.indexOf(element) + 1);
}
