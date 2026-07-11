/**
 * Pausepoint Design System — Typography
 *
 * System font stack so it honors OS dynamic type. Font sizes scale up
 * comfortably; the reflection question is the focal point of the pause screen.
 */

export const typography = {
  fontFamily: {
    regular: undefined, // system default
    medium: undefined,
    bold: undefined,
  },
  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 20,
    xl: 24,
    xxl: 32,
    display: 44,
  },
  lineHeight: {
    xs: 16,
    sm: 20,
    md: 24,
    lg: 28,
    xl: 32,
    xxl: 40,
    display: 52,
  },
  fontWeight: {
    regular: '400',
    medium: '500',
    bold: '700',
  },
} as const;

export type Typography = typeof typography;
