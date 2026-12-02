import { StyleSheet, View } from 'react-native';

import { Colors } from '@/constants/theme';

const SKIN = '#8D5A3B';
const FEATURES = '#2B1A12';

/**
 * Elhadji, the help assistant: a small smiling person (client, 2026-12-02). Drawn with plain
 * views so it needs no image or extra library; the Figma illustration can replace it here,
 * in one place, for every screen that shows the assistant.
 */
export function AssistantAvatar({ size = 40 }: { size?: number }) {
  const s = size;
  return (
    <View
      style={[styles.circle, { width: s, height: s, borderRadius: s / 2 }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      {/* Shoulders */}
      <View
        style={[
          styles.body,
          { width: s * 0.78, height: s * 0.42, borderTopLeftRadius: s * 0.39, borderTopRightRadius: s * 0.39, bottom: -s * 0.06, left: s * 0.11 },
        ]}
      />
      {/* Head */}
      <View style={[styles.head, { width: s * 0.46, height: s * 0.46, borderRadius: s * 0.23, top: s * 0.14, left: s * 0.27 }]}>
        <View style={[styles.eye, { width: s * 0.055, height: s * 0.055, borderRadius: s, top: s * 0.15, left: s * 0.12 }]} />
        <View style={[styles.eye, { width: s * 0.055, height: s * 0.055, borderRadius: s, top: s * 0.15, right: s * 0.12 }]} />
        {/* Smile: the bottom half of a ring */}
        <View
          style={[
            styles.smile,
            {
              width: s * 0.2,
              height: s * 0.1,
              borderBottomLeftRadius: s * 0.1,
              borderBottomRightRadius: s * 0.1,
              borderWidth: Math.max(1.5, s * 0.035),
              top: s * 0.24,
              left: s * 0.13,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { backgroundColor: Colors.primarySoft, borderWidth: 1, borderColor: Colors.primaryBorder, overflow: 'hidden' },
  body: { position: 'absolute', backgroundColor: Colors.primary },
  head: { position: 'absolute', backgroundColor: SKIN },
  eye: { position: 'absolute', backgroundColor: FEATURES },
  smile: { position: 'absolute', borderColor: FEATURES, borderTopWidth: 0, borderTopColor: 'transparent' },
});
