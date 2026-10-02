/**
 * PLAY-PARA (2026-10-01) — uygulama genelinde TEK satın alma dinleyicisi +
 * açılış kurtarması.
 *
 * Sahte `useIAP` gerçek kütüphanenin şeklini taşır
 * (`node_modules/react-native-iap/src/hooks/useIAP.ts:347-425`):
 *  - her `useIAP` örneği kendi `purchaseUpdatedListener`ını kurar ve
 *    `onPurchaseSuccess` verildiyse olayı ona iletir;
 *  - bağlantıda `availablePurchases` DOLMAZ (boş kalır).
 * Yerel olay bütün kayıtlı dinleyicilere gider (`mockOlayYay`).
 *
 * Bir alım kaç kanca bağlı olursa olsun: 1 sunucu çağrısı, 1 Play bitirme,
 * 1 uyarı. Abonelik alımı tek seferlik yola (`/purchases`) GİTMEZ.
 * Bağlanınca Play'de onaylanmamış alım bir kez teslim edilir.
 */
import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { Alert } from 'react-native';

const mockDinleyiciler: Array<(p: unknown) => void> = [];
const mockHataDinleyicileri: Array<(e: unknown) => void> = [];
const mockFinish = jest.fn(async (_: unknown) => undefined);
const mockGetAvailable = jest.fn(async (): Promise<unknown[]> => []);

jest.mock('react-native-iap', () => {
  const ReactLocal = require('react');
  return {
    __esModule: true,
    useIAP: jest.fn((opts?: { onPurchaseSuccess?: (p: unknown) => void }) => {
      ReactLocal.useEffect(() => {
        if (!opts?.onPurchaseSuccess) return undefined;
        const f = (p: unknown) => opts.onPurchaseSuccess!(p);
        mockDinleyiciler.push(f);
        return () => {
          const i = mockDinleyiciler.indexOf(f);
          if (i >= 0) mockDinleyiciler.splice(i, 1);
        };
      }, []);
      return {
        connected: true,
        products: [],
        subscriptions: [],
        availablePurchases: [],
        fetchProducts: jest.fn(async () => undefined),
        requestPurchase: jest.fn(async () => undefined),
        finishTransaction: mockFinish,
        getAvailablePurchases: jest.fn(async () => undefined),
      };
    }),
    purchaseUpdatedListener: jest.fn((f: (p: unknown) => void) => {
      mockDinleyiciler.push(f);
      return {
        remove: () => {
          const i = mockDinleyiciler.indexOf(f);
          if (i >= 0) mockDinleyiciler.splice(i, 1);
        },
      };
    }),
    purchaseErrorListener: jest.fn((f: (e: unknown) => void) => {
      mockHataDinleyicileri.push(f);
      return { remove: jest.fn() };
    }),
    // Fabrika import'lardan önce koşar: sahteler çağrı anında okunur.
    finishTransaction: (a: unknown) => mockFinish(a),
    getAvailablePurchases: () => mockGetAvailable(),
    initConnection: jest.fn(async () => true),
    endConnection: jest.fn(async () => undefined),
  };
});

const mockPlanlar = [{ googleProductId: 'plan_monthly', storeProductId: 'sp_monthly' }];
const mockPurchaseSubscription = jest.fn(async (_: unknown) => ({}));
jest.mock('../../src/services/subscription/subscription.service', () => ({
  getSubscriptionPlans: jest.fn(async () => mockPlanlar),
  getUserActiveSubscription: jest.fn(async () => null),
  purchaseSubscription: (b: unknown) => mockPurchaseSubscription(b),
  restoreSubscription: jest.fn(async () => ({})),
}));
const mockVarsayilanPurchase = jest.fn(async (_: unknown) => ({ delivered: true }));
jest.mock('../../src/services/caravan/caravan.service', () => ({
  purchase: (b: unknown) => mockVarsayilanPurchase(b),
}));

