import Feather from '@expo/vector-icons/Feather';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Image, type ImageSource } from 'expo-image';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';

import { AppText } from './AppText';
import { Button } from './Button';

export interface EmptyStateProps {
  /** Feather has no motorcycle: "motorbike" comes from MaterialCommunityIcons (moto-taxi screens) */
  icon?: ComponentProps<typeof Feather>['name'] | 'motorbike';
  /** A Figma illustration (constants/illustrations), shown instead of the icon */
  illustration?: ImageSource | number;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

/**
 * One component for every empty / error / "sign in first" state: a Figma illustration where
 * there is one, else an icon.
 */
export function EmptyState({ icon = 'inbox', illustration, title, message, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      {illustration ? (
        <Image source={illustration} style={styles.illustration} contentFit="contain" accessibilityIgnoresInvertColors />
      ) : (
        <View style={styles.iconCircle}>
          {icon === 'motorbike' ? (
            <MaterialCommunityIcons name="motorbike" size={40} color={Colors.primary} />
          ) : (
            <Feather name={icon} size={36} color={Colors.primary} />
          )}
        </View>
      )}
      <AppText variant="h3" align="center">
        {title}
      </AppText>
      {message && (
        <AppText variant="body" color={Colors.textMuted} align="center">
          {message}
        </AppText>
      )}
      {actionLabel && onAction && <Button title={actionLabel} onPress={onAction} style={styles.action} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.md, padding: Spacing.xxl },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  // Wide and short enough to leave room for the text on small phones
  illustration: { width: '80%', maxWidth: 280, aspectRatio: 1.25, marginBottom: Spacing.sm },
  action: { alignSelf: 'stretch', marginTop: Spacing.md },
});
