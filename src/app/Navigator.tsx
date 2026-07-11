/**
 * Pausepoint lightweight navigator.
 * A minimal state-based stack (no native dep) switching between the few app
 * screens. Each screen receives {navigation, route}.
 */

import React, {createContext, useContext, useReducer} from 'react';
import {OnboardingScreen} from '../ui/Onboarding/OnboardingScreen';
import {DashboardScreen} from '../ui/Dashboard/DashboardScreen';
import {PauseScreen} from '../ui/PauseScreen/PauseScreen';
import {StatisticsScreen} from '../ui/Statistics/StatisticsScreen';
import {SettingsScreen} from '../ui/Settings/SettingsScreen';

export type ScreenName =
  | 'onboarding'
  | 'dashboard'
  | 'pause'
  | 'statistics'
  | 'settings';

export interface RouteParams {
  appId?: string;
  appName?: string;
  appIcon?: string;
  iconUri?: string;
  countdown?: number;
  preview?: boolean;
  /** True when rendered inside the Android overlay Activity (E3). */
  overlay?: boolean;
}

interface ScreenState {
  name: ScreenName;
  params: RouteParams;
}

export interface Navigation {
  navigate: (name: ScreenName, params?: RouteParams) => void;
  goBack: () => void;
  replace: (name: ScreenName, params?: RouteParams) => void;
}

export const NavContext = createContext<Navigation | null>(null);

export function useNavigation(): Navigation {
  const ctx = useContext(NavContext);
  if (!ctx) throw new Error('useNavigation must be used within <AppNavigator>');
  return ctx;
}

function reducer(
  state: ScreenState[],
  action: {type: 'push' | 'replace' | 'pop'; name?: ScreenName; params?: RouteParams},
): ScreenState[] {
  if (action.type === 'push' && action.name) {
    return [...state, {name: action.name, params: action.params ?? {}}];
  }
  if (action.type === 'replace' && action.name) {
    return [{name: action.name, params: action.params ?? {}}];
  }
  if (action.type === 'pop') return state.slice(0, -1);
  return state;
}

function render(name: ScreenName, params: RouteParams) {
  switch (name) {
    case 'onboarding':
      return <OnboardingScreen route={params} />;
    case 'dashboard':
      return <DashboardScreen route={params} />;
    case 'pause':
      return <PauseScreen route={params} />;
    case 'statistics':
      return <StatisticsScreen route={params} />;
    case 'settings':
      return <SettingsScreen route={params} />;
  }
}

export function AppNavigator({
  initialName = 'onboarding',
  initialParams = {},
}: {
  initialName?: ScreenName;
  initialParams?: RouteParams;
} = {}) {
  const [stack, dispatch] = useReducer(reducer, [
    {name: initialName, params: initialParams},
  ]);
  const nav: Navigation = {
    navigate: (name, params) => dispatch({type: 'push', name, params}),
    replace: (name, params) => dispatch({type: 'replace', name, params}),
    goBack: () => dispatch({type: 'pop'}),
  };
  const current = stack[stack.length - 1];
  return (
    <NavContext.Provider value={nav}>{render(current.name, current.params)}</NavContext.Provider>
  );
}