import { useIAPController } from '../../src/hook/iap/useIAPController';
import { useOdemeKurtarma } from '../../src/hook/iap/useOdemeKurtarma';
import { useAuthStore } from '../../src/store/authStore';
import { getAuth } from '@react-native-firebase/auth';
import { initConnection, purchaseUpdatedListener } from 'react-native-iap';
import { useSubscriptionController } from '../../src/hook/subscription/useSubscriptionController';
import * as merkez from '../../src/hook/iap/odemeMerkezi';

const PAKET = 'pack_starter_google';
const alim = (o: Record<string, unknown>) => ({
  productId: PAKET,
  purchaseToken: 'tok-1',
  purchaseState: 'purchased',
  isAcknowledgedAndroid: false,
  ...o,
});

const sunucuA = jest.fn(async (_: unknown) => ({ delivered: true }));
const sunucuB = jest.fn(async (_: unknown) => ({ delivered: true }));

function KervanA() {
  useIAPController({ productIds: [PAKET], backendItems: [], packProductIds: [PAKET], onBackendPurchase: sunucuA });
  return null;
}
function MagazaB() {
  useIAPController({ productIds: [PAKET], backendItems: [], packProductIds: [PAKET], onBackendPurchase: sunucuB });
  return null;
}
function Abonelik() {
  useSubscriptionController();
  return null;
}

const bekle = async () => {
  for (let i = 0; i < 8; i++) {
    await act(async () => {
      await Promise.resolve();
    });
  }
};

const mockOlayYay = async (p: unknown) => {
  await act(async () => {
    for (const f of [...mockDinleyiciler]) f(p);
  });
  await bekle();
};

let agac: TestRenderer.ReactTestRenderer | undefined;
let uyari: jest.SpyInstance;

beforeEach(() => {
  jest.clearAllMocks();
  mockDinleyiciler.length = 0;
  mockHataDinleyicileri.length = 0;
  (merkez as { __testSifirla?: () => void }).__testSifirla?.();
  uyari = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
  (getAuth() as { currentUser: unknown }).currentUser = { uid: 'u1', isAnonymous: false };
  mockGetAvailable.mockResolvedValue([]);
});

afterEach(async () => {
  await act(async () => {
    agac?.unmount();
  });
  agac = undefined;
  uyari.mockRestore();
});

const kur = async (ogeler: React.ReactElement) => {
  await act(async () => {
    agac = TestRenderer.create(ogeler);
  });
  await bekle();
};

describe('tek dinleyici — iki tek seferlik kanca + abonelik kancası bağlıyken', () => {
  it('tek seferlik alım: 1 sunucu çağrısı · 1 Play bitirme · 1 uyarı', async () => {
    await kur(
      <>
        <KervanA />
        <MagazaB />
        <Abonelik />
      </>,
    );
    mockGetAvailable.mockClear();
    await mockOlayYay(alim({ purchaseToken: 'tok-olay' }));

    expect(sunucuA.mock.calls.length + sunucuB.mock.calls.length + mockVarsayilanPurchase.mock.calls.length).toBe(1);
    expect(mockFinish).toHaveBeenCalledTimes(1);
    expect(uyari).toHaveBeenCalledTimes(1);
    expect(mockPurchaseSubscription).not.toHaveBeenCalled();
    // Üç kanca bağlı: yerel dinleyici YALNIZ bir kez kuruldu, kancalar hiç kurmadı.
    expect(purchaseUpdatedListener).toHaveBeenCalledTimes(1);
    expect(mockDinleyiciler).toHaveLength(1);
  });

  it('abonelik alımı tek seferlik yola GİTMEZ; abonelik yolu bir kez işler', async () => {
    await kur(
      <>
        <KervanA />
        <MagazaB />
        <Abonelik />
      </>,
    );
    await mockOlayYay({
      productId: 'plan_monthly',
      purchaseToken: 'tok-abone',
      purchaseState: 'purchased',
      isAcknowledgedAndroid: false,
    });

    expect(sunucuA).not.toHaveBeenCalled();
    expect(sunucuB).not.toHaveBeenCalled();
    expect(mockVarsayilanPurchase).not.toHaveBeenCalled();
    expect(mockPurchaseSubscription).toHaveBeenCalledTimes(1);
    expect(mockFinish).toHaveBeenCalledTimes(1);
    expect(uyari).toHaveBeenCalledTimes(1);
  });

  it('aynı olay iki kez gelse de (dinleyici + kurtarma) ikinci sunucu çağrısı yok', async () => {
    await kur(
      <>
        <KervanA />
        <MagazaB />
      </>,
    );
    const p = alim({ purchaseToken: 'tok-cift' });
    await mockOlayYay(p);
    await mockOlayYay(p);
    expect(sunucuA.mock.calls.length + sunucuB.mock.calls.length).toBe(1);
    expect(mockFinish).toHaveBeenCalledTimes(1);
  });
});

