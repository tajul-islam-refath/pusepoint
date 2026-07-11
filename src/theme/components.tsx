/**
 * Pausepoint Design System — Base components
 *
 * Implements the calm, non-judgemental language: the "action" (Continue) and the
 * outline (Go back) are visually balanced — neither reads as success/failure.
 */

import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import {useTheme} from './ThemeProvider';

type ButtonVariant = 'action' | 'secondary' | 'outline' | 'ghost';
type ButtonSize = 'md' | 'lg';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: ViewStyle;
}

export function Button({
  label,
  onPress,
  variant = 'action',
  size = 'md',
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
  style,
}: ButtonProps) {
  const {colors, spacing, shape, typography} = useTheme();

  const isFilled = variant === 'action' || variant === 'secondary';
  const bg = isFilled ? colors.action : 'transparent';
  const fg = isFilled ? colors.onAction : colors.secondary;
  const borderColor = variant === 'outline' ? colors.borderTeal : 'transparent';

  const textSize = size === 'lg' ? typography.fontSize.lg : typography.fontSize.md;
  const padV = size === 'lg' ? spacing.md : spacing.sm;
  const padH = size === 'lg' ? spacing.xl : spacing.lg;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      style={({pressed}) => [
        styles.btn,
        {
          backgroundColor: bg,
          borderColor,
          borderWidth: variant === 'outline' ? 1.5 : 0,
          paddingVertical: padV,
          paddingHorizontal: padH,
          borderRadius: shape.radiusLg,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
        },
        style,
      ]}>
      <Text
        style={[
          styles.btnText,
          {color: fg, fontSize: textSize, fontWeight: typography.fontWeight.medium},
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

export interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export function Card({children, style}: CardProps) {
  const {colors, spacing, shape} = useTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderRadius: shape.radiusLg,
          padding: spacing.lg,
          borderColor: colors.border,
        },
        style,
      ]}>
      {children}
    </View>
  );
}

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  disabled?: boolean;
}

export function Chip({label, selected = false, onPress, disabled = false}: ChipProps) {
  const {colors, spacing, shape, typography} = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || !onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityState={{selected}}
      style={({pressed}) => [
        styles.chip,
        {
          backgroundColor: selected ? colors.surfaceTeal : colors.surface,
          borderColor: selected ? colors.borderTeal : colors.border,
          borderRadius: shape.radiusPill,
          paddingVertical: spacing.sm,
          paddingHorizontal: spacing.md,
          opacity: pressed ? 0.85 : 1,
        },
      ]}>
      <Text
        style={[
          styles.chipText,
          {
            color: selected ? colors.onSurfaceTeal : colors.text,
            fontSize: typography.fontSize.sm,
            fontWeight: selected
              ? typography.fontWeight.medium
              : typography.fontWeight.regular,
          },
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {alignItems: 'center', justifyContent: 'center'},
  btnText: {textAlign: 'center'},
  card: {elevation: 1, borderWidth: 1, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8},
  chip: {borderWidth: 1.5, alignItems: 'center', justifyContent: 'center'},
  chipText: {textAlign: 'center'},
});
