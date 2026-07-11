/**
 * Statistics — local, private dashboard (SRS FR-11, NFR-4, §4.1).
 */

import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {useTheme} from '../../theme';
import {Button, Card} from '../../theme/components';
import {useStorage} from '../../app/StorageContext';
import {useNavigation, RouteParams} from '../../app/Navigator';
import {summarize, bucketByDay} from '../../core/stats';

export function StatisticsScreen({route: _route}: {route: RouteParams}) {
  const {colors, spacing, typography} = useTheme();
  const storage = useStorage();
  const nav = useNavigation();
  const [total, setTotal] = useState(0);
  const [proceeded, setProceeded] = useState(0);
  const [turnedBack, setTurnedBack] = useState(0);
  const [topReasons, setTopReasons] = useState<{reason: string; count: number}[]>([]);
  const [days, setDays] = useState<{day: string; pauses: number}[]>([]);

  useEffect(() => {
    storage.getPauseEvents().then(events => {
      const s = summarize(events);
      setTotal(s.totalPauses);
      setProceeded(s.proceeded);
      setTurnedBack(s.turnedBack);
      setTopReasons(s.topReasons.slice(0, 5));
      setDays(bucketByDay(events).map(d => ({day: d.day, pauses: d.pauses})));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={[styles.root, {backgroundColor: colors.background, padding: spacing.lg}]}>
      <Text style={[styles.title, {color: colors.text, fontSize: typography.fontSize.xxl}]} accessibilityRole="header">
        Your pauses
      </Text>

      <View style={styles.split}>
        <Card style={styles.splitCard}>
          <Text style={[styles.big, {color: colors.secondary}]}>{proceeded}</Text>
          <Text style={[styles.cap, {color: colors.textMuted}]}>Continued</Text>
        </Card>
        <Card style={styles.splitCard}>
          <Text style={[styles.big, {color: colors.secondary}]}>{turnedBack}</Text>
          <Text style={[styles.cap, {color: colors.textMuted}]}>Went back</Text>
        </Card>
      </View>

      <Card>
        <Text style={[styles.h, {color: colors.text}]}>Total pauses: {total}</Text>
        {topReasons.length === 0 ? (
          <Text style={[styles.muted, {color: colors.textMuted}]}>No reasons logged yet.</Text>
        ) : (
          topReasons.map(r => (
            <Text key={r.reason} style={[styles.reason, {color: colors.text}]}>
              {r.reason} — {r.count}
            </Text>
          ))
        )}
      </Card>

      <Card>
        <Text style={[styles.h, {color: colors.text}]}>By day</Text>
        {days.length === 0 ? (
          <Text style={[styles.muted, {color: colors.textMuted}]}>No data yet.</Text>
        ) : (
          days.map(d => (
            <Text key={d.day} style={[styles.reason, {color: colors.text}]}>
              {d.day}: {d.pauses}
            </Text>
          ))
        )}
      </Card>

      <Button label="Back" variant="outline" onPress={() => nav.goBack()} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, gap: 12},
  title: {fontWeight: '700', marginTop: 8},
  split: {flexDirection: 'row', gap: 12},
  splitCard: {flex: 1, alignItems: 'center'},
  big: {fontSize: 32, fontWeight: '700'},
  cap: {fontSize: 13, marginTop: 4},
  h: {fontSize: 16, fontWeight: '600', marginBottom: 6},
  muted: {fontSize: 14},
  reason: {fontSize: 14, marginTop: 2},
});
