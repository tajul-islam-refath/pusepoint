/**
 * Settings — countdown, soft-limit escalation, prompt wording, data (FR-14..FR-16, NFR-8).
 */

import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, ScrollView, TextInput, Switch, Alert} from 'react-native';
import {useTheme} from '../../theme';
import {Button, Card} from '../../theme/components';
import {useStorage} from '../../app/StorageContext';
import {useNavigation, RouteParams} from '../../app/Navigator';
import {Settings, COUNTDOWN_MIN, COUNTDOWN_MAX} from '../../core/types';
import {DEFAULT_SETTINGS, clampCountdown, withSettingsOverride} from '../../core/settings';

export function SettingsScreen({route: _route}: {route: RouteParams}) {
  const {colors, spacing, shape, typography} = useTheme();
  const storage = useStorage();
  const nav = useNavigation();
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    storage.getSettings().then(setSettings);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = (patch: Partial<Settings>) => {
    setSettings(prev => withSettingsOverride({...prev, ...patch}));
    setDirty(true);
  };

  const save = async () => {
    await storage.saveSettings(settings);
    setDirty(false);
  };

  const reset = async () => {
    await storage.resetAll();
    setSettings(DEFAULT_SETTINGS);
    setDirty(false);
  };

  const exportData = async () => {
    const json = await storage.exportData();
    // On device this would write a local file (FR-16); here we surface the size.
    Alert.alert('Export ready', `Saved locally only (${json.length} bytes).`);
  };

  const inputBase = {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: shape.radiusMd,
    color: colors.text,
    fontSize: typography.fontSize.md,
    padding: 10,
  } as const;

  return (
    <View style={[styles.root, {backgroundColor: colors.background, padding: spacing.lg}]}>
      <Text style={[styles.title, {color: colors.text, fontSize: typography.fontSize.xxl}]} accessibilityRole="header">
        Settings
      </Text>

      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <Text style={[styles.label, {color: colors.text}]}>
            Default pause length ({COUNTDOWN_MIN}–{COUNTDOWN_MAX}s)
          </Text>
          <TextInput
            style={[styles.input, inputBase]}
            keyboardType="number-pad"
            value={String(settings.defaultCountdownSeconds)}
            onChangeText={t => update({defaultCountdownSeconds: clampCountdown(Number(t) || COUNTDOWN_MIN)})}
            accessibilityLabel="Default pause length seconds"
          />

          <Text style={[styles.label, {color: colors.text}]}>Escalation multiplier</Text>
          <TextInput
            style={[styles.input, inputBase]}
            keyboardType="decimal-pad"
            value={String(settings.escalationMultiplier)}
            onChangeText={t => update({escalationMultiplier: Number(t) || 1})}
          />

          <Text style={[styles.label, {color: colors.text}]}>Escalation cap (s)</Text>
          <TextInput
            style={[styles.input, inputBase]}
            keyboardType="number-pad"
            value={String(settings.escalationCapSeconds)}
            onChangeText={t => update({escalationCapSeconds: Number(t) || COUNTDOWN_MAX})}
          />
        </Card>

        <Card>
          <Text style={[styles.label, {color: colors.text}]}>Reflection question</Text>
          <TextInput
            style={[styles.input, inputBase]}
            value={settings.promptQuestion}
            onChangeText={t => update({promptQuestion: t})}
            multiline
          />
          <Text style={[styles.label, {color: colors.text}]}>Quick-tap options (comma separated)</Text>
          <TextInput
            style={[styles.input, inputBase]}
            value={settings.promptChips.join(', ')}
            onChangeText={t =>
              update({promptChips: t.split(',').map(s => s.trim()).filter(Boolean)})
            }
          />
          <View style={styles.toggleRow}>
            <Text style={[styles.label, {color: colors.text}]}>Free-text answer</Text>
            <Switch
              value={settings.showFreeText}
              onValueChange={v => update({showFreeText: v})}
              thumbColor={settings.showFreeText ? colors.secondary : undefined}
            />
          </View>
        </Card>

        <Card>
          <Text style={[styles.label, {color: colors.text}]}>Your data</Text>
          <View style={styles.dataRow}>
            <Button label="Export" variant="outline" onPress={exportData} />
            <Button label="Reset all" variant="ghost" onPress={reset} accessibilityLabel="Reset all local data" />
          </View>
          <Text style={[styles.muted, {color: colors.textMuted}]}>
            Everything stays on this device (NFR-4).
          </Text>
        </Card>
      </ScrollView>

      <View style={styles.footer}>
        {dirty ? (
          <Button label="Save changes" variant="action" onPress={save} />
        ) : null}
        <Button label="Back" variant="outline" onPress={() => nav.goBack()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1},
  title: {fontWeight: '700', marginTop: 8},
  content: {gap: 12, paddingVertical: 16},
  label: {fontSize: 14, fontWeight: '600', marginTop: 10, marginBottom: 4},
  input: {minHeight: 40},
  toggleRow: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10},
  dataRow: {flexDirection: 'row', gap: 12, marginTop: 6},
  muted: {fontSize: 13, marginTop: 8 },
  footer: {gap: 8, paddingTop: 12 },
});
