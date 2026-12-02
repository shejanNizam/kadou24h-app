/**
 * Cart (server: cart.route.ts — login required). The server groups the cart
 * by store; each store becomes one sub-order at checkout.
 */
import type { Product } from '@/features/catalog/types';
import { api, unwrap } from '@/lib/api/api';

export interface CartItem {
  _id: string;
  productId: string;
  name: string;
  slug: string;
  image?: string;
  price: number;
  /** discountPrice when there is one */
  effectivePrice: number;
  stockQty: number;
  isAvailable: boolean;
  prepTimeMinutes?: number;
  vendorId: string;
  qty: number;
  lineTotal: number;
}

export interface CartStoreGroup {
  vendorId: string;
  storeName: string;
  logo?: string;
  isOpen: boolean;
  city?: string;
  items: CartItem[];
  subtotal: number;
  itemCount: number;
}

export interface Cart {
  _id?: string;
  totalItems: number;
  subtotal: number;
  groupedByVendor: CartStoreGroup[];
  /** Out of stock / removed / store closed — kept so the user sees why */
  unavailableItems: CartItem[];
  /**
   * My latest order placed from this cart, still waiting for its online payment. The items stay
   * in the cart until it is paid; ordering again replaces it (client, 2026-12-02).
   */
  waitingOrder?: WaitingOrder | null;
}

export interface WaitingOrder {
  _id: string;
  orderNumber: string;
  /** Online part to pay now (cash on delivery: the fees) */
  amountToPay: number;
  paymentDueAt?: string;
}

export const cartApi = api.injectEndpoints({
  endpoints: (build) => ({
    getCart: build.query<Cart, void>({
      query: () => '/cart',
      transformResponse: unwrap<Cart>,
      providesTags: ['Cart'],
    }),
    addToCart: build.mutation<Cart, { productId: string; qty: number }>({
      query: (body) => ({ url: '/cart/items', method: 'POST', body }),
      transformResponse: unwrap<Cart>,
      // The response is the new cart: write it to the cache, no refetch
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled;
        dispatch(cartApi.util.upsertQueryData('getCart', undefined, data));
      },
    }),
    /** qty 0 removes the line */
    updateCartQty: build.mutation<Cart, { productId: string; qty: number }>({
      query: ({ productId, qty }) => ({ url: `/cart/items/${productId}`, method: 'PATCH', body: { qty } }),
      transformResponse: unwrap<Cart>,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled;
        dispatch(cartApi.util.upsertQueryData('getCart', undefined, data));
      },
    }),
    /**
     * "Customers also bought". The argument is only the cache key (the cart's product ids),
     * so the list reloads when products are added or removed, not on quantity changes.
     */
    getCartSuggestions: build.query<Product[], string>({
      query: () => ({ url: '/cart/suggestions', params: { limit: 10 } }),
      transformResponse: unwrap<Product[]>,
    }),
    clearCart: build.mutation<Cart, void>({
      query: () => ({ url: '/cart', method: 'DELETE' }),
      transformResponse: unwrap<Cart>,
      invalidatesTags: ['Cart'],
    }),
  }),
});

export const { useGetCartQuery, useAddToCartMutation, useUpdateCartQtyMutation, useClearCartMutation, useGetCartSuggestionsQuery } = cartApi;
