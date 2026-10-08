import { useEffect, useState, useMemo, useRef } from 'react';
import { Alert } from 'react-native';
import { useIAP } from 'react-native-iap';
import type { Product, RequestPurchaseProps } from 'react-native-iap';
import { getAuth } from '@react-native-firebase/auth';
import { useTranslation } from 'react-i18next';
import { createUILogger } from '../../utils/logger';
import { fx } from '../../sk/fx/fx';
import { hesapJetonu } from './hesapJetonu';
import type { TeslimKarari } from './teslimKarari';
import { rotaHatirla } from './grantRoutes';
import { tekSeferlikKaydol, istegiBaslatti, baglandi } from './odemeMerkezi';
import type { TekSeferlikKayit } from './odemeMerkezi';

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

/**
 * Sunucunun cevabı: `{ ...purchase, delivered }` (purchase.service.ts tek gerçek
 * teslim dalı) + add-only `status` / `outcome` (PLAY-PARA 2026-10-01).
 */
export type PurchaseMutationFn = (
  body: PurchaseBody,
) => Promise<{ delivered: boolean; status?: string; outcome?: string }>;

export type BackendItem = { id: string; googleProductId?: string | null; currency?: string | null };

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
 *  - Bağlantı kurulunca Play'de bitmemiş ne varsa aynı yoldan yeniden teslim
 *    edilir — reinstall / çökme / geçici 503 sonrası.
 *
 * PLAY-PARA (2026-10-01): alımı bu kanca DİNLEMEZ. Teslim hattı, bağlantıda
 * kurtarma ve uyarı `odemeMerkezi`ndedir (uygulama genelinde TEK dinleyici);
 * bu kanca oraya kataloğunu, sunucu fonksiyonunu ve akıbet dinleyicisini
 * kaydeder. Dış API (dönüş + props) DEĞİŞMEDİ.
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
  const refs = useRef({ backendItems, packProductIds, onBackendPurchase, onOutcome });
  refs.current = { backendItems, packProductIds, onBackendPurchase, onOutcome };

  // Merkeze kayıt — nesne kanca ömrü boyunca SABİT; değerler ref'ten okunur.
  const kayit = useRef<TekSeferlikKayit | null>(null);
  if (!kayit.current) {
    kayit.current = {
      backendItems: () => refs.current.backendItems,
      packProductIds: () => refs.current.packProductIds,
      onBackendPurchase: () => refs.current.onBackendPurchase,
      onOutcome: outcome => refs.current.onOutcome?.(outcome),
      islemBitti: productId =>
        setProcessingSku(cur => (productId === null || cur === productId ? null : cur)),
    };
  }
  useEffect(() => tekSeferlikKaydol(kayit.current!), []);

  // Dinleyici VERİLMEZ: alım olayını yalnız `odemeMerkezi` dinler.
  const { connected, products, fetchProducts, requestPurchase } = useIAP();

  useEffect(() => {
    if (connected && productIds.length > 0) {
      const uniqueIds = [...new Set(productIds)];
      iapLogger.info('Fetching products...', uniqueIds);
      fetchProducts({ skus: uniqueIds, type: 'in-app' }).catch(err =>
        iapLogger.error('fetchProducts failed', err),
      );
    }
  }, [connected, productIds, fetchProducts]);

  // KURTARMA: bağlantı kurulunca merkez `getAvailablePurchases()` ile Play'de
  // onaylanmamış alımları teslim eder — oturum başına bir kez, kaç kanca
  // bağlı olursa olsun (kütüphane bağlantıda `availablePurchases` doldurmaz).
  useEffect(() => {
    if (connected) baglandi().catch(() => undefined);
  }, [connected]);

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
    // iOS PurchaseScreen: her satın alma hatası `playEnhanced(.error, haptic: .warning)`.
    if (!user || user.isAnonymous) {
      fx.eylem('error', 'uyari');
      Alert.alert(t('iap.accountLinkRequired.title'), t('iap.accountLinkRequired.body'));
      return;
    }
    if (!connected) {
      fx.eylem('error', 'uyari');
      Alert.alert(t('iap.error.title'), t('iap.storeUnavailable'));
      return;
    }
    if (!productMap[sku]) {
      fx.eylem('error', 'uyari');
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
      if (kayit.current) istegiBaslatti(kayit.current, sku);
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
      fx.eylem('error', 'uyari');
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
