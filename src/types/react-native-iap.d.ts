declare module 'react-native-iap' {
  export type Product = {
    productId: string;
    title?: string;
    localizedPrice?: string;
    description?: string;
    introductoryPrice?: string;
    currency?: string;
  };

  export type ProductPurchase = {
    productId: string;
    transactionReceipt?: string | null;
    purchaseToken?: string;
    orderId?: string;
    signatureAndroid?: string;
    dataAndroid?: string;
    purchaseStateAndroid?: number;
    isAcknowledgedAndroid?: boolean;
  };

  export type PurchaseError = {
    code: string;
    message: string;
    productId?: string;
  };

  export type PurchaseListenerSubscription = {
    remove(): void;
  };
  export function initConnection(): Promise<boolean>;
  export function endConnection(): Promise<void>;
  export function flushFailedPurchasesCachedAsPendingAndroid(): Promise<void>;
  export function getProducts(productIds: string[]): Promise<Product[]>;
  export function requestPurchase(options: {
    sku: string;
    andDangerouslyFinishTransactionAutomaticallyIOS?: boolean;
  }): Promise<void>;
  export function finishTransaction(options: {
    purchase: ProductPurchase;
    isConsumable?: boolean;
  }): Promise<void>;
  export function purchaseUpdatedListener(
    listener: (purchase: ProductPurchase) => void,
  ): PurchaseListenerSubscription;
  export function purchaseErrorListener(
    listener: (error: PurchaseError) => void,
  ): PurchaseListenerSubscription;
}
