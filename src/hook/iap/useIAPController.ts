import { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { Alert } from 'react-native';
import { useIAP } from 'react-native-iap';
import type {
  Product,
  Purchase,
  PurchaseError,
  RequestPurchaseProps,
} from 'react-native-iap';
import { getAuth } from '@react-native-firebase/auth';
import { useTranslation } from 'react-i18next';
import { createUILogger } from '../../utils/logger';
import { hesapJetonu } from './hesapJetonu';
import {
  teslimKarari,
  hatadanCevap,
  tuketilebilirMi,
  finishBitmisSayilir,
} from './teslimKarari';
import type { TeslimKarari } from './teslimKarari';
import { rotaHatirla, rotaBul } from './grantRoutes';

const iapLogger = createUILogger('Service:IAP');

/**
 * Sunucu `POST /purchases` gövdesi — `Server/src/features/purchase/purchase.schema.ts`
 * `REQUEST_SHAPES` ile birebir (ITEM · TOPUP · PACK; öteki iki kimlik alanı
 * BULUNMAZ). PACK bu istemcide 2026-09-28'e kadar YOKTU (Android notu §4).
 */
export type PurchaseBody =
  | { provider: 'GOOGLE'; type: 'ITEM'; caravanItemId: string; receipt: string }
  | { provider: 'GOOGLE'; type: 'TOPUP'; topupId: string; receipt: string }
  | { provider: 'GOOGLE'; type: 'PACK'; packProductId: string; receipt: string };

export type PurchaseType = PurchaseBody['type'];

/** Sunucunun cevabı: `{ ...purchase, delivered }` (purchase.service.ts tek gerçek teslim dalı). */
export type PurchaseMutationFn = (body: PurchaseBody) => Promise<{ delivered: boolean }>;

type BackendItem = { id: string; googleProductId?: string | null; currency?: string | null };

/** Oyuncuya söylenen akıbet — `useCaravanController` tost/dialog için dinler. */
export type IAPOutcome =
  | { kind: TeslimKarari['akibet']; productId: string }
  | { kind: 'pending'; productId: string };

interface UseIAPControllerProps {
  productIds: string[];
  backendItems: BackendItem[];
  /** Resmi mağaza paketleri (Genesis Founder vb.) — Google ürün kimlikleri. */
  packProductIds?: string[];
  onBackendPurchase: PurchaseMutationFn;
  onOutcome?: (outcome: IAPOutcome) => void;
}

/**
 * Android para yolu (A-4, 2026-09-28). iOS ikizi `IAPManager.swift`.
 *
 * Kurallar:
 *  - Play işlemi YALNIZ sunucu hüküm verdikten sonra bitirilir (`teslimKarari`).
 *  - Tek seferlik ürün Play'de CONSUME edilir (TOPUP `isConsumable:false` ile
 *    ikinci alım "zaten sahipsin" diyordu — Android notu K5).
 *  - `purchaseState !== 'purchased'` (pending) sunucuya GİTMEZ; Play tamamlayınca
 *    listener yeniden çağırır.
 *  - Satın alma anında `obfuscatedAccountIdAndroid = hesapJetonu(uid)`; misafir
 *    (anonim) hesap para yoluna GİREMEZ (iOS S7/B1 ikizi).
 *  - Bağlantı kurulunca Play'de bitmemiş ne varsa (`availablePurchases`) aynı
 *    yoldan yeniden teslim edilir — reinstall / çökme / geçici 503 sonrası.
 */
export const useIAPController = ({
  productIds,
  backendItems,
  packProductIds = [],
  onBackendPurchase,
  onOutcome,
}: UseIAPControllerProps) => {
  const { t } = useTranslation();
  const [processingSku, setProcessingSku] = useState<string | null>(null);
  /** Aynı purchaseToken iki kez sunucuya gitmesin (listener + availablePurchases). */
  const isleniyor = useRef<Set<string>>(new Set());
  const bitti = useRef<Set<string>>(new Set());
  const refs = useRef({ backendItems, packProductIds, onBackendPurchase, onOutcome });
  refs.current = { backendItems, packProductIds, onBackendPurchase, onOutcome };

  const govdeyiKur = useCallback(
    async (productId: string, receipt: string): Promise<PurchaseBody | null> => {
      const { backendItems: items, packProductIds: packs } = refs.current;
      const matched = items.find(i => i.googleProductId === productId);
      if (matched) {
        return matched.currency
          ? { provider: 'GOOGLE', type: 'TOPUP', topupId: matched.id, receipt }
          : { provider: 'GOOGLE', type: 'ITEM', caravanItemId: matched.id, receipt };
      }
      if (packs.includes(productId)) {
        return { provider: 'GOOGLE', type: 'PACK', packProductId: productId, receipt };
      }
      // Katalog henüz yüklenmemiş / ürün listeden düşmüş: satın alma anında
      // yazılan rota (iOS `grantRoutes` ikizi).
      const rota = await rotaBul(productId);
      if (rota?.type === 'PACK') {
        return { provider: 'GOOGLE', type: 'PACK', packProductId: productId, receipt };
      }
      if (rota?.type === 'TOPUP') {
        return { provider: 'GOOGLE', type: 'TOPUP', topupId: rota.backendId, receipt };
      }
      if (rota?.type === 'ITEM') {
        return { provider: 'GOOGLE', type: 'ITEM', caravanItemId: rota.backendId, receipt };
      }
      // Son çare: ürün DİZESİ ile ITEM — sunucu bunu CaravanItem ya da TopUp
      // olarak KENDİ çözer (purchase.service.ts T0-5 + BUG-AVI 1). Paket
      // dizesini çözemez → 404 → kuyrukta kalır, sonraki açılış dener.
      return { provider: 'GOOGLE', type: 'ITEM', caravanItemId: productId, receipt };
    },
    [],
  );

  const akibetiSoyle = useCallback(
    (karar: TeslimKarari, productId: string) => {
      refs.current.onOutcome?.({ kind: karar.akibet, productId });
      switch (karar.akibet) {
        case 'delivered':
          Alert.alert(t('iap.success.title'), t('iap.success.body'));
          break;
        case 'alreadyProcessed':
          Alert.alert(t('iap.alreadyYours.title'), t('iap.alreadyYours.body'));
          break;
        case 'ownedByAnother':
          Alert.alert(t('iap.ownedElsewhere.title'), t('iap.ownedElsewhere.body'));
          break;
        case 'queued':
          Alert.alert(t('iap.paidQueued.title'), t('iap.paidQueued.body'));
          break;
        case 'rejected':
          Alert.alert(t('iap.rejected.title'), t('iap.rejected.body'));
          break;
      }
    },
    [t],
  );

  const {
    connected,
    products,
    availablePurchases,
    fetchProducts,
    requestPurchase,
    finishTransaction,
  } = useIAP({
    onPurchaseSuccess: purchase => {
      teslimEt(purchase, 'listener').catch(() => undefined);
    },
    onPurchaseError: (error: PurchaseError) => {
      iapLogger.warn('Purchase failed callback:', error);
      setProcessingSku(null);
      const code = String(error.code ?? '');
      if (code !== 'user-cancelled' && code !== 'E_USER_CANCELLED') {
        Alert.alert(t('iap.error.title'), error.message || t('iap.error.body'));
      }
    },
  });

  /** Tek işlem: durum süz → gövde kur → sunucu → hüküm → (bitir). */
  const teslimEt = async (purchase: Purchase, kaynak: 'listener' | 'recovery') => {
    const productId = purchase.productId;
    const receipt = purchase.purchaseToken ?? '';
    if (!receipt) {
      iapLogger.warn('No purchaseToken on purchase', { productId, kaynak });
      if (kaynak === 'listener') setProcessingSku(null);
      return;
    }
    if (purchase.purchaseState === 'pending') {
      // Play ödemeyi bekletiyor (nakit / banka). Sunucuya gitmez; Play
      // tamamlayınca listener yeniden çağırır. Oyuncuya dürüstçe söylenir.
      iapLogger.info('Purchase pending at Play', { productId });
      if (kaynak === 'listener') {
        setProcessingSku(null);
        refs.current.onOutcome?.({ kind: 'pending', productId });
        Alert.alert(t('iap.pending.title'), t('iap.pending.body'));
      }
      return;
    }
    if (purchase.purchaseState !== 'purchased' && purchase.purchaseState !== 'restored') {
      iapLogger.warn('Purchase in non-deliverable state', {
        productId,
        state: purchase.purchaseState,
      });
      if (kaynak === 'listener') setProcessingSku(null);
      return;
    }
    if (isleniyor.current.has(receipt) || bitti.current.has(receipt)) return;
    isleniyor.current.add(receipt);

    try {
      const body = await govdeyiKur(productId, receipt);
      if (!body) return;
      iapLogger.info('Verifying with backend...', { productId, type: body.type, kaynak });

      let karar: TeslimKarari;
      try {
        const sonuc = await refs.current.onBackendPurchase(body);
        karar = teslimKarari({ ok: true, delivered: sonuc?.delivered === true });
      } catch (error) {
        karar = teslimKarari(hatadanCevap(error));
        iapLogger.warn('Backend did not deliver', { productId, akibet: karar.akibet, error });
      }

      if (karar.bitir) {
        try {
          await finishTransaction({ purchase, isConsumable: tuketilebilirMi(body.type) });
        } catch (finishError) {
          if (!finishBitmisSayilir(finishError)) throw finishError;
          // Sunucu bizden önce consume etti (purchase.service.ts › consume) — bitmiş.
          iapLogger.info('finishTransaction: already consumed by server', { productId });
        }
        bitti.current.add(receipt);
        iapLogger.info('Transaction finished', { productId, akibet: karar.akibet });
      } else {
        iapLogger.warn('Transaction LEFT UNFINISHED on purpose', {
          productId,
          akibet: karar.akibet,
        });
      }
      // Kurtarma yolunda tören yok: oyuncu şu an mağazada olmayabilir;
      // yalnız teslim edildiyse söylenir (iOS `.oneGelis` tostu ikizi).
      if (kaynak === 'listener' || karar.akibet === 'delivered') akibetiSoyle(karar, productId);
    } catch (error) {
      iapLogger.error('Delivery pipeline failed', { productId, error });
      Alert.alert(t('iap.error.title'), t('iap.paidQueued.body'));
    } finally {
      isleniyor.current.delete(receipt);
      if (kaynak === 'listener') setProcessingSku(null);
    }
  };

  useEffect(() => {
    if (connected && productIds.length > 0) {
      const uniqueIds = [...new Set(productIds)];
      iapLogger.info('Fetching products...', uniqueIds);
      fetchProducts({ skus: uniqueIds, type: 'in-app' }).catch(err =>
        iapLogger.error('fetchProducts failed', err),
      );
    }
  }, [connected, productIds, fetchProducts]);

  // KURTARMA: Play'de bitmemiş (consume/acknowledge edilmemiş) her alım aynı
  // teslim yolundan geçer. useIAP bağlantıda ve her satın alma olayında
  // `availablePurchases`ı tazeler; `isleniyor`/`bitti` kümeleri çift teslimi keser.
  useEffect(() => {
    if (!connected || !availablePurchases?.length) return;
    for (const p of availablePurchases) {
      if (p.purchaseState === 'purchased' || p.purchaseState === 'restored') {
        teslimEt(p, 'recovery').catch(() => undefined);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connected, availablePurchases]);

  const productMap = useMemo(() => {
    const map: Record<string, Product> = {};
    (products ?? []).forEach(p => {
      map[p.id] = p;
    });
    return map;
  }, [products]);

  const handleRequestPurchase = async (sku: string) => {
    const user = getAuth().currentUser;
    // MİSAFİR KAPISI — StoreKit/Play akışı BAŞLAMADAN. Teslim/kurtarma yolları
    // bu kapıdan geçmez: parası alınmış ürün daima teslim edilir.
    if (!user || user.isAnonymous) {
      Alert.alert(t('iap.accountLinkRequired.title'), t('iap.accountLinkRequired.body'));
      return;
    }
    if (!connected) {
      Alert.alert(t('iap.error.title'), t('iap.storeUnavailable'));
      return;
    }
    if (!productMap[sku]) {
      Alert.alert(t('iap.error.title'), t('iap.productMissing'));
      return;
    }
    try {
      setProcessingSku(sku);
      const item = refs.current.backendItems.find(i => i.googleProductId === sku);
      const type: PurchaseType = refs.current.packProductIds.includes(sku)
        ? 'PACK'
        : item?.currency
        ? 'TOPUP'
        : 'ITEM';
      await rotaHatirla(sku, { type, backendId: item?.id ?? sku });
      iapLogger.info('Requesting purchase...', { sku, type });
      const params: RequestPurchaseProps = {
        type: 'in-app',
        request: {
          google: { skus: [sku], obfuscatedAccountIdAndroid: hesapJetonu(user.uid) },
        },
      };
      await requestPurchase(params);
    } catch (err) {
      setProcessingSku(null);
      iapLogger.error('Request init failed', err);
      Alert.alert(t('iap.error.title'), t('iap.error.body'));
    }
  };

  return {
    isReady: connected,
    storeProducts: productMap,
    requestPurchase: handleRequestPurchase,
    isProcessing: !!processingSku,
    processingSku,
  };
};
