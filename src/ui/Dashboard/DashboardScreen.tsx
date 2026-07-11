/**
 * Dashboard — watch-list management + today's summary (SRS §4.1, FR-1, FR-2, FR-11).
 */

import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, ScrollView} from 'react-native';
import {useTheme} from '../../theme';
import {Button, Card, Chip} from '../../theme/components';
import {useStorage} from '../../app/StorageContext';
import {useNavigation, RouteParams} from '../../app/Navigator';
import {getInstalledApps} from '../../app/deviceApps';
import {syncWatchedApps, syncDefaultCountdown} from '../../native/android/pauseBridge';
import {WatchedApp, AppIdentity} from '../../core/types';
import {localDayBounds, filterRange} from '../../core/stats';

export function DashboardScreen({route: _route}: {route: RouteParams}) {
  const {colors, spacing, typography} = useTheme();
  const storage = useStorage();
  const nav = useNavigation();
  const [apps, setApps] = useState<WatchedApp[]>([]);
  const [todayCount, setTodayCount] = useState(0);
  const [pickable, setPickable] = useState<AppIdentity[]>([]);
  const [adding, setAdding] = useState(false);

  const refresh = async () => {
    const list = await storage.getWatchedApps();
    setApps(list);
    syncWatchedApps(list.map(a => a.appId));
    if (list.length > 0) syncDefaultCountdown(list[0].countdownSeconds);
    const {start, end} = localDayBounds(Date.now());
    const events = await storage.getPauseEvents(start, end);
    setTodayCount(filterRange(events, start, end).length);
  };

  useEffect(() => {
    refresh();
    getInstalledApps().then(setPickable);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addApp = async (identity: AppIdentity) => {
    const settings = await storage.getSettings();
    await storage.upsertWatchedApp({
      appId: identity.appId,
      displayName: identity.displayName,
      iconUri: identity.iconUri,
      dailyLimit: null,
      countdownSeconds: settings.defaultCountdownSeconds,
      addedAt: Date.now(),
    });
    setAdding(false);
    await refresh();
  };

  const removeApp = async (appId: string) => {
    await storage.removeWatchedApp(appId);
    await refresh();
  };

  return (
    <View style={[styles.root, {backgroundColor: colors.background, padding: spacing.lg}]}>
      <Text style={[styles.title, {color: colors.text, fontSize: typography.fontSize.xxl}]} accessibilityRole="header">
        Pausepoint
      </Text>
      <Text style={[styles.sub, {color: colors.textMuted, fontSize: typography.fontSize.md}]}>
        {todayCount} pause{todayCount === 1 ? '' : 's'} shown today
      </Text>

      <ScrollView contentContainerStyle={styles.list}>
        {apps.length === 0 ? (
          <Text style={[styles.empty, {color: colors.textMuted}]}>
            No apps yet. Add one to start a mindful pause.
          </Text>
        ) : (
          apps.map(a => (
            <Card key={a.appId} style={styles.row}>
              <View style={styles.rowMain}>
                <Text style={[styles.rowName, {color: colors.text}]}>{a.displayName}</Text>
                <Text style={[styles.rowMeta, {color: colors.textMuted}]}>
                  {a.dailyLimit ? `limit ${a.dailyLimit}/day` : 'no limit'} · {a.countdownSeconds}s
                </Text>
              </View>
              <View style={styles.rowActions}>
                <Chip label="Preview" onPress={() => nav.navigate('pause', {appId: a.appId, appName: a.displayName, countdown: a.countdownSeconds, preview: true})} />
                <Button label="Remove" variant="ghost" onPress={() => removeApp(a.appId)} accessibilityLabel={`Remove ${a.displayName}`} />
              </View>
            </Card>
          ))
        )}
      </ScrollView>

      {adding ? (
        <View style={styles.picker}>
          <Text style={[styles.pickerTitle, {color: colors.text}]}>Add an app</Text>
          <View style={styles.pickerChips}>
            {pickable
              .filter(p => !apps.some(a => a.appId === p.appId))
              .map(p => (
                <Chip key={p.appId} label={p.displayName} onPress={() => addApp(p)} />
              ))}
          </View>
          <Button label="Cancel" variant="ghost" onPress={() => setAdding(false)} />
        </View>
      ) : (
        <View style={[styles.footer, {gap: spacing.sm}]}>
          <Button label="Add app" variant="action" onPress={() => setAdding(true)} />
          <View style={styles.footerRow}>
            <Button label="Statistics" variant="outline" onPress={() => nav.navigate('statistics')} />
            <Button label="Settings" variant="outline" onPress={() => nav.navigate('settings')} />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1},
  title: {fontWeight: '700', marginTop: 8},
  sub: {marginBottom: 12},
  list: {gap: 12, paddingBottom: 16},
  empty: {textAlign: 'center', marginTop: 32},
  row: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
  rowMain: {flexShrink: 1},
  rowName: {fontSize: 16, fontWeight: '600'},
  rowMeta: {fontSize: 13, marginTop: 2},
  rowActions: {flexDirection: 'row', alignItems: 'center', gap: 8},
  footer: {marginTop: 'auto', paddingTop: 12},
  footerRow: {flexDirection: 'row', gap: 8, justifyContent: 'space-between'},
  picker: {marginTop: 16, gap: 12},
  pickerTitle: {fontSize: 16, fontWeight: '600'},
  pickerChips: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
});
