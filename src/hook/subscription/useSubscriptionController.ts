import { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { Alert, Linking } from 'react-native';
import { useIAP, getAvailablePurchases } from 'react-native-iap';
import type { Purchase, ProductSubscription } from 'react-native-iap';
import { getAuth } from '@react-native-firebase/auth';
import { useTranslation } from 'react-i18next';
import { createUILogger } from '../../utils/logger';
import {
  getSubscriptionPlans,
  purchaseSubscription,
  getUserActiveSubscription,
  restoreSubscription,
} from '../../services/subscription/subscription.service';
import type {
  UserSubscription,
  SubscriptionPlanResponse,
} from '../../services/subscription/subscription.types';
import { hesapJetonu } from '../iap/hesapJetonu';
import { teslimKarari, hatadanCevap, finishBitmisSayilir } from '../iap/teslimKarari';
import type { TeslimKarari } from '../iap/teslimKarari';
import { abonelikKaydol, abonelikTaramasiniUstlen } from '../iap/odemeMerkezi';
import type { AbonelikKayit } from '../iap/odemeMerkezi';
import { rotaHatirla } from '../iap/grantRoutes';

const logger = createUILogger('Hook:Subscription');

/**
 * Geri yükleme akıbeti — iOS `RestoreOutcome` (6 dal, KARAR 19a) ikizi.
 * Oyuncuya "bekleyen bir şey yoktu" yalnız GERÇEKTEN yoksa denir; teslimi
 * düşen ve başkasına ait olanlar ayrı sayılır ve söylenir.
 */
export type RestoreOzeti = {
  delivered: number;
  alreadyOwned: number;
  ownedElsewhere: number;
  failed: number;
  rejected: number;
  none: boolean;
};

/**
 * Android abonelik yolu (A-4, 2026-09-28). Sunucu sözleşmesi:
 * `POST /subscriptions/purchase {storeProductId, receipt, provider}` ·
 * `POST /subscriptions/restore {purchaseToken, productId}` (yalnız GOOGLE) ·
 * `GET /subscriptions/active`.
 *
 * Kapatılan kusurlar (ölçüldü, eski dosya):
 *  - restore etkisi `[connected, activeSubscription, restoreFromPlayStore]`e
 *    bağlıydı; `isRestoring` her değişince `restoreFromPlayStore` yeniden
 *    doğuyor ve aboneliği OLMAYAN oyuncuda restore SONSUZ döngüde koşuyordu.
 *    Artık bağlantı başına BİR kez (`restoreDenendi`).
 *  - `getAvailablePurchases()` tek seferlik alımları da döndürür; hepsi
 *    `/subscriptions/restore`a gidip 404 üretiyordu. Artık yalnız plan
 *    ürünleri.
 *  - Sunucu 409 (başka hesap / zaten var) ayrımı yoktu; `finishTransaction`
 *    hükümsüz çağrılıyordu. Artık `teslimKarari`.
 *  - Metinler koda gömülü Türkçeydi; EN'de de Türkçe çıkıyordu. i18n.
 *
 * PLAY-PARA (2026-10-01): alım olayını bu kanca DİNLEMEZ — `odemeMerkezi`
 * (uygulama genelinde tek dinleyici) abonelik planı alımlarını buraya, ötekileri
 * tek seferlik yola gönderir. Sessiz tarama oturum başına BİR kez (kanca
 * örneği başına değil). Dış API DEĞİŞMEDİ.
 */
export const useSubscriptionController = () => {
  const { t } = useTranslation();
  const [plans, setPlans] = useState<SubscriptionPlanResponse[]>([]);
  const [activeSubscription, setActiveSubscription] = useState<UserSubscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [processingSku, setProcessingSku] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);
  const plansRef = useRef(plans);
  plansRef.current = plans;

  const refreshActiveSubscription = useCallback(async () => {
    try {
      const subscription = await getUserActiveSubscription();
      setActiveSubscription(subscription);
      return subscription;
    } catch (error) {
      logger.error('refreshActiveSubscription error', error);
      return null;
    }
  }, []);

  const bitir = useCallback(
    async (purchase: Purchase, karar: TeslimKarari) => {
      if (!karar.bitir) {
        logger.warn('Subscription transaction LEFT UNFINISHED on purpose', {
          productId: purchase.productId,
          akibet: karar.akibet,
        });
        return;
      }
      try {
        // Abonelik ACKNOWLEDGE edilir (consume değil): `tuketilebilirMi('SUBS')`.
        await finishTransaction({ purchase, isConsumable: false });
      } catch (e) {
        if (!finishBitmisSayilir(e)) throw e;
      }
    },
    // finishTransaction aşağıdaki useIAP'ten gelir; kimliği sabittir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  /** Merkezin bu kancaya yönlendirdiği abonelik alımı (eski `onPurchaseSuccess` gövdesi). */
  const alimiIsle = async (purchase: Purchase) => {
    try {
      logger.info('Purchase successful callback:', purchase.productId);
      if (purchase.purchaseState === 'pending') {
        Alert.alert(t('iap.pending.title'), t('iap.pending.body'));
        return;
      }
      const receipt = purchase.purchaseToken || '';
      if (!receipt) {
        logger.warn('No purchaseToken on subscription purchase');
        return;
      }
      const matchedPlan = plansRef.current.find(p => p.googleProductId === purchase.productId);
      if (!matchedPlan || !matchedPlan.storeProductId) {
        // Merkez yalnız plan ürünlerini buraya gönderir; plan listesi bu arada
        // değiştiyse susulur, sessiz tarama sonra teslim eder.
        logger.info('Purchase is not a subscription plan; ignoring here', purchase.productId);
        return;
      }

      let karar: TeslimKarari;
      try {
        await purchaseSubscription({
          storeProductId: matchedPlan.storeProductId,
          receipt,
          provider: 'GOOGLE',
        });
        karar = teslimKarari({ ok: true, delivered: true });
      } catch (error) {
        karar = teslimKarari(hatadanCevap(error));
        logger.warn('Subscription purchase not delivered', { akibet: karar.akibet, error });
      }
      await bitir(purchase, karar);
      await refreshActiveSubscription();

      switch (karar.akibet) {
        case 'delivered':
          Alert.alert(t('iap.subs.activated.title'), t('iap.subs.activated.body'));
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
    } catch (error) {
      logger.error('Subscription pipeline failed', error);
      Alert.alert(t('iap.error.title'), t('iap.paidQueued.body'));
    } finally {
      setProcessingSku(null);
    }
  };
  const alimiIsleRef = useRef(alimiIsle);
  alimiIsleRef.current = alimiIsle;

  // Merkeze kayıt — nesne kanca ömrü boyunca SABİT; değerler ref'ten okunur.
  const kayit = useRef<AbonelikKayit | null>(null);
  if (!kayit.current) {
    kayit.current = {
      planUrunleri: () =>
        new Set(
          plansRef.current.map(p => p.googleProductId).filter((x): x is string => !!x),
        ),
      alimiIsle: purchase => alimiIsleRef.current(purchase),
      yenile: () => {
        refreshActiveSubscription().catch(() => undefined);
      },
      islemBitti: () => setProcessingSku(null),
    };
  }
  useEffect(() => abonelikKaydol(kayit.current!), []);

  // Dinleyici VERİLMEZ: alım olayını yalnız `odemeMerkezi` dinler.
  const {
    connected,
    subscriptions: iapSubscriptions,
    fetchProducts,
    requestPurchase,
    finishTransaction,
  } = useIAP();

  const loadPlans = useCallback(async () => {
    try {
      setLoading(true);
      const subscriptionPlans = await getSubscriptionPlans();
      setPlans(subscriptionPlans || []);
    } catch (error) {
      logger.error('loadPlans error', error);
      setPlans([]);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Play'deki abonelik alımlarını sunucuyla eşitler. Dönen özet oyuncuya
   * DÜRÜST söylenir: teslim · zaten vardı · başka hesapta · teslim düştü ·
   * reddedildi · hiç yok. Bilinçli eylem (`sessiz=false`) sonuç gösterir;
   * bağlantı sonrası otomatik tarama (`sessiz=true`) yalnız teslimde konuşur.
   */
  const restoreFromPlayStore = useCallback(
    async (sessiz = false): Promise<RestoreOzeti> => {
      const ozet: RestoreOzeti = {
        delivered: 0,
        alreadyOwned: 0,
        ownedElsewhere: 0,
        failed: 0,
        rejected: 0,
        none: true,
      };
      if (isRestoring) return ozet;
      setIsRestoring(true);
      try {
        const planUrunleri = new Set(
          plansRef.current.map(p => p.googleProductId).filter((x): x is string => !!x),
        );
        const purchases = await getAvailablePurchases();
        const abonelikler = purchases.filter(
          p => p.purchaseToken && planUrunleri.has(p.productId),
        );
        logger.info('Restore: Play purchases', {
          all: purchases.length,
          subscriptions: abonelikler.length,
        });
        ozet.none = abonelikler.length === 0;

        for (const purchase of abonelikler) {
          let karar: TeslimKarari;
          try {
            await restoreSubscription({
              purchaseToken: purchase.purchaseToken!,
              productId: purchase.productId,
            });
            karar = teslimKarari({ ok: true, delivered: true });
          } catch (error) {
            karar = teslimKarari(hatadanCevap(error));
            logger.warn('Restore: single purchase not delivered', {
              productId: purchase.productId,
              akibet: karar.akibet,
            });
          }
          try {
            await bitir(purchase, karar);
          } catch (e) {
            logger.error('Restore: finish failed', e);
          }
          if (karar.akibet === 'delivered') ozet.delivered++;
          else if (karar.akibet === 'alreadyProcessed') ozet.alreadyOwned++;
          else if (karar.akibet === 'ownedByAnother') ozet.ownedElsewhere++;
          else if (karar.akibet === 'rejected') ozet.rejected++;
          else ozet.failed++;
        }

        await refreshActiveSubscription();

        if (!sessiz) {
          // Öncelik iOS ile aynı: sahiplik çakışması › teslimi düşen › teslim › yok.
          if (ozet.ownedElsewhere > 0) {
            Alert.alert(t('iap.ownedElsewhere.title'), t('iap.ownedElsewhere.body'));
          } else if (ozet.failed > 0 || ozet.rejected > 0) {
            Alert.alert(
              t('iap.subs.restoreFailed.title'),
              t('iap.subs.restoreFailed.body', { failed: ozet.failed + ozet.rejected }),
            );
          } else if (ozet.delivered > 0) {
            Alert.alert(t('iap.subs.restored.title'), t('iap.subs.restored.body'));
          } else if (ozet.alreadyOwned > 0) {
            Alert.alert(t('iap.alreadyYours.title'), t('iap.alreadyYours.body'));
          } else {
            Alert.alert(t('iap.subs.restoreNone.title'), t('iap.subs.restoreNone.body'));
          }
        } else if (ozet.delivered > 0) {
          Alert.alert(t('iap.subs.restored.title'), t('iap.subs.restored.body'));
        }
        return ozet;
      } catch (error) {
        logger.error('restoreFromPlayStore error:', error);
        if (!sessiz) Alert.alert(t('iap.error.title'), t('iap.storeUnavailable'));
        return ozet;
      } finally {
        setIsRestoring(false);
      }
    },
    [isRestoring, bitir, refreshActiveSubscription, t],
  );

  const openSubscriptionManagement = useCallback(() => {
    const url = 'https://play.google.com/store/account/subscriptions';
    Linking.openURL(url).catch(err => {
      logger.error('Failed to open Play Store:', err);
      Alert.alert(t('iap.error.title'), t('iap.subs.manageFailed'));
    });
  }, [t]);

  useEffect(() => {
    loadPlans();
    refreshActiveSubscription();
  }, [loadPlans, refreshActiveSubscription]);

  // Bağlantı + planlar hazır → BİR kez sessiz tarama (bitmemiş abonelik
  // alımı varsa teslim edilir; oyuncunun aboneliği olsa da olmasa da).
  useEffect(() => {
    if (connected && plans.length > 0 && abonelikTaramasiniUstlen()) {
      restoreFromPlayStore(true);
    }
  }, [connected, plans, restoreFromPlayStore]);

  useEffect(() => {
    const productIds = plans
      .map(p => p.googleProductId)
      .filter((x): x is string => !!x);
    if (connected && productIds.length > 0) {
      const uniqueIds = [...new Set(productIds)];
      fetchProducts({ skus: uniqueIds, type: 'subs' }).catch(err =>
        logger.error('fetchProducts failed:', err),
      );
    }
  }, [connected, plans, fetchProducts]);

  const productMap = useMemo(() => {
    const map: Record<string, ProductSubscription> = {};
    (iapSubscriptions ?? []).forEach(p => {
      map[p.id] = p;
    });
    return map;
  }, [iapSubscriptions]);

  const enrichedPlans = useMemo(
    () =>
      plans.map(plan => {
        const iapProduct = plan.googleProductId ? productMap[plan.googleProductId] : null;
        return {
          ...plan,
          iapProduct,
          // Fiyat YALNIZ mağazadan; yoksa uydurulmaz — yüzey "N/A" değil boş bırakır.
          price: iapProduct?.displayPrice ?? '',
          currency: iapProduct?.currency ?? '',
        };
      }),
    [plans, productMap],
  );

  const handlePurchase = async (storeProductId: string) => {
    const user = getAuth().currentUser;
    if (!user || user.isAnonymous) {
      Alert.alert(t('iap.accountLinkRequired.title'), t('iap.accountLinkRequired.body'));
      return;
    }
    const plan = plans.find(p => p.storeProductId === storeProductId);
    if (!plan || !plan.googleProductId) {
      Alert.alert(t('iap.error.title'), t('iap.subs.planMissing'));
      return;
    }
    const productId = plan.googleProductId;
    const iapSubscription = productMap[productId];
    if (!iapSubscription) {
      Alert.alert(t('iap.error.title'), t('iap.productMissing'));
      return;
    }
    const offerToken =
      iapSubscription.platform === 'android'
        ? iapSubscription.subscriptionOfferDetailsAndroid?.[0]?.offerToken
        : undefined;
    if (!offerToken) {
      Alert.alert(t('iap.error.title'), t('iap.subs.offerMissing'));
      return;
    }
    try {
      setProcessingSku(productId);
      await rotaHatirla(productId, { type: 'SUBS', backendId: storeProductId });
      await requestPurchase({
        type: 'subs',
        request: {
          google: {
            skus: [productId],
            obfuscatedAccountIdAndroid: hesapJetonu(user.uid),
            subscriptionOffers: [{ sku: productId, offerToken }],
          },
        },
      });
    } catch (err) {
      setProcessingSku(null);
      logger.error('Request init failed', err);
      Alert.alert(t('iap.error.title'), t('iap.error.body'));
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
    restore: () => restoreFromPlayStore(false),
    openSubscriptionManagement,
  };
};
