import { StyleSheet, View } from 'react-native';

import { Colors } from '@/constants/theme';

// Medium brown skin and Afro hair, like the real Elhadji (client, 2026-12-03)
const SKIN = '#C68E63';
const HAIR = '#21160F';
const FEATURES = '#2B1A12';

/**
 * The puffs that make the Afro, as fractions of the avatar size: overlapping circles around
 * and above the head, drawn behind it.
 */
const AFRO: { size: number; top: number; left: number }[] = [
  { size: 0.56, top: 0.03, left: 0.22 },
  { size: 0.32, top: 0.1, left: 0.12 },
  { size: 0.32, top: 0.1, left: 0.56 },
  { size: 0.22, top: 0.28, left: 0.13 },
  { size: 0.22, top: 0.28, left: 0.65 },
  { size: 0.26, top: 0.05, left: 0.2 },
  { size: 0.26, top: 0.05, left: 0.54 },
];

/**
 * Elhadji, the help assistant: a small smiling person (client, 2026-12-02). Drawn with plain
 * views so it needs no image or extra library; the Figma illustration can replace it here,
 * in one place, for every screen that shows the assistant.
 */
export function AssistantAvatar({ size = 40 }: { size?: number }) {
  const s = size;
  const head = s * 0.44;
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
      {/* Afro, behind the head */}
      {AFRO.map((p, i) => (
        <View key={i} style={[styles.hair, { width: s * p.size, height: s * p.size, borderRadius: s, top: s * p.top, left: s * p.left }]} />
      ))}
      {/* Head */}
      <View style={[styles.head, { width: head, height: head, borderRadius: head / 2, top: s * 0.2, left: s * 0.28 }]}>
        {/* Hairline over the forehead */}
        <View style={[styles.hair, { width: s * 0.54, height: s * 0.3, borderRadius: s, top: -s * 0.2, left: -s * 0.05 }]} />
        <View style={[styles.eye, { width: s * 0.055, height: s * 0.055, borderRadius: s, top: s * 0.17, left: s * 0.11 }]} />
        <View style={[styles.eye, { width: s * 0.055, height: s * 0.055, borderRadius: s, top: s * 0.17, right: s * 0.11 }]} />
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
              top: s * 0.26,
              left: s * 0.12,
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
  hair: { position: 'absolute', backgroundColor: HAIR },
  head: { position: 'absolute', backgroundColor: SKIN, overflow: 'hidden' },
  eye: { position: 'absolute', backgroundColor: FEATURES },
  smile: { position: 'absolute', borderColor: FEATURES, borderTopWidth: 0, borderTopColor: 'transparent' },
});
