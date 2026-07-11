/**
 * Pausepoint watch-list logic (FR-1, FR-2, FR-13).
 * Thin helpers over StoragePort; pure & testable.
 */

import {AppIdentity, WatchedApp} from './types';
import {Settings, clampCountdown} from './settings';
import {StoragePort} from './storage/localDb';

export function isWatched(list: WatchedApp[], appId: string): boolean {
  return list.some(a => a.appId === appId);
}

export function createWatchedApp(
  identity: AppIdentity,
  settings: Settings,
  opts?: {dailyLimit?: number | null; countdownSeconds?: number},
): WatchedApp {
  return {
    appId: identity.appId,
    displayName: identity.displayName,
    iconUri: identity.iconUri,
    dailyLimit: opts?.dailyLimit ?? null,
    countdownSeconds: clampCountdown(
      opts?.countdownSeconds ?? settings.defaultCountdownSeconds,
    ),
    addedAt: Date.now(),
  };
}

export async function addToWatchList(
  storage: StoragePort,
  identity: AppIdentity,
  settings: Settings,
  opts?: {dailyLimit?: number | null; countdownSeconds?: number},
): Promise<WatchedApp> {
  const app = createWatchedApp(identity, settings, opts);
  await storage.upsertWatchedApp(app);
  return app;
}

export async function removeFromWatchList(
  storage: StoragePort,
  appId: string,
): Promise<void> {
  await storage.removeWatchedApp(appId);
}

export async function listWatchList(storage: StoragePort): Promise<WatchedApp[]> {
  return storage.getWatchedApps();
}
