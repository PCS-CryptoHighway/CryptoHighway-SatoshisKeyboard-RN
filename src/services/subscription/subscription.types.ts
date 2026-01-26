export type PaymentProvider = 'APPLE' | 'GOOGLE';

export type SubscriptionDuration = 'MONTHLY' | 'YEARLY' | 'LIFETIME';

export type SubscriptionStatus = 'ACTIVE' | 'EXPIRED' | 'CANCELED' | 'PAST_DUE';

export interface SubscriptionPlan {
  id: string;
  name: string;
  duration: SubscriptionDuration;
  tierLevel: number;
  roleToAssignId: string;
  storeProductId: string | null;
}

export interface StoreProduct {
  id: string;
  name: string;
  description: string | null;
  appleProductId: string | null;
  googleProductId: string | null;
  subscriptionPlans: SubscriptionPlan[];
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

