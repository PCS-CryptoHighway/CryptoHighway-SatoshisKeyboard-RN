import { apiClient } from '../apiClient';
import { toAppError } from '../../utils/error';
import { createUILogger } from '../../utils/logger';
import type {
  StoreProduct,
  UserSubscription,
  PurchaseSubscriptionPayload,
} from './subscription.types';

const logger = createUILogger('Service:Subscription');

/**
 * Abonelik planlarını getirir (store product'lardan subscription plan'ları olanları)
 */
export const getSubscriptionPlans = async () => {
  try {
    const { data, error } = await apiClient.get<StoreProduct[]>('/store/products');
    if (error) {
      throw error;
    }

    // Sadece subscription plan'ı olan store product'ları filtrele
    const plansWithSubscriptions = (data || []).filter(
      product => product.subscriptionPlans && product.subscriptionPlans.length > 0,
    );

    logger.info('getSubscriptionPlans success', {
      count: plansWithSubscriptions.length,
    });

    return plansWithSubscriptions;
  } catch (error) {
    logger.error('getSubscriptionPlans error', error);
    throw toAppError(error);
  }
};

/**
 * Kullanıcının aktif aboneliğini getirir
 */
export const getUserActiveSubscription = async () => {
  try {
    const { data, error } = await apiClient.get<UserSubscription | null>(
      '/subscriptions/active',
    );
    if (error) {
      throw error;
    }

    logger.info('getUserActiveSubscription success', {
      hasSubscription: !!data,
    });

    return data;
  } catch (error) {
    logger.error('getUserActiveSubscription error', error);
    throw toAppError(error);
  }
};

/**
 * Kullanıcının tüm aboneliklerini getirir
 */
export const getUserSubscriptions = async () => {
  try {
    const { data, error } = await apiClient.get<UserSubscription[]>('/subscriptions');
    if (error) {
      throw error;
    }

    logger.info('getUserSubscriptions success', {
      count: data?.length ?? 0,
    });

    return data || [];
  } catch (error) {
    logger.error('getUserSubscriptions error', error);
    throw toAppError(error);
  }
};

/**
 * Abonelik satın alır
 */
export const purchaseSubscription = async (payload: PurchaseSubscriptionPayload) => {
  try {
    const { data, error } = await apiClient.post<UserSubscription>(
      '/subscriptions/purchase',
      payload,
    );
    if (error) {
      throw error;
    }

    logger.info('purchaseSubscription success', {
      subscriptionId: data?.id,
      storeProductId: payload.storeProductId,
    });

    return data;
  } catch (error) {
    logger.error('purchaseSubscription error', error);
    throw toAppError(error);
  }
};

