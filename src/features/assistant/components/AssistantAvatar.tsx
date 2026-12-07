import { StyleSheet, View } from 'react-native';

import { Colors } from '@/constants/theme';

// Medium brown skin and short men's hair (client, 2026-12-07: the Afro looked like a woman's hair)
const SKIN = '#C68E63';
const HAIR = '#21160F';
const FEATURES = '#2B1A12';

/**
 * Elhadji, the help assistant: a small smiling person (client, 2026-12-02). Drawn with plain
 * views so it needs no image or extra library; the Figma illustration can replace it here,
 * in one place, for every screen that shows the assistant.
 */
export function AssistantAvatar({ size = 40 }: { size?: number }) {
  const s = size;
  const head = s * 0.44;
  const top = s * 0.2;
  const left = s * 0.28;
  return (
    <View
      style={[styles.circle, { width: s, height: s, borderRadius: s / 2 }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      {/* Shoulders and neck */}
      <View
        style={[
          styles.body,
          { width: s * 0.78, height: s * 0.42, borderTopLeftRadius: s * 0.39, borderTopRightRadius: s * 0.39, bottom: -s * 0.06, left: s * 0.11 },
        ]}
      />
      <View style={[styles.skin, { width: head * 0.38, height: head * 0.4, top: top + head * 0.8, left: left + head * 0.31 }]} />
      {/* Short hair: a close cap over the top of the head, no volume on the sides */}
      <View
        style={[
          styles.hair,
          {
            width: head * 1.06,
            height: head * 0.56,
            borderTopLeftRadius: head * 0.53,
            borderTopRightRadius: head * 0.53,
            borderBottomLeftRadius: head * 0.12,
            borderBottomRightRadius: head * 0.12,
            top: top - head * 0.06,
            left: left - head * 0.03,
          },
        ]}
      />
      {/* Ears */}
      <View style={[styles.skin, { width: head * 0.2, height: head * 0.24, borderRadius: head, top: top + head * 0.4, left: left - head * 0.08 }]} />
      <View style={[styles.skin, { width: head * 0.2, height: head * 0.24, borderRadius: head, top: top + head * 0.4, left: left + head * 0.88 }]} />
      {/* Head */}
      <View style={[styles.skin, styles.clip, { width: head, height: head, borderRadius: head / 2, top, left }]}>
        {/* Straight hairline across the forehead */}
        <View style={[styles.hair, { width: head, height: head * 0.26, borderBottomLeftRadius: head * 0.06, borderBottomRightRadius: head * 0.06, top: 0, left: 0 }]} />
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
  skin: { position: 'absolute', backgroundColor: SKIN },
  clip: { overflow: 'hidden' },
  eye: { position: 'absolute', backgroundColor: FEATURES },
  smile: { position: 'absolute', borderColor: FEATURES, borderTopWidth: 0, borderTopColor: 'transparent' },
});
