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
  getInstalledApps(): Promise<unknown>;
  setWatchedApps(json: string): void;
  setDefaultCountdown(seconds: number): void;
  closeOverlay(goHome: boolean): void;
}

const Native = (NativeModules as Record<string, PauseNativeModule | undefined>)
  .PauseModule;

/** Preview/test fallback when the native installed-app query is unavailable. */
const SAMPLE_FALLBACK: AppIdentityLite[] = [
  {appId: 'com.facebook.katana', displayName: 'Facebook'},
  {appId: 'com.instagram.android', displayName: 'Instagram'},
  {appId: 'com.linkedin.android', displayName: 'LinkedIn'},
  {appId: 'com.zhiliaoapp.musically', displayName: 'TikTok'},
  {appId: 'com.google.android.youtube', displayName: 'YouTube'},
  {appId: 'com.twitter.android', displayName: 'X'},
  {appId: 'com.reddit.frontpage', displayName: 'Reddit'},
];

export function isPauseNativeAvailable(): boolean {
  return !!Native;
}

export function isAccessibilityEnabled(): Promise<boolean> {
  return Native ? Native.isAccessibilityEnabled() : Promise.resolve(false);
}

export function openAccessibilitySettings(): void {
  Native?.openAccessibilitySettings();
}

export interface AppIdentityLite {
  appId: string;
  displayName: string;
  iconUri?: string;
}

/** Real installed-app list on device; SAMPLE_APPS fallback in preview/test. */
export function getInstalledAppsFromDevice(): Promise<AppIdentityLite[]> {
  return new Promise(resolve => {
    if (!Native || !Native.getInstalledApps) {
      resolve(SAMPLE_FALLBACK);
      return;
    }
    Native.getInstalledApps()
      .then((list: unknown) => {
        const arr = Array.isArray(list) ? list : [];
        resolve(
          arr.map((m: Record<string, string>) => ({
            appId: m.appId,
            displayName: m.displayName,
            iconUri: m.iconUri,
          })),
        );
      })
      .catch(() => resolve(SAMPLE_FALLBACK));
  });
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
