/**
 * Delivery status → colour and the rider's one next action (APP_SPEC §7.4).
 * Labels live in i18n: status.delivery.<value>, rider.step.<action>.
 */
import type { TFunction } from 'i18next';

import type { StatusTone } from '@/components/ui/StatusPill';
import type { DeliveryStatus, GeoPoint } from '@/features/orders/types';
import { distanceKm } from '@/lib/geo';

import type { RiderDelivery } from './types';

export const DELIVERY_TONE: Record<DeliveryStatus, StatusTone> = {
  pending_assignment: 'grey',
  assigned: 'blue',
  accepted: 'blue',
  declined: 'grey',
  going_to_pickup: 'amber',
  picked_up: 'purple',
  in_transit: 'purple',
  delivered: 'green',
  cancelled: 'red',
};

/** The rider sees a job waiting for their answer as "a trip for you" (client wording) */
export const riderStatusLabel = (status: DeliveryStatus, t: TFunction) =>
  status === 'assigned' ? t('rider.assignedToYou') : t(`status.delivery.${status}`);

/**
 * What the big bottom button does now:
 * answer (accept / decline) → leave for pickup → type the pickup code →
 * type the handover code → done.
 */
export type RiderStep = 'answer' | 'leave' | 'pickupCode' | 'handoverCode' | 'done';

export function riderStep(status: DeliveryStatus): RiderStep {
  switch (status) {
    case 'assigned':
      return 'answer';
    case 'accepted':
      return 'leave';
    case 'going_to_pickup':
      return 'pickupCode';
    case 'picked_up':
    case 'in_transit':
      return 'handoverCode';
    default:
      return 'done';
  }
}

/** Who stands on the other side of a handover */
export type Party = 'store' | 'customer' | 'carDriver' | 'motoRider';

type LegLike = Pick<RiderDelivery, 'fromKind' | 'toKind' | 'legType' | 'legNumber' | 'orderId' | 'subOrderId'>;

/** The driver of another leg of the same parcel: v2 orders say moto or car per leg */
const driverOfLeg = (d: LegLike, legNumber: number, fallback: Party): Party => {
  const kind = d.subOrderId?.route?.steps?.[legNumber - 1]?.kind;
  return kind === 'car' ? 'carDriver' : kind === 'moto' ? 'motoRider' : fallback;
};

/**
 * Who gives me the parcel: the store, or at a station the driver of the previous leg
 * (the moto rider for the first car, a car driver for a change of car or the last moto).
 */
export const pickupFrom = (d: LegLike): Party =>
  d.fromKind === 'vendor' ? 'store' : driverOfLeg(d, d.legNumber - 1, d.legType === 'line_haul' ? 'motoRider' : 'carDriver');

/**
 * Who I give it to: the customer (at the door, or where they collect it), else the next
 * leg's driver at the station (a car driver, or the moto rider of the last mile).
 */
export const handoverTo = (d: LegLike): Party =>
  d.toKind === 'customer' || (d.legType === 'line_haul' && d.orderId?.deliveryType === 'station_pickup')
    ? 'customer'
    : driverOfLeg(d, d.legNumber + 1, d.legType === 'first_mile' ? 'carDriver' : 'motoRider');

/** Before pickup the rider heads to the giver; after, to the receiver */
export const headingTo = (d: Pick<RiderDelivery, 'status'>) => (riderStep(d.status) === 'handoverCode' ? 'to' : 'from');

/** Cash the customer pays me at the door (COD final leg), else 0 */
export const cashToCollect = (d: Pick<RiderDelivery, 'collectsCash' | 'subOrderId'>) =>
  d.collectsCash ? (d.subOrderId?.codAmountToCollect ?? 0) : 0;

/** Google Maps directions (works without our Maps key; opens the app if installed) */
export const directionsUrl = (p: GeoPoint) =>
  `https://www.google.com/maps/dir/?api=1&destination=${p.coordinates[1]},${p.coordinates[0]}&travelmode=driving`;

/** Moved to lib/geo (checkout uses it too); kept here for the rider screens */
export { distanceKm };

/** Pickup → drop distance of a leg */
export const legKm = (d: Pick<RiderDelivery, 'fromLocation' | 'toLocation'>) =>
  d.fromLocation && d.toLocation
    ? distanceKm({ lat: d.fromLocation.coordinates[1], lng: d.fromLocation.coordinates[0] }, d.toLocation)
    : undefined;

/**
 * Where to go, as the rider needs it (client, 2026-12-07): a departure point by its name and
 * the town of its cars ("Gare de Bambeto · Voitures pour Labé"), never just "Conakry". When the
 * admin hasn't placed the point yet, say so instead of sending the rider to the town centre.
 */
export function placeOf(d: Pick<RiderDelivery, 'fromName' | 'fromAddressText' | 'fromPoint' | 'toName' | 'toAddressText' | 'toPoint'>, side: 'from' | 'to', t: TFunction) {
  const name = side === 'from' ? d.fromName : d.toName;
  const addressText = side === 'from' ? d.fromAddressText : d.toAddressText;
  const point = side === 'from' ? d.fromPoint : d.toPoint;
  if (!point) return { title: name, lines: addressText ? [addressText] : [], unset: false };
  return {
    title: point.unset ? t('rider.point.inTown', { town: name }) : name,
    lines: [t(point.arriving ? 'rider.point.carsFrom' : 'rider.point.carsTo', { town: point.otherTown }), point.unset ? t('rider.point.unset') : addressText].filter(
      (x): x is string => Boolean(x),
    ),
    unset: Boolean(point.unset),
  };
}
