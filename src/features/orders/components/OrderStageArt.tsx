import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { Illustrations } from '@/constants/illustrations';

import type { SubOrder, SubOrderStatus } from '../types';

type Stage = 'preparing' | 'onTheWay' | 'delivered';

const PREPARING: SubOrderStatus[] = ['new', 'accepted', 'preparing', 'ready_for_pickup'];

/**
 * Where the order is, at a glance (Figma illustrations): with the stores, on its way, or
 * delivered. Several stores: the furthest one still moving decides (any parcel on its way →
 * on its way; all delivered → delivered). Nothing for an unpaid or cancelled order.
 */
export function orderStage(subOrders: Pick<SubOrder, 'status'>[]): Stage | null {
  const live = subOrders.filter((s) => s.status !== 'cancelled');
  if (!live.length) return null;
  if (live.every((s) => s.status === 'delivered')) return 'delivered';
  if (live.some((s) => s.status === 'in_delivery')) return 'onTheWay';
  if (live.some((s) => PREPARING.includes(s.status))) return 'preparing';
  return null;
}

export function OrderStageArt({ subOrders }: { subOrders: Pick<SubOrder, 'status'>[] }) {
  const { t } = useTranslation();
  const stage = orderStage(subOrders);
  if (!stage) return null;
  return (
    <View style={styles.card}>
      <Image source={Illustrations[stage]} style={styles.image} contentFit="contain" accessibilityIgnoresInvertColors />
      <AppText variant="title" align="center">
        {t(`order.stage.${stage}`)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', gap: Spacing.sm, padding: Spacing.lg, borderRadius: Radius.lg, backgroundColor: Colors.primarySoft },
  image: { width: '100%', maxWidth: 300, aspectRatio: 1.6 },
});
