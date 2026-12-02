/**
 * The Figma illustrations (assets/images/illustrations), in one place. Screens refer to them by
 * name, so an image can be swapped here without touching the screens.
 */
export const Illustrations = {
  /** Store / rider application approved */
  accountApproved: require('../../assets/images/illustrations/account_approved.png'),
  /** Store / rider application waiting for the team's review */
  accountPending: require('../../assets/images/illustrations/account_pending.png'),
  /** Order: the stores are preparing it */
  preparing: require('../../assets/images/illustrations/preparing.png'),
  /** Order: on its way with the rider */
  onTheWay: require('../../assets/images/illustrations/on_the_way.png'),
  /** Order: delivered */
  delivered: require('../../assets/images/illustrations/delivered.png'),
  /** No order yet */
  noOrders: require('../../assets/images/illustrations/no_order_yet.png'),
  /** No favourite yet */
  noFavorites: require('../../assets/images/illustrations/no_favourite_yet.png'),
  /** Nothing in the inbox: notifications, messages */
  envelope: require('../../assets/images/illustrations/envelope.png'),
  /** Withdrawal request sent, waiting for the transfer */
  withdrawalPending: require('../../assets/images/illustrations/withdrawal_pending.png'),
} as const;

export type IllustrationName = keyof typeof Illustrations;
