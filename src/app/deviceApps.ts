/**
 * Installed-app provider for the watch-list picker.
 *
 * On device this lists every installed app via the native PauseModule
 * (E3 / §4.3). In preview/test environments it falls back to a sample list.
 */

import {AppIdentity} from '../core/types';
import {getInstalledAppsFromDevice} from '../native/android/pauseBridge';

export async function getInstalledApps(): Promise<AppIdentity[]> {
  const list = await getInstalledAppsFromDevice();
  return list.map(a => ({appId: a.appId, displayName: a.displayName}));
}
