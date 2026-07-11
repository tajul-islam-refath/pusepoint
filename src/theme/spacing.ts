/**
 * Pausepoint Design System — Spacing & shape (8dp scale)
 */

export const spacing = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const shape = {
  radiusSm: 8,
  radiusMd: 12,
  radiusLg: 20,
  radiusPill: 999,
} as const;

export type Spacing = typeof spacing;
export type Shape = typeof shape;
