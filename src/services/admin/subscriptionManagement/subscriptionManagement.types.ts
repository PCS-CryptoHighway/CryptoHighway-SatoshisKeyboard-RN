export type SubscriptionDuration = 'MONTHLY' | 'LIFETIME';
export type SubscriptionStatus = 'ACTIVE' | 'PAST_DUE' | 'CANCELED' | 'EXPIRED' | 'GRACE_PERIOD';
export type PaymentProvider = 'APPLE' | 'GOOGLE';

export type AdminSubscriptionPlan = {
  id: string;
  name: string;
  duration: SubscriptionDuration;
  tierLevel: number;
  roleToAssignId: string;
  storeProductId: string | null;
  googleProductId: string | null;
  appleProductId: string | null;
};

export type AdminUserSubscription = {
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
  subscriptionPlan?: AdminSubscriptionPlan;
  user?: {
    id: string;
    username: string;
    email: string;
  };
};

export type CreateSubscriptionPlanRequest = {
  name: string;
  storeProductId: string;
  duration: SubscriptionDuration;
  roleToAssignId: string;
  tierLevel: number;
};

export type CreateUserSubscriptionRequest = {
  userId: string;
  subscriptionPlanId: string;
  storeProductId?: string;
  originalTransactionId?: string;
  latestTransactionId?: string;
  platform?: PaymentProvider;
  startsAt?: string;
  expiresAt?: string;
  isAutoRenewing?: boolean;
};

export type UpdateUserSubscriptionRequest = {
  status?: SubscriptionStatus;
  expiresAt?: string;
  isAutoRenewing?: boolean;
  cancelledAt?: string;
};

export type AdminRole = {
  id: string;
  name: string;
  status: string;
};
