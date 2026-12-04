import Feather from '@expo/vector-icons/Feather';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { pickDefaultAddress, useGetAddressesQuery } from '@/features/address/api';
import { townSearchKey, useGetTownsQuery } from '@/features/address/towns';
import { useGetDeliveryQuoteQuery } from '@/features/orders/api';
import { errorCode, getApiErrorMessage } from '@/lib/api/errors';
import { formatGNF } from '@/lib/format';
import { useAppSelector } from '@/store/hooks';

/**
 * Shows the estimated delivery price and time from a store to the buyer's
 * default address town (`GET /delivery-quote`), before adding to cart.
 */
export function DeliveryQuoteBanner({ vendorId }: { vendorId: string }) {
  const { t } = useTranslation();
  const signedIn = useAppSelector((s) => s.auth.status === 'signedIn');
  const addresses = useGetAddressesQuery(undefined, { skip: !signedIn });
  const towns = useGetTownsQuery(undefined, { skip: !signedIn });
  const address = pickDefaultAddress(addresses.data);

  const townId = address?.townId ?? towns.data?.find((town) => townSearchKey(town.name) === townSearchKey(address?.city ?? ''))?._id;

  const quote = useGetDeliveryQuoteQuery(
    {
      vendorId,
      townId: townId ?? '',
      lat: address?.location.lat,
      lng: address?.location.lng,
    },
    { skip: !signedIn || !townId },
  );

  if (!signedIn || !townId || quote.isLoading) return null;

  if (quote.isError) {
    // Only "no car goes to your town" helps the buyer; other problems (a store without a town) stay hidden
    if (errorCode(quote.error) !== 'NO_ROUTE_TO_TOWN') return null;
    return (
      <View style={[styles.box, styles.warn]}>
        <Feather name="alert-circle" size={16} color={Colors.warningText} />
        <AppText variant="caption" color={Colors.warningText} style={styles.flex}>
          {getApiErrorMessage(quote.error, t)}
        </AppText>
      </View>
    );
  }

  const data = quote.data;
  if (!data || !data.options.length) return null;

  const toName = data.to.name;
  const first = data.options[0];
  const hasTwo = data.options.length > 1;
  const homeOpt = data.options.find((o) => o.receive === 'home');
  const pickupOpt = data.options.find((o) => o.receive !== 'home');
  const minPrice = Math.min(...data.options.map((o) => o.total));

  const title =
    first.receive === 'pickup_store'
      ? t('checkout.quoteStorePickup', { town: toName })
      : hasTwo
        ? t('checkout.quoteFrom', { town: toName, price: formatGNF(minPrice) })
        : first.approximate
          ? t('checkout.quoteApprox', { town: toName, price: formatGNF(first.total) })
          : t('checkout.quoteTitle', { town: toName, price: formatGNF(first.total) });

  const eta = first.estimatedHours ? t('checkout.eta', { count: first.estimatedHours }) : null;
  const routeText = first.towns.length > 1 ? first.towns.join(' → ') : null;
  const sub =
    hasTwo && homeOpt && pickupOpt
      ? [t('checkout.quoteOptions', { pickup: formatGNF(pickupOpt.total), home: formatGNF(homeOpt.total) }), routeText, eta]
          .filter(Boolean)
          .join(' · ')
      : [first.receive === 'pickup_point' ? t('checkout.quotePickupOnly', { town: first.pickupTown ?? toName }) : null, routeText, eta]
          .filter(Boolean)
          .join(' · ');

  return (
    <View style={styles.box}>
      <Feather name="truck" size={16} color={Colors.primary} />
      <View style={styles.flex}>
        <AppText variant="smallMedium">{title}</AppText>
        {sub ? (
          <AppText variant="caption" color={Colors.textMuted}>
            {sub}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  warn: {
    backgroundColor: Colors.warningSoft,
    borderColor: Colors.warning,
  },
  flex: { flex: 1 },
});
