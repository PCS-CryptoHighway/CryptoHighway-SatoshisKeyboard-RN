import { useEffect, useState, useMemo } from 'react';
import { Platform, Alert } from 'react-native';
import { useIAP } from 'react-native-iap';
import { createUILogger } from '../../utils/logger';
import {
  getSubscriptionPlans,
  purchaseSubscription,
  getUserActiveSubscription,
} from '../../services/subscription/subscription.service';
import type {
  StoreProduct,
  UserSubscription,
  PaymentProvider,
} from '../../services/subscription/subscription.types';
import type { Purchase } from 'react-native-iap';

const logger = createUILogger('Hook:Subscription');

const FALLBACK_PLANS: StoreProduct[] = [
  {
    id: 'mock-premium',
    name: 'CryptoHighway Premium',
    description: 'Signals + Trading Terminal erişimini açar. (Demo)',
    appleProductId: null,
    googleProductId: null,
    subscriptionPlans: [
      {
        id: 'mock-premium-plan',
        name: 'Premium',
        duration: 'MONTHLY',
        tierLevel: 1,
        roleToAssignId: 'mock-role',
        storeProductId: 'mock-premium',
      },
    ],
  },
];

export const useSubscriptionController = () => {
  const [plans, setPlans] = useState<StoreProduct[]>([]);
  const [activeSubscription, setActiveSubscription] = useState<UserSubscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [processingSku, setProcessingSku] = useState<string | null>(null);

  const {
    connected,
    products: iapProducts,
    fetchProducts,
    requestPurchase,
    finishTransaction,
  } = useIAP({
    onPurchaseSuccess: async (purchase: Purchase) => {
      try {
        logger.info('Purchase successful callback:', purchase.productId);

        const receipt =
          Platform.OS === 'ios'
            ? purchase.transactionReceipt || purchase.originalTransactionIdentifierIOS || ''
            : purchase.purchaseToken || '';

        if (!receipt) {
          logger.warn('No receipt found in purchase object');
          Alert.alert('Error', 'Purchase receipt not found');
          return;
        }

        // Store product'ı bul
        const matchedProduct = plans.find(
          p =>
            (Platform.OS === 'ios' && p.appleProductId === purchase.productId) ||
            (Platform.OS === 'android' && p.googleProductId === purchase.productId),
        );

        if (!matchedProduct) {
          logger.error('Product not found in plans', purchase.productId);
          Alert.alert('Error', 'Product not found');
          return;
        }

        const provider: PaymentProvider = Platform.OS === 'ios' ? 'APPLE' : 'GOOGLE';

        // Backend'e gönder
        logger.info('Verifying with backend...', matchedProduct.id);
        await purchaseSubscription({
          storeProductId: matchedProduct.id,
          receipt,
          provider,
        });

        // Aboneliği yeniden yükle
        await refreshActiveSubscription();

        await finishTransaction({
          purchase,
          isConsumable: false,
        });

        Alert.alert('Success', 'Premium aktif edildi!');
      } catch (error: any) {
        logger.error('Purchase verification failed', error);
        Alert.alert(
          'Verification Failed',
          error?.message || 'Please contact support.',
        );
        throw error;
      } finally {
        setProcessingSku(null);
      }
    },
    onPurchaseError: (error: any) => {
      logger.warn('Purchase failed callback:', error);
      setProcessingSku(null);
      if (error.code !== 'E_USER_CANCELLED' && error.code !== 'user-cancelled') {
        Alert.alert('Purchase Error', error.message || 'Something went wrong');
      }
    },
  });

  // Abonelik planlarını yükle
  const loadPlans = async () => {
    try {
      setLoading(true);
      const subscriptionPlans = await getSubscriptionPlans();
      const plansToUse =
        subscriptionPlans && subscriptionPlans.length > 0
          ? subscriptionPlans
          : FALLBACK_PLANS;
      setPlans(plansToUse);

      // IAP product ID'lerini topla
      const productIds: string[] = [];
      plansToUse.forEach(plan => {
        if (Platform.OS === 'ios' && plan.appleProductId) {
          productIds.push(plan.appleProductId);
        } else if (Platform.OS === 'android' && plan.googleProductId) {
          productIds.push(plan.googleProductId);
        }
      });

      // IAP product'ları yükle
      if (connected && productIds.length > 0) {
        const uniqueIds = [...new Set(productIds)];
        logger.info('Fetching IAP products...', uniqueIds);
        await fetchProducts({
          skus: uniqueIds,
          type: Platform.OS === 'ios' ? 'subs' : 'subs', // Subscription için 'subs' kullan
        });
      }
    } catch (error) {
      logger.error('loadPlans error', error);
      // Backend'den plan gelmezse UI'yi görebilmek için fallback göster
      setPlans(FALLBACK_PLANS);
    } finally {
      setLoading(false);
    }
  };

  // Aktif aboneliği yükle
  const refreshActiveSubscription = async () => {
    try {
      const subscription = await getUserActiveSubscription();
      setActiveSubscription(subscription);
    } catch (error) {
      logger.error('refreshActiveSubscription error', error);
    }
  };

  useEffect(() => {
    loadPlans();
    refreshActiveSubscription();
  }, [connected]);

  // IAP product'ları plan'larla eşleştir
  const productMap = useMemo(() => {
    const map: Record<string, any> = {};
    if (iapProducts && Array.isArray(iapProducts)) {
      iapProducts.forEach(p => {
        map[p.productId] = p;
      });
    }
    return map;
  }, [iapProducts]);

  // Plan'ı IAP product ile birleştir
  const enrichedPlans = useMemo(() => {
    return plans.map(plan => {
      const productId =
        Platform.OS === 'ios' ? plan.appleProductId : plan.googleProductId;
      const iapProduct = productId ? productMap[productId] : null;

      return {
        ...plan,
        iapProduct,
        price: iapProduct?.localizedPrice || 'N/A',
        currency: iapProduct?.currencyCode || '',
      };
    });
  }, [plans, productMap]);

  const handlePurchase = async (storeProductId: string) => {
    try {
      const plan = plans.find(p => p.id === storeProductId);
      if (!plan) {
        Alert.alert('Error', 'Plan not found');
        return;
      }

      const productId =
        Platform.OS === 'ios' ? plan.appleProductId : plan.googleProductId;

      if (!productId) {
        Alert.alert('Error', 'Product ID not found');
        return;
      }

      setProcessingSku(productId);
      logger.info('Requesting purchase...', productId);

      const purchaseParams = Platform.select({
        android: {
          type: 'subs',
          request: {
            android: {
              skus: [productId],
            },
          },
        },
        ios: {
          type: 'subs',
          request: {
            ios: {
              sku: productId,
            },
          },
        },
        default: {
          type: 'subs',
          request: { android: { skus: [productId] } },
        },
      });

      await requestPurchase(purchaseParams);
    } catch (err: any) {
      setProcessingSku(null);
      logger.error('Request init failed', err);
      Alert.alert('Error', err.message || 'Failed to initiate purchase');
    }
  };

  return {
    plans: enrichedPlans,
    activeSubscription,
    loading,
    isProcessing: !!processingSku,
    isReady: connected,
    purchase: handlePurchase,
    refresh: refreshActiveSubscription,
  };
};

