/**
 * TypeScript bridge to the Android PauseModule native side (E3, FR-3, FR-13).
 *
 * On non-Android platforms NativeModules.PauseModule is undefined; every call is
 * guarded so the app degrades gracefully (preview mode in the navigator).
 */

import {NativeModules} from 'react-native';

interface PauseNativeModule {
  isAccessibilityEnabled(): Promise<boolean>;
  canDrawOverlay(): Promise<boolean>;
  openAccessibilitySettings(): void;
  setWatchedApps(json: string): void;
  setDefaultCountdown(seconds: number): void;
  closeOverlay(goHome: boolean): void;
}

const Native = (NativeModules as Record<string, PauseNativeModule | undefined>)
  .PauseModule;

export function isPauseNativeAvailable(): boolean {
  return !!Native;
}

export function isAccessibilityEnabled(): Promise<boolean> {
  return Native ? Native.isAccessibilityEnabled() : Promise.resolve(false);
}

export function openAccessibilitySettings(): void {
  Native?.openAccessibilitySettings();
}

export function syncWatchedApps(appIds: string[]): void {
  Native?.setWatchedApps(JSON.stringify(appIds));
}

export function syncDefaultCountdown(seconds: number): void {
  Native?.setDefaultCountdown(seconds);
}

/** Close the overlay Activity. goHome=true sends the user to the launcher. */
export function closeOverlay(goHome: boolean): void {
  Native?.closeOverlay(goHome);
}
