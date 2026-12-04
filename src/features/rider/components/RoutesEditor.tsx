import Feather from '@expo/vector-icons/Feather';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { Colors, MinTouch, Radius, Spacing } from '@/constants/theme';
import { townSearchKey, useGetTownsQuery, type Town } from '@/features/address/towns';

import type { CarRoute } from '../types';

export interface RouteDraft {
  a?: Pick<Town, '_id' | 'name' | 'region'>;
  b?: Pick<Town, '_id' | 'name' | 'region'>;
}

const MAX_ROUTES = 20;
/** Rows shown at once in the town list */
const MAX_ROWS = 60;

/** Saved routes come populated (GET /riders/me); a plain id means the town was removed */
export const routesFrom = (saved: CarRoute[] = []): RouteDraft[] => {
  const town = (x: CarRoute['townA']) => (typeof x === 'string' ? undefined : x);
  const drafts = saved.map((r) => ({ a: town(r.townA), b: town(r.townB) }));
  return drafts.length ? drafts : [{}];
};

/** Complete routes as the API wants them, or an error key */
export function routesPayload(routes: RouteDraft[]): { routes: { townA: string; townB: string }[]; error?: 'routeRequired' | 'routeSame' } {
  const complete = routes.filter((r) => r.a && r.b);
  if (!complete.length) return { routes: [], error: 'routeRequired' };
  if (complete.some((r) => r.a!._id === r.b!._id)) return { routes: [], error: 'routeSame' };
  return { routes: complete.map((r) => ({ townA: r.a!._id, townB: r.b!._id })) };
}

/**
 * Car driver (client, 2026-12-03): the towns I drive between, both ways. I see those parcels
 * first, wherever I am, and stores pick me for them.
 */
export function RoutesEditor({ routes, onChange, error }: { routes: RouteDraft[]; onChange: (routes: RouteDraft[]) => void; error?: string }) {
  const { t } = useTranslation();
  const { data: towns = [] } = useGetTownsQuery();
  const [picking, setPicking] = useState<{ index: number; end: 'a' | 'b' } | null>(null);
  const [search, setSearch] = useState('');
  const name = (town?: RouteDraft['a']) => town?.name ?? t('kycRider.pickTown');

  const shown = useMemo(() => {
    const key = townSearchKey(search);
    return towns.filter((town) => !key || townSearchKey(town.name).includes(key)).slice(0, MAX_ROWS);
  }, [towns, search]);

  const close = () => {
    setPicking(null);
    setSearch('');
  };

  return (
    <>
      {routes.map((r, i) => (
        <View key={i} style={styles.route}>
          <View style={styles.row}>
            <AppText variant="label" style={styles.flex}>
              {t('kycRider.routeN', { n: i + 1 })}
            </AppText>
            {routes.length > 1 && (
              <Pressable onPress={() => onChange(routes.filter((_, k) => k !== i))} hitSlop={8} accessibilityRole="button" accessibilityLabel={t('common.remove')}>
                <Feather name="trash-2" size={16} color={Colors.danger} />
              </Pressable>
            )}
          </View>
          <TownButton label={t('kycRider.townA')} value={name(r.a)} empty={!r.a} onPress={() => setPicking({ index: i, end: 'a' })} />
          <TownButton label={t('kycRider.townB')} value={name(r.b)} empty={!r.b} onPress={() => setPicking({ index: i, end: 'b' })} />
        </View>
      ))}
      <Button title={t('kycRider.addRoute')} variant="outline" icon="plus" onPress={() => onChange([...routes, {}])} disabled={routes.length >= MAX_ROUTES} />
      {error ? (
        <AppText variant="caption" color={Colors.danger}>
          {error}
        </AppText>
      ) : null}

      <BottomSheet visible={picking !== null} title={t('kycRider.pickTown')} onClose={close}>
        <TextField icon="search" placeholder={t('address.searchTown')} value={search} onChangeText={setSearch} autoCorrect={false} />
        {shown.length === 0 ? (
          <AppText color={Colors.textMuted} style={styles.empty}>
            {t('address.noTownFound')}
          </AppText>
        ) : (
          shown.map((town) => (
            <Pressable
              key={town._id}
              onPress={() => {
                if (!picking) return;
                onChange(routes.map((r, k) => (k === picking.index ? { ...r, [picking.end]: town } : r)));
                close();
              }}
              accessibilityRole="button"
              style={styles.townRow}>
              <Feather name="map-pin" size={16} color={Colors.primary} />
              <View style={styles.flex}>
                <AppText variant="bodyMedium">{town.name}</AppText>
                <AppText variant="caption" color={Colors.textMuted}>
                  {t('address.townRegion', { region: town.region })}
                </AppText>
              </View>
            </Pressable>
          ))
        )}
      </BottomSheet>
    </>
  );
}

function TownButton({ label, value, empty, onPress }: { label: string; value: string; empty: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${label}: ${value}`} style={styles.town}>
      <AppText variant="caption" color={Colors.textMuted} style={styles.townLabel}>
        {label}
      </AppText>
      <AppText variant="body" color={empty ? Colors.textSubtle : Colors.text} style={styles.flex} numberOfLines={1}>
        {value}
      </AppText>
      <Feather name="chevron-down" size={16} color={Colors.textSubtle} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  route: { gap: Spacing.sm, padding: Spacing.lg, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border },
  town: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, padding: Spacing.md, borderRadius: Radius.md, backgroundColor: Colors.surface },
  townLabel: { width: 56 },
  townRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, minHeight: MinTouch, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border },
  empty: { textAlign: 'center', paddingVertical: Spacing.lg },
});
