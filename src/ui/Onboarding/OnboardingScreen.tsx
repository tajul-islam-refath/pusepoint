/**
 * Onboarding — concept, permission request, first watch (SRS FR-13, FR-17, §4.1).
 */

import React from 'react';
import {View, Text, StyleSheet, ScrollView} from 'react-native';
import {useTheme} from '../../theme';
import {Button, Card} from '../../theme/components';
import {useNavigation, RouteParams} from '../../app/Navigator';
import {openAccessibilitySettings} from '../../native/android/pauseBridge';

export function OnboardingScreen({route: _route}: {route: RouteParams}) {
  const {colors, spacing, typography} = useTheme();
  const nav = useNavigation();

  return (
    <View style={[styles.root, {backgroundColor: colors.background, padding: spacing.lg}]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, {color: colors.text, fontSize: typography.fontSize.xxl}]} accessibilityRole="header">
          A mindful pause
        </Text>
        <Text style={[styles.lead, {color: colors.text, fontSize: typography.fontSize.lg}]}>
          Before an app you choose opens, Pausepoint asks one gentle question. No
          blocking, no judgement — just a moment to decide.
        </Text>

        <Card>
          <Text style={[styles.h, {color: colors.text}]}>Why a permission?</Text>
          <Text style={[styles.body, {color: colors.textMuted}]}>
            To show the pause, Pausepoint needs to know when a watched app opens.
            On Android this uses the Accessibility service solely to detect app
            launches — it never reads your content.
          </Text>
        </Card>

        <Card>
          <Text style={[styles.h, {color: colors.text}]}>You're in control</Text>
          <Text style={[styles.body, {color: colors.textMuted}]}>
            You can leave anytime. There's nothing to fight and no nagging — if you
            uninstall, that's fine. This is by design (FR-17).
          </Text>
        </Card>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label="Grant permission & continue"
          variant="action"
          size="lg"
          onPress={() => {
            openAccessibilitySettings();
            nav.replace('dashboard');
          }}
          accessibilityLabel="Continue onboarding"
        />
        <Button
          label="Maybe later"
          variant="ghost"
          onPress={() => nav.replace('dashboard')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1},
  content: {flexGrow: 1, gap: 16, paddingVertical: 16},
  title: {fontWeight: '700', marginTop: 8},
  lead: {lineHeight: 26},
  h: {fontSize: 16, fontWeight: '600', marginBottom: 6},
  body: {fontSize: 14, lineHeight: 20},
  footer: {gap: 8, paddingTop: 12},
});
