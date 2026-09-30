import { apiClient } from '../../apiClient';
import {
  AdminRole,
  AdminSubscriptionPlan,
  AdminUserSubscription,
  CreateSubscriptionPlanRequest,
  CreateUserSubscriptionRequest,
  UpdateUserSubscriptionRequest,
} from './subscriptionManagement.types';

const DEFAULT_LIMIT = 100;

const extractErrorMessage = (fallback: string, error?: { message?: string }) => {
  if (error?.message && error.message.trim()) {
    return error.message;
  }

  return fallback;
};

// ── Subscription Plans ──

export const getSubscriptionPlans = async () => {
  const response = await apiClient.get<AdminSubscriptionPlan[]>('/subscriptions/plans', {
    params: { limit: DEFAULT_LIMIT },
  });

  if (response.error) {
    throw new Error(extractErrorMessage('Subscription plans could not be loaded.', response.error));
  }

  return response.data ?? [];
};

export const createSubscriptionPlan = async (payload: CreateSubscriptionPlanRequest) => {
  const response = await apiClient.post<AdminSubscriptionPlan>('/subscriptions/plans', payload);

  if (response.error || !response.data) {
    throw new Error(
      extractErrorMessage('Subscription plan could not be created.', response.error),
    );
  }

  return response.data;
};

// ── User Subscriptions ──

export const getAdminUserSubscriptions = async (search?: string) => {
  const params: Record<string, string | number> = { limit: DEFAULT_LIMIT };
  if (search) {
    params.search = search;
  }

  const response = await apiClient.get<AdminUserSubscription[]>('/subscriptions/users', {
    params,
  });

  if (response.error) {
    throw new Error(
      extractErrorMessage('User subscriptions could not be loaded.', response.error),
    );
  }

  return response.data ?? [];
};

export const createUserSubscription = async (payload: CreateUserSubscriptionRequest) => {
  const response = await apiClient.post<AdminUserSubscription>('/subscriptions/users', payload);

  if (response.error || !response.data) {
    throw new Error(
      extractErrorMessage('User subscription could not be created.', response.error),
    );
  }

  return response.data;
};

export const updateUserSubscription = async (
  id: string,
  payload: UpdateUserSubscriptionRequest,
) => {
  const response = await apiClient.put<AdminUserSubscription>(
    `/subscriptions/users/${id}`,
    payload,
  );

  if (response.error || !response.data) {
    throw new Error(
      extractErrorMessage('User subscription could not be updated.', response.error),
    );
  }

  return response.data;
};

export const cancelUserSubscription = async (id: string) => {
  const response = await apiClient.post<AdminUserSubscription>(
    `/subscriptions/users/${id}/cancel`,
    {},
  );

  if (response.error || !response.data) {
    throw new Error(
      extractErrorMessage('User subscription could not be cancelled.', response.error),
    );
  }

  return response.data;
};

// ── Supporting Resources ──

/**
 * `/roles` bugün sunucuda BAĞLI DEĞİL: `Server/src/features/role/role.route.ts`
 * var ama `app.ts` onu hiçbir yola bağlamıyor → kimlikli istek 404 alır.
 * İstek yine de atılır: sunucu bağladığı gün ekran kendiliğinden çalışır
 * (sözleşme nöbetindeki `bilinen-kirik` kaydı o gün bayatlayıp testi kırar).
 * 404 "yüklenemedi" değil "bağlı değil" diye söylenir.
 */
export const ROLES_NOT_CONNECTED =
  'Roles are not connected: this server has no /roles route yet.';

export const getRoles = async () => {
  const response = await apiClient.get<AdminRole[]>('/roles', {
    params: { limit: DEFAULT_LIMIT },
  });

  if (response.error) {
    if (response.error.status === 404) {
      throw new Error(ROLES_NOT_CONNECTED);
    }
    throw new Error(extractErrorMessage('Roles could not be loaded.', response.error));
  }

  return response.data ?? [];
};

export const searchUsers = async (search: string) => {
  const response = await apiClient.get<Array<{ id: string; username: string; email: string }>>(
    '/users',
    { params: { search, limit: 20 } },
  );

  if (response.error) {
    throw new Error(extractErrorMessage('Users could not be searched.', response.error));
  }

  return response.data ?? [];
};
