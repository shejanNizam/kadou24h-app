import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useToast } from '@/components/ui/Toast';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { getApiErrorMessage } from '@/lib/api/errors';

import { useMarkArrivedMutation } from '../api';
import type { RiderDelivery } from '../types';

interface TownGroup {
  townId: string;
  town: string;
  count: number;
}

/** The towns I carry parcels to and haven't said "arrived" yet, in the order I took them */
const townsToArrive = (deliveries: RiderDelivery[]): TownGroup[] => {
  const groups = new Map<string, TownGroup>();
  for (const d of deliveries) {
    const onTheRoad = d.status === 'picked_up' || d.status === 'in_transit';
    if (d.legType !== 'line_haul' || !d.toTownId || !onTheRoad || d.arrivedAt) continue;
    const group = groups.get(d.toTownId) ?? { townId: d.toTownId, town: d.toTownName ?? d.toName, count: 0 };
    group.count++;
    groups.set(d.toTownId, group);
  }
  return [...groups.values()];
};

/**
 * Car driver (town routes): one "Arrivé à {town}" for all the parcels going there. The next
 * moto or car is then looked for, and the customers who collect there are told.
 */
export function ArrivalBar({ deliveries }: { deliveries: RiderDelivery[] }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [confirming, setConfirming] = useState<TownGroup | null>(null);
  const [markArrived, { isLoading }] = useMarkArrivedMutation();
  const towns = townsToArrive(deliveries);
  if (!towns.length) return null;

  const confirm = async () => {
    if (!confirming) return;
    try {
      const result = await markArrived(confirming.townId).unwrap();
      toast.show(t('rider.arrival.done', { count: result.arrived, town: result.town }), 'success');
    } catch (e) {
      toast.show(getApiErrorMessage(e, t), 'danger');
    } finally {
      setConfirming(null);
    }
  };

  return (
    <View style={styles.box}>
      <View style={styles.head}>
        <Feather name="flag" size={16} color={Colors.primary} />
        <AppText variant="smallMedium" style={styles.flex}>
          {t('rider.arrival.title')}
        </AppText>
      </View>
      {towns.map((group) => (
        <Button
          key={group.townId}
          title={t('rider.arrival.button', { town: group.town, count: group.count })}
          icon="map-pin"
          onPress={() => setConfirming(group)}
        />
      ))}
      <ConfirmDialog
        visible={confirming !== null}
        icon="flag"
        title={t('rider.arrival.confirmTitle', { town: confirming?.town ?? '' })}
        message={t('rider.arrival.confirmText', { count: confirming?.count ?? 0 })}
        confirmLabel={t('rider.arrival.confirm')}
        onConfirm={() => void confirm()}
        onCancel={() => setConfirming(null)}
        loading={isLoading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: Spacing.sm, padding: Spacing.md, borderRadius: Radius.lg, backgroundColor: Colors.primarySoft },
  head: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  flex: { flex: 1 },
});
