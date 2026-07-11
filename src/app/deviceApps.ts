/**
 * Sample installable apps for the watch-list picker.
 *
 * On device this list comes from the OS (Android: UsageStatsManager / package
 * manager; iOS: Family Controls picker, §4.3). Until the native query lands
 * (E3), a static sample list drives the UI so flows are testable.
 */

import {AppIdentity} from '../core/types';

export const SAMPLE_APPS: AppIdentity[] = [
  {appId: 'com.facebook.katana', displayName: 'Facebook'},
  {appId: 'com.instagram.android', displayName: 'Instagram'},
  {appId: 'com.linkedin.android', displayName: 'LinkedIn'},
  {appId: 'com.zhiliaoapp.musically', displayName: 'TikTok'},
  {appId: 'com.google.android.youtube', displayName: 'YouTube'},
  {appId: 'com.twitter.android', displayName: 'X'},
  {appId: 'com.reddit.frontpage', displayName: 'Reddit'},
];

export async function getInstalledApps(): Promise<AppIdentity[]> {
  return SAMPLE_APPS;
}
