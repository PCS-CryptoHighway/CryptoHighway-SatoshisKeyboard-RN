import { useEffect, useState, useMemo, useCallback } from 'react';
import { Platform, Alert, Linking } from 'react-native';
import { useIAP, getAvailablePurchases } from 'react-native-iap';
import { createUILogger } from '../../utils/logger';
import {
  getSubscriptionPlans,
  purchaseSubscription,
  getUserActiveSubscription,
  restoreSubscription,
} from '../../services/subscription/subscription.service';
import type {
  UserSubscription,
  PaymentProvider,
  SubscriptionPlanResponse,
} from '../../services/subscription/subscription.types';
import type { Purchase } from 'react-native-iap';

const logger = createUILogger('Hook:Subscription');

export const useSubscriptionController = () => {
  const [plans, setPlans] = useState<SubscriptionPlanResponse[]>([]);
  const [activeSubscription, setActiveSubscription] =
    useState<UserSubscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [processingSku, setProcessingSku] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);

  const {
    connected,
    subscriptions: iapSubscriptions,
    fetchProducts,
    requestPurchase,
    finishTransaction,
  } = useIAP({
    onPurchaseSuccess: async (purchase: Purchase) => {
      try {
        logger.info('Purchase successful callback:', purchase.productId);

        const receipt = purchase.purchaseToken || '';

        if (!receipt) {
          logger.warn('No receipt found in purchase object');
          Alert.alert('Error', 'Purchase receipt not found');
          return;
        }

        // Planı bul (Sadece Google Product ID üzerinden)
        const matchedPlan = plans.find(
          p => p.googleProductId === purchase.productId,
        );

        if (!matchedPlan || !matchedPlan.storeProductId) {
          logger.error('Plan not found for product', purchase.productId);
          Alert.alert('Error', 'Plan not found');
          return;
        }

        const provider: PaymentProvider = 'GOOGLE';

        // Backend'e gönder
        logger.info('Verifying with backend...', matchedPlan.storeProductId);
        await purchaseSubscription({
          storeProductId: matchedPlan.storeProductId,
          receipt,
          provider,
        });

        // Aboneliği yeniden yükle
        await refreshActiveSubscription();

        await finishTransaction({
          purchase,
          isConsumable: false,
        });

        Alert.alert('Başarılı', 'Premium aktif edildi!');
      } catch (error: any) {
        logger.error('Purchase verification failed', error);
        Alert.alert(
          'Doğrulama Hatası',
          error?.message || 'Lütfen destek ile iletişime geçin.',
        );
        throw error;
      } finally {
        setProcessingSku(null);
      }
    },
    onPurchaseError: (error: any) => {
      logger.warn('Purchase failed callback:', error);
      setProcessingSku(null);
      if (
        error.code !== 'E_USER_CANCELLED' &&
        error.code !== 'user-cancelled'
      ) {
        Alert.alert(
          'Satın Alma Hatası',
          error.message || 'Bir şeyler yanlış gitti',
        );
      }
    },
  });

  // Abonelik planlarını yükle (Backend'den)
  const loadPlans = async () => {
    try {
      setLoading(true);
      const subscriptionPlans = await getSubscriptionPlans();

      setPlans(subscriptionPlans || []);
      logger.info('Backend Plans Loaded:', JSON.stringify(subscriptionPlans));
    } catch (error) {
      logger.error('loadPlans error', error);
      setPlans([]);
    } finally {
      setLoading(false);
    }
  };

  // Aktif aboneliği yükle
  const refreshActiveSubscription = async () => {
    try {
      const subscription = await getUserActiveSubscription();
      setActiveSubscription(subscription);
      return subscription;
    } catch (error) {
      logger.error('refreshActiveSubscription error', error);
      return null;
    }
  };

  // Google Play'den abonelikleri geri yükle ve backend ile sync et
  const restoreFromPlayStore = useCallback(async () => {
    if (isRestoring) return;

    try {
      setIsRestoring(true);
      logger.info('Restoring purchases from Play Store...');

      // Google Play'den aktif satın almaları çek
      const availablePurchases = await getAvailablePurchases();
      logger.info('Available purchases:', availablePurchases.length);

      // Her aktif abonelik için backend'e sync et
      for (const purchase of availablePurchases) {
        if (!purchase.purchaseToken || !purchase.productId) {
          logger.warn('Skipping purchase without token/productId', purchase);
          continue;
        }

        try {
          logger.info('Restoring subscription:', purchase.productId);
          await restoreSubscription({
            purchaseToken: purchase.purchaseToken,
            productId: purchase.productId,
          });
        } catch (error: any) {
          // 404 veya 400 hataları normal olabilir (farklı ürün tipi vs.)
          logger.warn('Failed to restore single purchase:', error?.message);
        }
      }

      // Aktif aboneliği yeniden yükle
      const subscription = await refreshActiveSubscription();

      if (subscription) {
        logger.info('Subscription restored successfully:', subscription.id);
      }

      return subscription;
    } catch (error: any) {
      logger.error('restoreFromPlayStore error:', error);
      return null;
    } finally {
      setIsRestoring(false);
    }
  }, [isRestoring]);

  // Google Play Store abonelik yönetim sayfasını aç
  const openSubscriptionManagement = useCallback(() => {
    const url = 'https://play.google.com/store/account/subscriptions';
    Linking.openURL(url).catch(err => {
      logger.error('Failed to open Play Store:', err);
      Alert.alert('Hata', 'Play Store açılamadı');
    });
  }, []);

  // İlk yüklemede backend planlarını ve aktif aboneliği çek
  useEffect(() => {
    loadPlans();
    refreshActiveSubscription();
  }, []);

  // IAP bağlantısı hazır olduğunda otomatik olarak restore et
  useEffect(() => {
    if (connected && !activeSubscription) {
      // Backend'de aktif abonelik yoksa, Play Store'dan restore etmeyi dene
      restoreFromPlayStore();
    }
  }, [connected, activeSubscription, restoreFromPlayStore]);

  // IAP bağlantısı hazır olduğunda ve planlar yüklendiğinde ürünleri çek
  useEffect(() => {
    const productIds: string[] = [];
    plans.forEach(plan => {
      if (plan.googleProductId) {
        productIds.push(plan.googleProductId);
      }
    });

    if (connected && productIds.length > 0) {
      const uniqueIds = [...new Set(productIds)];
      logger.info('Fetching IAP products with SKUs:', uniqueIds);
      fetchProducts({
        skus: uniqueIds,
        type: 'subs',
      })
        .then(() => {
          logger.info('fetchProducts completed successfully');
        })
        .catch(err => {
          logger.error('fetchProducts failed:', err);
        });
    } else if (!connected && plans.length > 0) {
      logger.warn('Waiting for IAP connection...', {
        connected,
        planCount: plans.length,
      });
    }
  }, [connected, plans, fetchProducts]);

  // IAP subscription'ları plan'larla eşleştir
  const productMap = useMemo(() => {
    const map: Record<string, any> = {};
    if (iapSubscriptions && Array.isArray(iapSubscriptions)) {
      iapSubscriptions.forEach((p: any) => {
        // Android'de productId kullanılıyor olabilir, güvenli olması için her ikisini de kontrol et
        const key = p.productId || p.id;
        logger.info('Mapping IAP Subscription:', {
          key,
          price: p.displayPrice,
        });
        map[key] = p;
      });
    }
    return map;
  }, [iapSubscriptions]);

  useEffect(() => {
    logger.info(
      'IAP Subscriptions Updated:',
      iapSubscriptions ? iapSubscriptions.length : 0,
    );
    if (iapSubscriptions && iapSubscriptions.length > 0) {
      logger.info(
        'First IAP Subscription:',
        JSON.stringify(iapSubscriptions[0]),
      );
    }
  }, [iapSubscriptions]);

  // Plan'ı IAP product ile birleştir
  const enrichedPlans = useMemo(() => {
    return plans.map(plan => {
      const productId = plan.googleProductId;
      const iapProduct = productId ? productMap[productId] : null;

      return {
        ...plan,
        iapProduct,
        price: iapProduct?.displayPrice || 'N/A',
        currency: iapProduct?.currency || '',
      };
    });
  }, [plans, productMap]);

  const handlePurchase = async (storeProductId: string) => {
    try {
      // storeProductId backend'deki StoreProduct ID'sidir.
      const plan = plans.find(p => p.storeProductId === storeProductId);

      if (!plan) {
        Alert.alert('Hata', 'Plan bulunamadı');
        return;
      }

      const productId = plan.googleProductId;

      if (!productId) {
        Alert.alert('Hata', 'Ürün ID yapılandırılmamış');
        return;
      }

      // IAP subscription bilgisini al
      const iapSubscription = productMap[productId];
      if (!iapSubscription) {
        Alert.alert('Hata', 'Abonelik ürünü mağazadan yüklenemedi');
        return;
      }

      setProcessingSku(productId);
      logger.info('Requesting subscription purchase...', productId);

      // Android subscription için offerToken gerekli
      const offerToken =
        iapSubscription.subscriptionOfferDetailsAndroid?.[0]?.offerToken;

      if (Platform.OS === 'android' && !offerToken) {
        logger.error('No offerToken found for subscription');
        Alert.alert('Hata', 'Abonelik teklifi mevcut değil');
        setProcessingSku(null);
        return;
      }

      await requestPurchase({
        type: 'subs',
        request: {
          android: {
            skus: [productId],
            subscriptionOffers: [
              {
                sku: productId,
                offerToken: offerToken!,
              },
            ],
          },
        },
      } as any);
    } catch (err: any) {
      setProcessingSku(null);
      logger.error('Request init failed', err);
      Alert.alert('Hata', err.message || 'Satın alma başlatılamadı');
    }
  };

  return {
    plans: enrichedPlans,
    activeSubscription,
    loading,
    isProcessing: !!processingSku,
    isRestoring,
    isReady: connected,
    purchase: handlePurchase,
    refresh: refreshActiveSubscription,
    restore: restoreFromPlayStore,
    openSubscriptionManagement,
  };
};
