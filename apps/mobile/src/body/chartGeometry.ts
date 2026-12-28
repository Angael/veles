type Point = { x: number; y: number };

const round = (value: number) => Math.round(value * 10) / 10;

export function linePath(points: Point[]) {
  return points.map(({ x, y }, index) => `${index ? 'L' : 'M'}${round(x)} ${round(y)}`).join('');
}

/** Smooth line through all points that never overshoots them (monotone cubic interpolation). */
export function smoothPath(points: Point[]) {
  if (points.length < 3) return linePath(points);
  const slopes = points.slice(1).map((point, index) => {
    const before = points[index] ?? point;
    return point.x === before.x ? 0 : (point.y - before.y) / (point.x - before.x);
  });
  const tangents = points.map((_, index) => {
    const left = slopes[index - 1] ?? slopes[index] ?? 0;
    const right = slopes[index] ?? left;
    if (left * right <= 0) return 0;
    return (
      Math.sign(left) *
      Math.min(Math.abs((left + right) / 2), 2 * Math.min(Math.abs(left), Math.abs(right)))
    );
  });

  return points
    .map(({ x, y }, index) => {
      const before = points[index - 1];
      if (!before) return `M${round(x)} ${round(y)}`;
      const third = (x - before.x) / 3;
      const c1 = `${round(before.x + third)} ${round(before.y + third * (tangents[index - 1] ?? 0))}`;
      const c2 = `${round(x - third)} ${round(y - third * (tangents[index] ?? 0))}`;
      return `C${c1} ${c2} ${round(x)} ${round(y)}`;
    })
    .join('');
}

/** Whole numbers from `min` to `max`, at most five, with an even step. */
export function valueTicks(min: number, max: number) {
  const step = Math.max(1, Math.ceil((max - min) / 4));
  const ticks: number[] = [];
  for (let value = min; value < max; value += step) ticks.push(value);
  // The top label needs room, so a tick right below it goes away.
  if (ticks.length > 1 && max - (ticks.at(-1) ?? min) < step * 0.6) ticks.pop();
  return [...ticks, max];
}
