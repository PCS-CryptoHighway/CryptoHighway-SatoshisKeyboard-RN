export type PaymentProvider = 'APPLE' | 'GOOGLE';

export type SubscriptionDuration = 'MONTHLY' | 'YEARLY' | 'LIFETIME';

export type SubscriptionStatus = 'ACTIVE' | 'EXPIRED' | 'CANCELED' | 'PAST_DUE';

export interface SubscriptionPlanResponse {
  id: string;
  name: string;
  duration: SubscriptionDuration;
  tierLevel: number;
  googleProductId: string | null;
  storeProductId: string | null;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  duration: SubscriptionDuration;
  tierLevel: number;
}

export interface StoreProduct {
  id: string;
  name: string;
  description: string | null;
  appleProductId: string | null;
  googleProductId: string | null;
}

export interface UserSubscription {
  id: string;
  userId: string;
  subscriptionPlanId: string;
  storeProductId: string | null;
  originalTransactionId: string | null;
  latestTransactionId: string | null;
  platform: PaymentProvider;
  status: SubscriptionStatus;
  startsAt: string;
  expiresAt: string | null;
  cancelledAt: string | null;
  isAutoRenewing: boolean;
  createdAt: string;
  updatedAt: string;
  subscriptionPlan: SubscriptionPlan;
}

export interface PurchaseSubscriptionPayload {
  storeProductId: string;
  receipt: string;
  provider: PaymentProvider;
}

export interface RestoreSubscriptionPayload {
  purchaseToken: string;
  productId: string;
}
