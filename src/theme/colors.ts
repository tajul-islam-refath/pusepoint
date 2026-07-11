/**
 * Pausepoint Design System — Color tokens
 *
 * Palette (per design spec):
 *   primary   #fbf6f2  warm cream  -> text on primary = BLACK
 *   secondary #0c776b  calm teal   -> text on secondary = WHITE
 *   action    #0c776b  calm teal   -> text on action    = WHITE
 *
 * Derived supportive tokens keep the same calm, non-judgemental tone.
 */

export const palette = {
  primary: '#fbf6f2',
  secondary: '#0c776b',
  action: '#0c776b',
} as const;

export const colors = {
  // Brand
  primary: palette.primary,
  secondary: palette.secondary,
  action: palette.action,

  // Text (on light/primary surfaces = black; on teal = white)
  onPrimary: '#000000',
  onSecondary: '#ffffff',
  onAction: '#ffffff',

  // Surfaces
  background: palette.primary, // app background = cream
  surface: '#ffffff', // cards on cream
  onSurface: '#000000',
  surfaceTeal: '#e3f1ef', // soft teal tint (chip/selected bg)
  onSurfaceTeal: palette.secondary,

  // Text helpers
  text: '#000000',
  textMuted: '#5b5754', // warm gray, readable on cream & white
  textOnTeal: '#ffffff',

  // Lines & states
  border: '#e7ddd4',
  borderTeal: '#0c776b',

  // Status — deliberately NO red/alert; neutral, soft tones only
  neutral: '#8a837c',
  neutralSoft: '#efe9e3',
} as const;

export type Colors = {[K in keyof typeof colors]: string};