describe('açılış kurtarma — bağlanınca getAvailablePurchases', () => {
  it('onaylanmamış alım teslim edilir, onaylanmış atlanır; iki kanca bağlı olsa da tarama bir kez', async () => {
    mockGetAvailable.mockResolvedValue([
      alim({ purchaseToken: 'tok-yarim', isAcknowledgedAndroid: false }),
      alim({ purchaseToken: 'tok-onayli', isAcknowledgedAndroid: true }),
    ]);
    await kur(
      <>
        <KervanA />
        <MagazaB />
      </>,
    );

    expect(mockGetAvailable).toHaveBeenCalledTimes(1);
    const gidenler = [...sunucuA.mock.calls, ...sunucuB.mock.calls].map(c => c[0] as { receipt: string; type: string });
    expect(gidenler).toHaveLength(1);
    expect(gidenler[0]).toMatchObject({ receipt: 'tok-yarim', type: 'PACK' });
    // PACK Play'de ACKNOWLEDGE edilir (consume değil).
    expect(mockFinish).toHaveBeenCalledTimes(1);
    expect(mockFinish.mock.calls[0][0]).toMatchObject({ isConsumable: false });
  });

  it('sunucu ALREADY_OWNED derse Play işlemi BİTİRİLMEZ (Play iade eder)', async () => {
    sunucuA.mockResolvedValueOnce({ delivered: false, status: 'COMPLETED', outcome: 'ALREADY_OWNED' } as never);
    mockGetAvailable.mockResolvedValue([alim({ purchaseToken: 'tok-sahip' })]);
    await kur(<KervanA />);
    expect(sunucuA).toHaveBeenCalledTimes(1);
    expect(mockFinish).not.toHaveBeenCalled();
  });
});

describe('kök kanca useOdemeKurtarma — açılışta, mağaza açılmadan', () => {
  function Kok() {
    useOdemeKurtarma();
    return null;
  }

  afterEach(() => {
    useAuthStore.getState().clearUser();
  });

  it('oturum yokken Play bağlantısı kurulmaz; oturum açılınca bağlanır ve yarım alımı teslim eder', async () => {
    (getAuth() as { currentUser: unknown }).currentUser = null;
    mockGetAvailable.mockResolvedValue([alim({ purchaseToken: 'tok-kok' })]);
    await kur(<Kok />);
    expect(initConnection).not.toHaveBeenCalled();
    expect(mockGetAvailable).not.toHaveBeenCalled();

    (getAuth() as { currentUser: unknown }).currentUser = { uid: 'u1', isAnonymous: false };
    await act(async () => {
      useAuthStore.getState().setUser({ uid: 'u1', isAnonymous: false } as never);
    });
    await bekle();

    expect(initConnection).toHaveBeenCalledTimes(1);
    expect(mockGetAvailable).toHaveBeenCalledTimes(1);
    // Hiçbir mağaza kancası bağlı değil: teslim servis üzerinden, rota yoksa ürün dizesiyle.
    expect(mockVarsayilanPurchase).toHaveBeenCalledTimes(1);
    expect(mockVarsayilanPurchase.mock.calls[0][0]).toMatchObject({ receipt: 'tok-kok', provider: 'GOOGLE' });
    expect(mockFinish).toHaveBeenCalledTimes(1);
    // Kurtarma teslim ettiyse oyuncuya bir kez söylenir (KARAR 19c: sessiz değil).
    expect(uyari).toHaveBeenCalledTimes(1);
  });
});
