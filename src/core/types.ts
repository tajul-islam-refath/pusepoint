/**
 * Pausepoint core domain types (platform-agnostic).
 * Mirrors the entities in docs/srs.md §6.
 */

export interface AppIdentity {
  /** Platform app id (Android package name / iOS bundle id). */
  appId: string;
  displayName: string;
  /** Optional icon URI for display in the pause screen / dashboard. */
  iconUri?: string;
}

/** One row per app the user is being mindful about (SRS §6: WatchedApp). */
export interface WatchedApp {
  appId: string;
  displayName: string;
  /** Optional daily open-count soft limit; null = no limit (FR-9). */
  dailyLimit: number | null;
  /** Base pause countdown in seconds (5–30, FR-4 / FR-15). */
  countdownSeconds: number;
  /** Epoch ms when added. */
  addedAt: number;
  iconUri?: string;
}

export type PauseOutcome = 'proceeded' | 'turned_back';

/** One row per time the pause screen was shown (SRS §6: PauseEvent). */
export interface PauseEvent {
  id?: number;
  appId: string;
  /** Epoch ms when the pause was shown. */
  timestamp: number;
  /** Countdown actually used (escalated if limit crossed, FR-10). */
  countdownUsed: number;
  /** Quick-tap chip answer, if any (FR-5). */
  answerReason?: string | null;
  /** Optional free-text answer (FR-5 / FR-15). */
  answerText?: string | null;
  outcome: PauseOutcome;
}

/** Global settings (SRS §6: Settings). All externally configurable (NFR-8). */
export interface Settings {
  defaultCountdownSeconds: number; // 5..30
  escalationMultiplier: number; // applied after daily limit crossed
  escalationCapSeconds: number; // upper bound on escalated countdown
  promptQuestion: string;
  promptChips: string[];
  showFreeText: boolean;
}

export const COUNTDOWN_MIN = 5;
export const COUNTDOWN_MAX = 30;
