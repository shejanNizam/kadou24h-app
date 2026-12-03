/**
 * Towns of the delivery network (server: town.route.ts, client 2026-12-03): the regions and
 * prefectures of Guinea, then sub-prefectures. An address or a store picks its town here;
 * delivery to another town is decided from the two towns.
 */
import { api, unwrap } from '@/lib/api/api';
import type { LatLng } from '@/lib/location';

export type TownKind = 'region_capital' | 'prefecture' | 'sub_prefecture';

export interface Town {
  _id: string;
  name: string;
  region: string;
  kind: TownKind;
  parentTownId?: string;
  center: LatLng;
  /** Motos deliver to the door here; elsewhere the customer collects the parcel */
  homeDelivery: boolean;
  isActive: boolean;
}

/** A pin further than this from every town centre gets no suggestion */
const SUGGEST_MAX_KM = 80;

export const townApi = api.injectEndpoints({
  endpoints: (build) => ({
    getTowns: build.query<Town[], void>({
      query: () => '/towns',
      transformResponse: unwrap<Town[]>,
      providesTags: ['Town'],
      // The list changes rarely (the team adds a town now and then)
      keepUnusedDataFor: 3600,
    }),
    getNearestTown: build.query<(Town & { distanceKm: number }) | null, LatLng>({
      query: ({ lat, lng }) => ({ url: '/towns/nearest', params: { lat, lng } }),
      transformResponse: unwrap<(Town & { distanceKm: number }) | null>,
    }),
  }),
});

export const { useGetTownsQuery, useLazyGetNearestTownQuery } = townApi;

/** The town a pin is in, if one is close enough to suggest; null on any error (the user picks). */
export function useSuggestTown() {
  const [fetchNearest] = useLazyGetNearestTownQuery();
  return async (pin: LatLng): Promise<Town | null> => {
    try {
      const town = await fetchNearest(pin, true).unwrap();
      return town && town.distanceKm <= SUGGEST_MAX_KM ? town : null;
    } catch {
      return null;
    }
  };
}

/** "N'Zérékoré" and "nzerekore" match, like the server's search */
export const townSearchKey = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
