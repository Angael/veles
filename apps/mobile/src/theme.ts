/** Same values as `apps/web/src/styles/theme.css`. */
export const colors = {
  accent: '#7dd3fc',
  border: 'rgba(153, 165, 177, 0.2)',
  borderStrong: 'rgba(153, 165, 177, 0.32)',
  danger: '#fecaca',
  dangerBorder: 'rgba(248, 113, 113, 0.4)',
  dangerStrong: '#f87171',
  dangerSurface: 'rgba(127, 29, 29, 0.36)',
  inset: 'rgba(4, 6, 9, 0.5)',
  muted: '#b8c1ca',
  mutedStrong: '#99a5b1',
  page: '#07090c',
  primary: '#1f4f98',
  primaryBorder: 'rgba(106, 177, 240, 0.55)',
  primaryStrong: '#2364c4',
  primarySurface: 'rgba(48, 119, 205, 0.18)',
  primarySurfaceStrong: 'rgba(48, 119, 205, 0.3)',
  ripple: 'rgba(255, 255, 255, 0.12)',
  scrim: 'rgba(2, 4, 8, 0.66)',
  success: '#bbf7d0',
  successBorder: 'rgba(74, 222, 128, 0.4)',
  successSurface: 'rgba(22, 101, 52, 0.28)',
  surface: 'rgba(20, 24, 30, 0.72)',
  surfaceRaised: 'rgba(34, 40, 48, 0.9)',
  /** Opaque, for sheets, the dock, and everything that floats over content. */
  surfaceSolid: '#11161c',
  text: '#e9edf1',
  textStrong: '#f8fafc',
  warning: '#fbbf7a',
} as const;

/** Order is always protein, fat, carbs. */
export const macroColors = { carbs: '#a7e3a1', fat: '#fbbf7a', protein: '#7dd3fc' } as const;

export const extraNutrientColors = {
  fiber: '#e6d08a',
  salt: '#ffffff',
  saturatedFat: '#f9a8b8',
} as const;

export const limitColors = {
  high: '#cc9d9a',
  low: '#9fb8a6',
  medium: '#c4bc8e',
  over: '#f87171',
} as const;

export const space = { lg: 20, md: 16, sm: 12, xl: 32, xs: 8 } as const;
export const radius = { md: 16, pill: 999, sm: 14, xl: 24 } as const;

export const FONT = 'Geist';
