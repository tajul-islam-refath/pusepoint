/**
 * Dashboard — full installed-app list with a watch toggle (SRS §4.1, FR-1, FR-2, FR-11).
 *
 * The home screen shows ALL installed apps (with icons); flipping a row's switch
 * adds/removes it from the watch list immediately. No separate "add" flow.
 */

import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, FlatList, Switch, TextInput, Image, ActivityIndicator} from 'react-native';
import {useTheme} from '../../theme';
import {Button} from '../../theme/components';
import {useStorage} from '../../app/StorageContext';
import {useNavigation, RouteParams} from '../../app/Navigator';
import {getInstalledApps} from '../../app/deviceApps';
import {syncWatchedApps} from '../../native/android/pauseBridge';
import {AppIdentity, WatchedApp} from '../../core/types';
import {localDayBounds, filterRange} from '../../core/stats';

export function DashboardScreen({route: _route}: {route: RouteParams}) {
  const {colors, spacing, shape, typography} = useTheme();
  const storage = useStorage();
  const nav = useNavigation();

  const [apps, setApps] = useState<AppIdentity[]>([]);
  const [watched, setWatched] = useState<Set<string>>(new Set());
  const [todayCount, setTodayCount] = useState(0);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    const [installed, watchedApps, events] = await Promise.all([
      getInstalledApps(),
      storage.getWatchedApps(),
      storage.getPauseEvents(),
    ]);
    const sorted = [...installed].sort((a, b) =>
      a.displayName.localeCompare(b.displayName),
    );
    setApps(sorted);
    setWatched(new Set(watchedApps.map(w => w.appId)));
    syncWatchedApps(watchedApps.map(w => w.appId));

    const {start, end} = localDayBounds(Date.now());
    setTodayCount(filterRange(events, start, end).length);
    setLoading(false);
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = async (app: AppIdentity, on: boolean) => {
    if (on) {
      const settings = await storage.getSettings();
      const watchedApp: WatchedApp = {
        appId: app.appId,
        displayName: app.displayName,
        iconUri: app.iconUri,
        dailyLimit: null,
        countdownSeconds: settings.defaultCountdownSeconds,
        addedAt: Date.now(),
      };
      await storage.upsertWatchedApp(watchedApp);
    } else {
      await storage.removeWatchedApp(app.appId);
    }
    setWatched(prev => {
      const next = new Set(prev);
      if (on) next.add(app.appId);
      else next.delete(app.appId);
      syncWatchedApps([...next]);
      return next;
    });
  };

  const filtered = query
    ? apps.filter(a => a.displayName.toLowerCase().includes(query.toLowerCase()))
    : apps;

  const renderItem = ({item}: {item: AppIdentity}) => {
    const isOn = watched.has(item.appId);
    return (
      <View style={[styles.row, {borderBottomColor: colors.border}]}>
        <AppIcon uri={item.iconUri} name={item.displayName} />
        <Text style={[styles.name, {color: colors.text}]} numberOfLines={1}>
          {item.displayName}
        </Text>
        <View style={styles.rowRight}>
          {isOn ? (
            <Button
              label="Preview"
              variant="ghost"
              accessibilityLabel={`Preview pause for ${item.displayName}`}
              onPress={() =>
                nav.navigate('pause', {
                  appId: item.appId,
                  appName: item.displayName,
                  iconUri: item.iconUri,
                  countdown: 10,
                  preview: true,
                })
              }
            />
          ) : null}
          <Switch
            value={isOn}
            onValueChange={v => toggle(item, v)}
            thumbColor={isOn ? colors.secondary : undefined}
            trackColor={{false: colors.neutralSoft, true: colors.secondary}}
            accessibilityLabel={`Watch ${item.displayName}`}
            accessibilityRole="switch"
          />
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.root, {backgroundColor: colors.background, padding: spacing.lg}]}>
      <Text style={[styles.title, {color: colors.text, fontSize: typography.fontSize.xxl}]} accessibilityRole="header">
        Pausepoint
      </Text>
      <Text style={[styles.sub, {color: colors.textMuted, fontSize: typography.fontSize.md}]}>
        {todayCount} pause{todayCount === 1 ? '' : 's'} shown today · toggle an app to watch it
      </Text>

      <TextInput
        style={[
          styles.search,
          {
            borderColor: colors.border,
            borderRadius: shape.radiusMd,
            color: colors.text,
            fontSize: typography.fontSize.md,
          },
        ]}
        placeholder="Search apps"
        placeholderTextColor={colors.textMuted}
        value={query}
        onChangeText={setQuery}
        accessibilityLabel="Search installed apps"
      />

      {loading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={colors.secondary} />
          <Text style={[styles.loaderText, {color: colors.textMuted}]}>
            Loading your apps…
          </Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.appId}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <Text style={[styles.empty, {color: colors.textMuted}]}>
              No apps match “{query}”.
            </Text>
          }
        />
      )}

      <View style={[styles.footer, {gap: spacing.sm}]}>
        <View style={styles.footerRow}>
          <Button label="Statistics" variant="outline" onPress={() => nav.navigate('statistics')} />
          <Button label="Settings" variant="outline" onPress={() => nav.navigate('settings')} />
        </View>
      </View>
    </View>
  );
}

function AppIcon({uri, name}: {uri?: string; name: string}) {
  const {colors, shape} = useTheme();
  if (uri) {
    return (
      <Image
        source={{uri}}
        style={[styles.icon, {borderRadius: shape.radiusSm, backgroundColor: colors.neutralSoft}]}
        accessibilityLabel={`${name} icon`}
      />
    );
  }
  return (
    <View
      style={[styles.icon, styles.iconFallback, {borderRadius: shape.radiusSm, backgroundColor: colors.surfaceTeal}]}
      accessibilityLabel={`${name} icon`}>
      <Text style={[styles.iconInitial, {color: colors.onSurfaceTeal}]}>
        {name.charAt(0).toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1},
  title: {fontWeight: '700', marginTop: 8},
  sub: {marginBottom: 12},
  search: {minHeight: 40, borderWidth: 1, paddingHorizontal: 12, marginBottom: 8 },
  list: {paddingBottom: 16},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  name: {flex: 1, fontSize: 16, marginRight: 8, marginLeft: 12 },
  rowRight: {flexDirection: 'row', alignItems: 'center', gap: 8 },
  icon: {width: 40, height: 40 },
  iconFallback: {alignItems: 'center', justifyContent: 'center' },
  iconInitial: {fontSize: 18, fontWeight: '700' },
  loader: {flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loaderText: {fontSize: 14 },
  empty: {textAlign: 'center', marginTop: 24 },
  footer: {marginTop: 8, paddingTop: 12 },
  footerRow: {flexDirection: 'row', gap: 8, justifyContent: 'space-between'},
});
