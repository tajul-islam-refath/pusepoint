/**
 * Pausepoint reflection prompt configuration (FR-5, FR-14, NFR-8).
 * Prompt wording and chip options are data, editable per-app or globally.
 */

import {Settings} from './types';
import {DEFAULT_SETTINGS} from './settings';

export interface PromptConfig {
  question: string;
  chips: string[];
  showFreeText: boolean;
}

/** Resolve the prompt for an app, falling back to global settings. */
export function resolvePrompt(
  global: Settings,
  appOverride?: {promptQuestion?: string; promptChips?: string[]; showFreeText?: boolean},
): PromptConfig {
  return {
    question: appOverride?.promptQuestion ?? global.promptQuestion,
    chips: appOverride?.promptChips ?? global.promptChips,
    showFreeText: appOverride?.showFreeText ?? global.showFreeText,
  };
}

export function defaultPrompt(): PromptConfig {
  return {
    question: DEFAULT_SETTINGS.promptQuestion,
    chips: [...DEFAULT_SETTINGS.promptChips],
    showFreeText: DEFAULT_SETTINGS.showFreeText,
  };
}

/** A chip answer is valid only if it is one of the configured options. */
export function isValidChip(chips: string[], value: string): boolean {
  return chips.includes(value);
}
