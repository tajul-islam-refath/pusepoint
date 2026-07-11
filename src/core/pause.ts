/**
 * Pausepoint pause & soft-limit logic (FR-4, FR-9, FR-10, §3.2).
 * Pure functions — the heart of the "friction, not enforcement" mechanic.
 *
 * The soft daily limit counts *proceeded* opens (turning back did not open the
 * app). Once the limit is crossed, the countdown escalates by a multiplier up to
 * a cap, but the app is ALWAYS still reachable (FR-8, §7.2).
 */

import {WatchedApp, PauseEvent, PauseOutcome} from './types';
import {Settings} from './settings';

export interface PauseConfig {
  baseCountdown: number;
  dailyLimit: number | null;
  escalationMultiplier: number;
  escalationCap: number;
}

export function configForApp(app: WatchedApp, settings: Settings): PauseConfig {
  return {
    baseCountdown: app.countdownSeconds,
    dailyLimit: app.dailyLimit,
    escalationMultiplier: settings.escalationMultiplier,
    escalationCap: settings.escalationCapSeconds,
  };
}

/** Number of *proceeded* opens for this app within the local day [dayStart, dayEnd). */
export function opensToday(
  events: PauseEvent[],
  appId: string,
  dayStart: number,
  dayEnd: number,
): number {
  return events.filter(
    e =>
      e.appId === appId &&
      e.outcome === 'proceeded' &&
      e.timestamp >= dayStart &&
      e.timestamp < dayEnd,
  ).length;
}

export function hasExceededLimit(config: PauseConfig, opensSoFar: number): boolean {
  return config.dailyLimit !== null && opensSoFar > config.dailyLimit;
}

/** Resolve the countdown to use for the next pause (escalates after the limit). */
export function resolveCountdown(config: PauseConfig, opensSoFar: number): number {
  if (!hasExceededLimit(config, opensSoFar)) return config.baseCountdown;
  const escalated = Math.round(config.baseCountdown * config.escalationMultiplier);
  return Math.min(escalated, config.escalationCap);
}

/**
 * Build the PauseEvent to log. Fail-open principle (NFR-3) is enforced by the
 * caller: even on error the app proceeds; this just records the outcome.
 */
export function buildPauseEvent(params: {
  appId: string;
  countdownUsed: number;
  outcome: PauseOutcome;
  answerReason?: string | null;
  answerText?: string | null;
  timestamp?: number;
}): PauseEvent {
  return {
    appId: params.appId,
    countdownUsed: params.countdownUsed,
    outcome: params.outcome,
    answerReason: params.answerReason ?? null,
    answerText: params.answerText ?? null,
    timestamp: params.timestamp ?? Date.now(),
  };
}
