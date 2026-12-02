import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Colors, Fonts, MaxContentWidth, MinTouch, Radius, Spacing } from '@/constants/theme';

const STEPS: { key: 'pickup' | 'dropoff' | 'price'; icon: ComponentProps<typeof Feather>['name'] }[] = [
  { key: 'pickup', icon: 'map-pin' },
  { key: 'dropoff', icon: 'flag' },
  { key: 'price', icon: 'tag' },
];

/**
 * Moto-taxi in 3 steps, shown before the map the first time (client, 2026-12-02: a new
 * customer could get lost on the map). Very short sentences, simple words, large letters,
 * no voice. "Skip" and "Got it" both close it for good; the map's "?" shows it again.
 */
export function RideGuide({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation();
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
      <View style={[styles.inner, styles.top]}>
        <Pressable onPress={onDone} accessibilityRole="button" hitSlop={12} style={styles.skip}>
          <AppText variant="title" color={Colors.textMuted}>
            {t('ride.guide.skip')}
          </AppText>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={[styles.inner, styles.content]}>
        <AppText variant="h1" accessibilityRole="header">
          {t('ride.guide.title')}
        </AppText>
        {STEPS.map((step, i) => (
          <View key={step.key} style={styles.step}>
            <View style={styles.number}>
              <AppText variant="h2" color={Colors.textOnPrimary}>
                {i + 1}
              </AppText>
            </View>
            <View style={styles.flex}>
              <View style={styles.row}>
                <Feather name={step.icon} size={22} color={Colors.primary} />
                <AppText variant="h2">{t(`ride.guide.${step.key}Title`)}</AppText>
              </View>
              <AppText variant="h3" color={Colors.textMuted} style={styles.text}>
                {t(`ride.guide.${step.key}Text`)}
              </AppText>
            </View>
          </View>
        ))}
      </ScrollView>
      <View style={[styles.inner, styles.footer]}>
        <Button title={t('ride.guide.start')} onPress={onDone} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  inner: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', paddingHorizontal: Spacing.xl },
  top: { alignItems: 'flex-end' },
  skip: { minHeight: MinTouch, justifyContent: 'center' },
  content: { gap: Spacing.xl, paddingTop: Spacing.md, paddingBottom: Spacing.xxl },
  step: { flexDirection: 'row', gap: Spacing.lg, padding: Spacing.lg, borderRadius: Radius.lg, backgroundColor: Colors.primarySoft },
  number: { width: 52, height: 52, borderRadius: 26, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1, gap: Spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  // Large, but regular weight: easier to read than bold for a sentence
  text: { fontFamily: Fonts.regular },
  footer: { paddingVertical: Spacing.md },
});
