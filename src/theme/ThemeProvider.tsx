/**
 * Pausepoint Design System — Theme provider & hook
 *
 * Combines the token modules into a single theme and supports light/dark via
 * the OS setting (useColorScheme). Brand colors (primary/secondary/action) stay
 * fixed; only surfaces & text invert in dark mode.
 */

import React, {createContext, useContext, useMemo} from 'react';
import {useColorScheme} from 'react-native';
import {colors as lightColors, Colors} from './colors';
import {spacing, shape, Spacing, Shape} from './spacing';
import {typography, Typography} from './typography';

const darkColors: Colors = {
  ...lightColors,
  background: '#10211f',
  surface: '#16302d',
  onSurface: '#fbf6f2',
  text: '#fbf6f2',
  textMuted: '#b9c4c2',
  border: '#24403c',
  surfaceTeal: '#0c776b',
  onSurfaceTeal: '#ffffff',
  neutralSoft: '#1c3633',
};

export interface Theme {
  isDark: boolean;
  colors: Colors;
  spacing: Spacing;
  shape: Shape;
  typography: Typography;
}

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({children}: {children: React.ReactNode}) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const theme = useMemo<Theme>(
    () => ({
      isDark,
      colors: isDark ? darkColors : lightColors,
      spacing,
      shape,
      typography,
    }),
    [isDark],
  );

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a <ThemeProvider>');
  }
  return ctx;
}
