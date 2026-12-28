import { colors } from '../theme';

const TRACK = '#2a3440';

function split(value: number, goal: number) {
  const scale = Math.max(value, goal);
  const within = scale > 0 ? Math.min(value, goal) / scale : 0;
  return { over: value > goal, within };
}

/** Progress bar as in the app: after the goal mark a red part shows how much was eaten over it. */
export function barSvg(width: number, height: number, color: string, value: number, goal: number) {
  const { over, within } = split(value, goal);
  const fill = Math.round(width * within);
  const round = height / 2;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    `<rect width="${width}" height="${height}" rx="${round}" fill="${over ? colors.dangerStrong : TRACK}"/>`,
    fill > 0
      ? `<rect width="${Math.max(fill, height)}" height="${height}" rx="${round}" fill="${color}"/>`
      : '',
    over
      ? `<rect x="${Math.max(fill - round, 0)}" width="${round}" height="${height}" fill="${color}"/><rect x="${fill}" width="2" height="${height}" fill="${WIDGET_BACKGROUND}"/>`
      : '',
    '</svg>',
  ].join('');
}

export const WIDGET_BACKGROUND = '#0c1319';

function arc(center: number, radius: number, from: number, to: number) {
  const point = (share: number) => {
    const angle = share * 2 * Math.PI - Math.PI / 2;
    const x = center + radius * Math.cos(angle);
    const y = center + radius * Math.sin(angle);
    return `${x.toFixed(2)} ${y.toFixed(2)}`;
  };
  return `M ${point(from)} A ${radius} ${radius} 0 ${to - from > 0.5 ? 1 : 0} 1 ${point(to)}`;
}

/** Ring that closes at the goal; the red part again shows what is over it. */
export function ringSvg(size: number, stroke: number, value: number, goal: number) {
  const { over, within } = split(value, goal);
  const center = size / 2;
  const radius = center - stroke / 2;
  // A full circle has no start and end, so an arc stops just before it.
  const end = Math.min(within, 0.9999);
  const line = (color: string, from: number, to: number, cap: string) =>
    `<path d="${arc(center, radius, from, to)}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="${cap}"/>`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`,
    `<circle cx="${center}" cy="${center}" r="${radius}" fill="none" stroke="${TRACK}" stroke-width="${stroke}"/>`,
    over ? line(colors.dangerStrong, within + 0.008, 0.992, 'butt') : '',
    within > 0 ? line(colors.accent, 0, end, over ? 'butt' : 'round') : '',
    '</svg>',
  ].join('');
}

/** Lucide icons, the same as in the app. Widgets cannot draw React components. */
const ICONS = {
  camera:
    '<path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"/><circle cx="12" cy="13" r="3"/>',
  quickAdd:
    '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4"/><path d="M22 4h-4"/><circle cx="4" cy="20" r="2"/>',
  scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M8 7v10"/><path d="M12 7v10"/><path d="M17 7v10"/>',
  search: '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
};

export type WidgetIcon = keyof typeof ICONS;

export function iconSvg(name: WidgetIcon) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${colors.accent}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;
}
