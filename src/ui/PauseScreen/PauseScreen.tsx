/**
 * PauseScreen — the hero interstitial (SRS §3.1, FR-3..FR-8, §4.1).
 *
 * Full-screen, calm, non-judgemental. Shows the target app, a countdown (Continue
 * disabled until 0), the reflection question with quick-tap chips + optional
 * free text, and two EQUAL-WEIGHT actions: Continue (action) and Go back (outline).
 * Both outcomes are logged; neither is framed as success/failure.
 */

import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Image,
} from 'react-native';
import {useTheme} from '../../theme';
import {Button, Chip} from '../../theme/components';
import {useStorage} from '../../app/StorageContext';
import {useNavigation, RouteParams} from '../../app/Navigator';
import {DEFAULT_SETTINGS} from '../../core/settings';
import {buildPauseEvent} from '../../core/pause';
import {closeOverlay} from '../../native/android/pauseBridge';

export function PauseScreen({route}: {route: RouteParams}) {
  const {colors, spacing, shape, typography} = useTheme();
  const storage = useStorage();
  const nav = useNavigation();

  const appName = route.appName ?? 'this app';
  const appIcon = route.appIcon;
  const appIconUri = route.iconUri;

  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [countdown, setCountdown] = useState(route.countdown ?? DEFAULT_SETTINGS.defaultCountdownSeconds);
  const [reason, setReason] = useState<string | null>(null);
  const [freeText, setFreeText] = useState('');

  useEffect(() => {
    let mounted = true;
    storage
      .getSettings()
      .then(s => {
        if (!mounted) return;
        setSettings(s);
        setCountdown(route.countdown ?? s.defaultCountdownSeconds);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [storage, route.countdown]);

  // Countdown ticking — fail-open: errors never trap the user (NFR-3).
  useEffect(() => {
    if (countdown <= 0) return;
    const id = setInterval(() => {
      setCountdown(c => (c <= 1 ? 0 : c - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [countdown]);

  const canContinue = countdown <= 0;

  const logAndLeave = async (outcome: 'proceeded' | 'turned_back') => {
    try {
      await storage.insertPauseEvent(
        buildPauseEvent({
          appId: route.appId ?? 'preview',
          countdownUsed: route.countdown ?? settings.defaultCountdownSeconds,
          outcome,
          answerReason: reason,
          answerText: settings.showFreeText ? freeText : null,
        }),
      );
    } catch (e) {
      // Fail open: logging must never block the user from the app.
      console.warn('pause event log failed (fail-open)', e);
    }
    // In production the native overlay closes: on proceed the target app
    // resumes; on turn-back we send the user home. Fail-open either way.
    if (route.overlay) {
      closeOverlay(outcome === 'turned_back');
    } else {
      nav.goBack();
    }
  };

  return (
    <View
      style={[styles.root, {backgroundColor: colors.background, padding: spacing.lg}]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          {appIconUri ? (
            <Image
              source={{uri: appIconUri}}
              style={[styles.icon, {borderRadius: shape.radiusSm, backgroundColor: colors.neutralSoft}]}
              accessibilityRole="image"
              accessibilityLabel={`${appName} icon`}
            />
          ) : appIcon ? (
            <Text style={styles.icon} accessibilityRole="image" accessibilityLabel={appName}>
              {appIcon}
            </Text>
          ) : (
            <View
              style={[styles.icon, styles.iconFallback, {borderRadius: shape.radiusSm, backgroundColor: colors.surfaceTeal}]}
              accessibilityRole="image"
              accessibilityLabel={`${appName} icon`}>
              <Text style={[styles.iconInitial, {color: colors.onSurfaceTeal}]}>
                {appName.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
          <Text
            style={[
              styles.appName,
              {color: colors.text, fontSize: typography.fontSize.lg},
            ]}>
            {appName}
          </Text>
        </View>

        <View style={[styles.ring, {borderColor: colors.secondary}]}>
          <Text
            style={[
              styles.countNumber,
              {color: colors.secondary, fontSize: typography.fontSize.xxl},
            ]}
            accessibilityLabel={`${countdown} seconds remaining`}>
            {countdown}
          </Text>
        </View>

        <Text
          style={[
            styles.question,
            {color: colors.text, fontSize: typography.fontSize.xl},
          ]}>
          {settings.promptQuestion}
        </Text>

        <View style={styles.chips}>
          {settings.promptChips.map(c => (
            <Chip
              key={c}
              label={c}
              selected={reason === c}
              onPress={() => setReason(c)}
            />
          ))}
        </View>

        {settings.showFreeText ? (
          <TextInput
            style={[
              styles.input,
              {
                borderColor: colors.border,
                borderRadius: shape.radiusMd,
                color: colors.text,
                fontSize: typography.fontSize.md,
              },
            ]}
            placeholder="Anything else?"
            placeholderTextColor={colors.textMuted}
            value={freeText}
            onChangeText={setFreeText}
            accessibilityLabel="Reflection free text"
            multiline
          />
        ) : null}
      </ScrollView>

      <View style={[styles.actions, {gap: spacing.sm}]}>
        <Button
          label={`Continue to ${appName}`}
          variant="action"
          size="lg"
          disabled={!canContinue}
          accessibilityHint="Resumes the app after your pause."
          onPress={() => logAndLeave('proceeded')}
        />
        <Button
          label="Go back"
          variant="outline"
          size="lg"
          accessibilityHint="Returns you to the home screen without opening the app."
          onPress={() => logAndLeave('turned_back')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1},
  scroll: {flexGrow: 1, alignItems: 'center', paddingVertical: 16},
  header: {alignItems: 'center', marginBottom: 24},
  icon: {width: 56, height: 56, marginBottom: 8},
  iconFallback: {alignItems: 'center', justifyContent: 'center'},
  iconInitial: {fontSize: 24, fontWeight: '700'},
  appName: {fontWeight: '600'},
  ring: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  countNumber: {fontWeight: '700'},
  question: {textAlign: 'center', fontWeight: '500', marginVertical: 16, paddingHorizontal: 8},
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
  },
  input: {width: '100%', minHeight: 64, borderWidth: 1, padding: 12, textAlignVertical: 'top'},
  actions: {paddingTop: 12},
});
