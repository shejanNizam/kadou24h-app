import Feather from '@expo/vector-icons/Feather';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { TextField } from '@/components/ui/TextField';
import { Colors, MinTouch, Radius, Spacing } from '@/constants/theme';

import { townSearchKey, useGetTownsQuery, type Town } from '../towns';

/** Rows shown at once: enough for a region, light on slow phones once sub-prefectures exist */
const MAX_ROWS = 60;

/**
 * "Ville" of an address or a store (client, 2026-12-03): picked from the team's list, so
 * delivery to another town always finds its route. Until the team has added towns (or if the
 * list can't load), it falls back to typing the city, as before.
 */
export function TownField({
  townId,
  onSelect,
  city,
  onCityChange,
  error,
}: {
  townId?: string;
  onSelect: (town: Town) => void;
  /** The typed city, used only while there is no town list */
  city: string;
  onCityChange: (city: string) => void;
  error?: string;
}) {
  const { t } = useTranslation();
  const { data: towns, isLoading, isError } = useGetTownsQuery();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const selected = towns?.find((town) => town._id === townId);
  const shown = useMemo(() => {
    const key = townSearchKey(search);
    const list = (towns ?? []).filter((town) => !key || townSearchKey(town.name).includes(key));
    return list.slice(0, MAX_ROWS);
  }, [towns, search]);

  if (isLoading) {
    return (
      <View style={styles.wrapper}>
        <AppText variant="label" style={styles.label}>
          {t('address.city')}
        </AppText>
        <View style={[styles.field, { borderColor: Colors.border }]}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      </View>
    );
  }
  if (isError || !towns?.length) {
    return <TextField label={t('address.city')} value={city} onChangeText={onCityChange} error={error} maxLength={60} />;
  }

  const choose = (town: Town) => {
    onSelect(town);
    setOpen(false);
    setSearch('');
  };

  return (
    <View style={styles.wrapper}>
      <AppText variant="label" style={styles.label}>
        {t('address.city')}
      </AppText>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={selected ? `${t('address.city')}: ${selected.name}` : t('address.pickTown')}
        style={[styles.field, { borderColor: error ? Colors.danger : Colors.border }]}>
        <Feather name="map-pin" size={18} color={Colors.textMuted} />
        <View style={styles.flex}>
          {selected ? (
            <>
              <AppText variant="bodyMedium">{selected.name}</AppText>
              <AppText variant="caption" color={Colors.textMuted}>
                {t('address.townRegion', { region: selected.region })}
              </AppText>
            </>
          ) : (
            <AppText color={Colors.textSubtle}>{t('address.pickTown')}</AppText>
          )}
        </View>
        <Feather name="chevron-down" size={18} color={Colors.textMuted} />
      </Pressable>
      {error ? (
        <AppText variant="small" color={Colors.danger} accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}

      <BottomSheet visible={open} title={t('address.pickTown')} onClose={() => setOpen(false)}>
        <TextField icon="search" placeholder={t('address.searchTown')} value={search} onChangeText={setSearch} autoCorrect={false} />
        {shown.length === 0 ? (
          <AppText color={Colors.textMuted} style={styles.empty}>
            {t('address.noTownFound')}
          </AppText>
        ) : (
          shown.map((town) => {
            const active = town._id === townId;
            return (
              <Pressable
                key={town._id}
                onPress={() => choose(town)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[styles.row, active && styles.rowActive]}>
                <View style={styles.flex}>
                  <AppText variant="bodyMedium">{town.name}</AppText>
                  <AppText variant="caption" color={Colors.textMuted}>
                    {t('address.townRegion', { region: town.region })}
                  </AppText>
                </View>
                {active && <Feather name="check" size={18} color={Colors.primary} />}
              </Pressable>
            );
          })
        )}
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: Spacing.xs + 2 },
  label: { marginLeft: Spacing.xxs },
  flex: { flex: 1 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    minHeight: 50,
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.background,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    minHeight: MinTouch,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
  },
  rowActive: { backgroundColor: Colors.primarySoft },
  empty: { textAlign: 'center', paddingVertical: Spacing.lg },
});
