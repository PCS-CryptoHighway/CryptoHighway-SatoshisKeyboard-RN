import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as RNIap from 'react-native-iap';
import { createUILogger } from '../../utils/logger';

type ProductMap = Record<string, RNIap.Product>;

const isAndroid = Platform.OS === 'android';

type PendingPurchase = {
  productId: string;
  resolve: (purchase: RNIap.ProductPurchase) => void;
  reject: (error: Error) => void;
};

const logger = createUILogger('Billing:Android');

export const useAndroidBilling = (productIds: string[]) => {
  const [isConnected, setIsConnected] = useState(false);
  const [products, setProducts] = useState<ProductMap>({});
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [billingError, setBillingError] = useState<Error | null>(null);

  const pendingPurchaseRef = useRef<PendingPurchase | null>(null);
  const purchaseUpdateSub = useRef<ReturnType<
    typeof RNIap.purchaseUpdatedListener
  > | null>(null);
  const purchaseErrorSub = useRef<ReturnType<
    typeof RNIap.purchaseErrorListener
  > | null>(null);

  const uniqueProductIds = useMemo(() => {
    const uniq = Array.from(
      new Set(productIds.filter(Boolean).map(id => id.trim())),
    );
    return uniq;
  }, [productIds]);

  useEffect(() => {
    if (!isAndroid) return;
    let mounted = true;

    const init = async () => {
      try {
        await RNIap.initConnection();

        // Bazı sürümlerde isimlendirme farkları olabiliyor, güvenli çağır.
        try {
          const anyIap = RNIap as any;
          const flushFn =
            anyIap.flushFailedPurchasesCachedAsPendingAndroid ??
            anyIap.flushFailedPurchasesCachedAsPendinggAndroid;
          if (typeof flushFn === 'function') {
            await flushFn();
          } else {
            logger.warn(
              'flushFailedPurchases function not found, skipping flush step',
            );
          }
        } catch (inner) {
          logger.warn(
            'flushFailedPurchases threw, continuing init',
            inner as Error,
          );
        }

        if (mounted) {
          setIsConnected(true);
        }
      } catch (error) {
        if (mounted) {
          const err = error as Error;
          logger.error('initConnection failed', err);
          setBillingError(err);
        }
      }
    };

    init();

    return () => {
      mounted = false;
      RNIap.endConnection();
    };
  }, []);

  useEffect(() => {
    if (!isAndroid) return;

    purchaseUpdateSub.current = RNIap.purchaseUpdatedListener(
      (purchase: RNIap.ProductPurchase) => {
        const pending = pendingPurchaseRef.current;
        if (!pending) {
          return;
        }
        if (purchase.productId !== pending.productId) {
          return;
        }
        if (!purchase.transactionReceipt) {
          pending.reject(new Error('Missing purchase receipt'));
          pendingPurchaseRef.current = null;
          return;
        }
        pending.resolve(purchase);
        pendingPurchaseRef.current = null;
      },
    );

    purchaseErrorSub.current = RNIap.purchaseErrorListener(
      (error: RNIap.PurchaseError) => {
        const pending = pendingPurchaseRef.current;
        const wrappedError = new Error(error.message);
        if (pending) {
          pending.reject(wrappedError);
          pendingPurchaseRef.current = null;
        } else {
          logger.error('purchase listener error', wrappedError);
          setBillingError(wrappedError);
        }
      },
    );

    return () => {
      purchaseUpdateSub.current?.remove();
      purchaseErrorSub.current?.remove();
    };
  }, []);

  useEffect(() => {
    if (!isAndroid || !isConnected || uniqueProductIds.length === 0) {
      setProducts({});
      return;
    }

    let cancelled = false;
    const fetchProducts = async () => {
      setIsLoadingProducts(true);
      try {
        const getProductsFn = (RNIap as any).getProducts;
        if (typeof getProductsFn !== 'function') {
          logger.warn('getProducts not available in this environment');
          if (!cancelled) {
            setProducts({});
          }
          return;
        }

        const list = await getProductsFn(uniqueProductIds);
        if (!cancelled) {
          const next: ProductMap = {};
          list.forEach((product: RNIap.Product) => {
            next[product.productId] = product;
          });
          setProducts(next);
        }
      } catch (error) {
        if (!cancelled) {
          const err = error as Error;
          logger.error('getProducts failed', err);
          setBillingError(err);
        }
      } finally {
        if (!cancelled) {
          setIsLoadingProducts(false);
        }
      }
    };

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, [isConnected, uniqueProductIds]);

  const requestPurchase = useCallback(
    async (productId: string) => {
      if (!isAndroid) {
        throw new Error('In-app purchases are available only on Android');
      }
      if (!isConnected) {
        throw new Error('Billing service is not ready');
      }

      return new Promise<RNIap.ProductPurchase>(async (resolve, reject) => {
        pendingPurchaseRef.current = { productId, resolve, reject };
        try {
          await RNIap.requestPurchase({
            sku: productId,
            andDangerouslyFinishTransactionAutomaticallyIOS: false,
          });
        } catch (error) {
          pendingPurchaseRef.current = null;
          logger.error('requestPurchase failed', error as Error);
          reject(error as Error);
        }
      });
    },
    [isConnected],
  );

  const finishPurchase = useCallback(
    async (purchase: RNIap.ProductPurchase, isConsumable: boolean = true) => {
      try {
        await RNIap.finishTransaction({
          purchase,
          isConsumable,
        });
      } catch (error) {
        const err = error as Error;
        logger.error('finishTransaction failed', err);
        setBillingError(err);
        throw err;
      }
    },
    [],
  );

  const resetBillingError = useCallback(() => setBillingError(null), []);

  return {
    isAndroidBillingAvailable: isAndroid && isConnected,
    products,
    isLoadingProducts,
    requestPurchase,
    finishPurchase,
    billingError,
    resetBillingError,
  };
};
