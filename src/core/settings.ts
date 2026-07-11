/**
 * Pausepoint global settings + defaults (SRS §6, NFR-8).
 * All values are externally configurable, never hard-coded in UI.
 */

import {Settings, COUNTDOWN_MIN, COUNTDOWN_MAX} from './types';

export type {Settings} from './types';

export const DEFAULT_SETTINGS: Settings = {
  defaultCountdownSeconds: 10,
  escalationMultiplier: 3,
  escalationCapSeconds: 30,
  promptQuestion: 'Why are you going here — work, learning, or just filling time?',
  promptChips: ['Work', 'Learning', 'Just checking'],
  showFreeText: true,
};

export function clampCountdown(n: number): number {
  if (Number.isNaN(n)) return COUNTDOWN_MIN;
  return Math.min(COUNTDOWN_MAX, Math.max(COUNTDOWN_MIN, Math.round(n)));
}

/** Merge a partial override onto defaults, clamping the countdown. */
export function withSettingsOverride(partial: Partial<Settings>): Settings {
  return {
    ...DEFAULT_SETTINGS,
    ...partial,
    defaultCountdownSeconds: clampCountdown(
      partial.defaultCountdownSeconds ?? DEFAULT_SETTINGS.defaultCountdownSeconds,
    ),
    promptChips:
      partial.promptChips && partial.promptChips.length > 0
        ? partial.promptChips
        : DEFAULT_SETTINGS.promptChips,
  };
}
