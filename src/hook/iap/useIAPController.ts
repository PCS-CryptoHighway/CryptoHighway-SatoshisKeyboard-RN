import { useEffect, useState, useMemo } from 'react';
import { Alert, Platform } from 'react-native';
// useIAP'yi kendi dosyasından/kütüphaneden çekiyoruz
import { useIAP } from 'react-native-iap';
import { createUILogger } from '../../utils/logger';

// Tipleri import ediyoruz (Senin types.ts dosyasından gelenler)
import type { Product, Purchase, RequestPurchaseProps } from 'react-native-iap';

const iapLogger = createUILogger('Service:IAP');

type PurchaseMutationFn = (variables: {
  provider: 'GOOGLE';
  type: 'ITEM' | 'TOPUP';
  caravanItemId?: string;
  topupId?: string;
  receipt: string;
}) => Promise<void>;

interface UseIAPControllerProps {
  productIds: string[];
  backendItems: any[];
  onBackendPurchase: PurchaseMutationFn;
}

export const useIAPController = ({
  productIds,
  backendItems,
  onBackendPurchase,
}: UseIAPControllerProps) => {
  const [processingSku, setProcessingSku] = useState<string | null>(null);

  const handlePurchaseSuccess = async (purchase: Purchase) => {
    iapLogger.info('Purchase successful callback:', purchase.productId);

    const receipt = purchase.purchaseToken;
    if (!receipt) {
      iapLogger.warn('No receipt found in purchase object');
      return;
    }

    const matchedItem = backendItems.find(
      i => i.googleProductId === purchase.productId,
    );

    if (!matchedItem) {
      iapLogger.error('Item not found in backend', purchase.productId);
      return;
    }

    const type = matchedItem.currency ? 'TOPUP' : 'ITEM';

    try {
      iapLogger.info('Verifying with backend...', matchedItem.id);

      await onBackendPurchase({
        provider: 'GOOGLE',
        type,
        caravanItemId: type === 'ITEM' ? matchedItem.id : undefined,
        topupId: type === 'TOPUP' ? matchedItem.id : undefined,
        receipt,
      });
    } catch (error) {
      iapLogger.error('Verification failed', error);
      Alert.alert('Verification Failed', 'Please contact support.');
      throw error;
    } finally {
      setProcessingSku(null);
    }
  };

  const handlePurchaseError = (error: any) => {
    iapLogger.warn('Purchase failed callback:', error);
    setProcessingSku(null);
    if (error.code !== 'E_USER_CANCELLED' && error.code !== 'user-cancelled') {
      Alert.alert('Purchase Error', error.message || 'Something went wrong');
    }
  };

  const {
    connected,
    products,
    fetchProducts,
    requestPurchase,
    finishTransaction,
  } = useIAP({
    onPurchaseSuccess: async purchase => {
      try {
        await handlePurchaseSuccess(purchase);

        const matchedItem = backendItems.find(
          i => i.googleProductId === purchase.productId,
        );
        const isConsumable = !!matchedItem?.currency;

        await finishTransaction({
          purchase,
          isConsumable,
        });

        Alert.alert('Success', 'Purchase Successful!');
      } catch (e) {}
    },
    onPurchaseError: handlePurchaseError,
  });

  useEffect(() => {
    if (connected && productIds.length > 0) {
      const uniqueIds = [...new Set(productIds)];
      iapLogger.info('Fetching products...', uniqueIds);

      fetchProducts({
        skus: uniqueIds,
        type: 'in-app',
      });
    }
  }, [connected, productIds, fetchProducts]);

  const productMap = useMemo(() => {
    const map: Record<string, Product> = {};
    if (products && Array.isArray(products)) {
      products.forEach(p => {
        const pId = p.id;
        map[pId] = p;
      });
    }
    return map;
  }, [products]);

  const handleRequestPurchase = async (sku: string) => {
    try {
      setProcessingSku(sku);
      iapLogger.info('Requesting purchase...', sku);

      const purchaseParams: RequestPurchaseProps = Platform.select({
        android: {
          type: 'in-app',
          request: {
            android: {
              skus: [sku],
            },
          },
        },
        ios: {
          type: 'in-app',
          request: {
            ios: {
              sku: sku,
            },
          },
        },
        default: {
          type: 'in-app',
          request: { android: { skus: [sku] } },
        },
      });

      await requestPurchase(purchaseParams);
    } catch (err: any) {
      setProcessingSku(null);
      iapLogger.error('Request init failed', err);
    }
  };

  return {
    isReady: connected,
    storeProducts: productMap,
    requestPurchase: handleRequestPurchase,
    isProcessing: !!processingSku,
  };
};
