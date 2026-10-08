/**
 * A-16 · mağaza ekranları — gerçek bileşen ağacı; yalnız sınırlar sahte:
 * A-4 para kancaları (`useIAPController` · `useSubscriptionController`,
 * çağrıları kaydedilir), okuma servisi, envanter, gezinme yürütücüsü.
 *
 * Ölçülen: sekme başına TEK `useIAP` kancası · fiyat yalnız Play'den (yoksa
 * düğme kapalı + neden) · abonelik kartı → A-4 `purchase(storeProductId)` ·
 * aktif/sıradaki kademe · deneme satırı · Gold sırası/adı/BEST RATE · H2O
 * kapısı (kapalıyken Play ürünü bile istenmez) · paket rafı (kurucu/başlangıç
 * Google kimliği sunucudan, sahiplik uydurulmaz) · OFFLINE · sekmeye göre
 * dipnot · ⓘ rehber · üyelik durumu ekranı.
 */
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));

let mockRoute: { params?: Record<string, unknown> } = {};
const mockGoBack = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ goBack: mockGoBack, navigate: jest.fn() }),
  useRoute: () => mockRoute,
}));
const mockYolYurut = jest.fn();
jest.mock('../../src/sk/kabuk/yol', () => ({ yolYurut: (...a: unknown[]) => mockYolYurut(...a) }));
jest.mock('../../src/store/authStore', () => ({
  useAuthStore: (sel: (s: unknown) => unknown) => sel({ user: { uid: 'u1' } }),
}));
jest.mock('../../src/services/caravan/caravan.service', () => ({ purchase: jest.fn() }));

// ── A-4 kancaları (salt kullanılır → burada kaydedilir) ──────────────────
const mockIapCagrilari: Array<Record<string, unknown>> = [];
let mockIap = {
  isReady: true,
  storeProducts: {} as Record<string, { displayPrice: string; price?: number }>,
  requestPurchase: jest.fn(),
  isProcessing: false,
  processingSku: null as string | null,
};
jest.mock('../../src/hook/iap/useIAPController', () => ({
  useIAPController: (p: Record<string, unknown>) => {
    mockIapCagrilari.push(p);
    return mockIap;
  },
}));
let mockAboneCagrisi = 0;
let mockAbone: Record<string, unknown> = {};
jest.mock('../../src/hook/subscription/useSubscriptionController', () => ({
  useSubscriptionController: () => {
    mockAboneCagrisi++;
    return mockAbone;
  },
}));

// ── okuma servisi + envanter ────────────────────────────────────────────
type O = { durum: string; veri?: unknown };
let mockKatalogOkuma = 0;
const mockServis: Record<string, O | (() => Promise<unknown>)> = {};
jest.mock('../../src/sk/ekranlar/magaza/servis', () => ({
  topuplar: async (p: string) => mockServis[`topup-${p}`],
  paketKatalogu: async () => {
    mockKatalogOkuma++;
    return mockServis.katalog;
  },
  kurucuTeklifi: async () => mockServis.kurucu,
  vipDurumu: async () => mockServis.vip ?? { durum: 'tamam', veri: { available: false } },
  siraDurumu: async () => mockServis.sira ?? { durum: 'tamam', veri: { available: false } },
  h2oKapisi: async () => mockServis.h2o,
}));
jest.mock('../../src/hook/inventory/inventory.hook', () => ({
  useUserItems: () => ({ data: { pages: [{ data: [{ itemCode: 'ITM_001' }] }] } }),
}));
const mockAktifAbonelik = jest.fn();
jest.mock('../../src/services/subscription/subscription.service', () => ({
  getUserActiveSubscription: () => mockAktifAbonelik(),
}));

import { MagazaEkrani } from '../../src/sk/ekranlar/magaza/MagazaEkrani';
import { AbonelikDurumuEkrani } from '../../src/sk/ekranlar/magaza/AbonelikDurumuEkrani';

const metin = (n: ReactTestRenderer.ReactTestInstance): string =>
  n.children.map(c => (typeof c === 'string' ? c : metin(c))).join('');
type K = ReactTestRenderer.ReactTestRenderer;
/** testID'li EN DIŞ bileşen (metin okumak için). */
const bul = (k: K, id: string) => k.root.find(n => n.props.testID === id && typeof n.type !== 'string');
const varMi = (k: K, id: string) => k.root.findAll(n => n.props.testID === id).length > 0;
/** Basılabilir yüzey: testID + `accessibilityState` taşıyan Pressable (sarmalayıcı değil). */
const tus = (k: K, id: string) => k.root.findAll(n => n.props.testID === id && n.props.accessibilityState !== undefined)[0];
const kapaliMi = (k: K, id: string) => tus(k, id).props.accessibilityState.disabled === true;
const bas = async (k: K, id: string) => {
  const t = k.root.findAll(n => n.props.testID === id && typeof n.props.onPress === 'function')[0];
  await act(async () => t.props.onPress());
};

const plan = (tierLevel: number, sku: string, fiyat?: string, deneme = false) => ({
  id: `p${tierLevel}`,
  name: `Plan ${tierLevel}`,
  duration: 'MONTHLY',
  tierLevel,
  storeProductId: `sp${tierLevel}`,
  googleProductId: sku,
  iapProduct: fiyat
    ? {
        displayPrice: fiyat,
        subscriptionOfferDetailsAndroid: [
          {
            basePlanId: 'b',
            offerTags: [],
            offerToken: 't',
            pricingPhases: {
              pricingPhaseList: [
                ...(deneme ? [{ billingCycleCount: 1, billingPeriod: 'P1W', formattedPrice: 'Free', priceAmountMicros: '0', priceCurrencyCode: 'USD', recurrenceMode: 2 }] : []),
                { billingCycleCount: 0, billingPeriod: 'P1M', formattedPrice: fiyat, priceAmountMicros: '1', priceCurrencyCode: 'USD', recurrenceMode: 1 },
              ],
            },
          },
        ],
      }
    : null,
});

const cizilenler: K[] = [];
const istemciler: QueryClient[] = [];
/** Ağaç + sorgular yerleşene dek (react-query zinciri birkaç mikro görev sürer). */
const ciz = async (el: React.ReactElement) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  istemciler.push(qc);
  let k!: K;
  await act(async () => {
    k = ReactTestRenderer.create(<QueryClientProvider client={qc}>{el}</QueryClientProvider>);
  });
  for (let i = 0; i < 3; i++) {
    await act(async () => {
      await new Promise(r => setTimeout(r, 0));
    });
  }
  cizilenler.push(k);
  return k;
};
afterEach(async () => {
  await act(async () => {
    while (cizilenler.length) cizilenler.pop()!.unmount();
  });
  while (istemciler.length) istemciler.pop()!.clear();
});
// Makine yükü (load avg yüzlerce, 2026-10-01 ölçüldü) ilk çizimi 5 sn'yi aştırabiliyor.
jest.setTimeout(60_000);

beforeEach(() => {
  mockRoute = {};
  mockIapCagrilari.length = 0;
  mockAboneCagrisi = 0;
  mockYolYurut.mockReset();
  mockIap = { isReady: true, storeProducts: {}, requestPurchase: jest.fn(), isProcessing: false, processingSku: null };
  mockAbone = {
    plans: [plan(1, 'sub.basic', '$1.99', true), plan(2, 'sub.premium', '$4.99'), plan(3, 'sub.pro'), plan(4, 'sub.ultimate', '$49.99')],
    activeSubscription: { status: 'ACTIVE', originalTransactionId: 'GPA.1', subscriptionPlan: { tierLevel: 1 } },
    loading: false,
    isProcessing: false,
    isRestoring: false,
    isReady: true,
    purchase: jest.fn(),
    restore: jest.fn(),
  };
  for (const k of Object.keys(mockServis)) delete mockServis[k];
  mockServis['topup-GOLD'] = {
    durum: 'tamam',
    veri: [
      { id: 't3', currency: 'GOLD', amount: '25000', googleProductId: 'g3' },
      { id: 't1', currency: 'GOLD', amount: '1000', googleProductId: 'g1' },
      { id: 't2', currency: 'GOLD', amount: '7500', googleProductId: 'g2' },
    ],
  };
  mockServis['topup-H2O'] = {
    durum: 'tamam',
    veri: [{ id: 'h1', currency: 'H2O', amount: '250', googleProductId: 'com.cryptohighway.h2o_tier_1' }],
  };
  mockServis.h2o = { semsiye: true, modul: false } as never;
  mockServis.katalog = {
    durum: 'tamam',
    veri: [
      { key: 'genesis_founder', googleProductId: 'pack.founder.g', name: 'Genesis Pack', description: null, gold: 10000, itemsJson: [], owned: false },
      { key: 'starter_499', googleProductId: 'pack.starter.google', name: 'Starter Pack', description: null, gold: 0, itemsJson: [], owned: false },
      { key: 'season_2__premium_pass', googleProductId: 'pass.s2.g', name: 'Season 2 Pass', description: 'Access', gold: 0, itemsJson: [], owned: false },
      { key: 'noplay', googleProductId: '', name: 'No Play', description: null, gold: 0, itemsJson: [], owned: false },
    ],
  };
  mockServis.kurucu = { durum: 'tamam', veri: { available: false, serverNow: '2026-10-01T00:00:00.000Z' } };
});

describe('sekmeler ve tek dinleyici', () => {
  it('varsayılan abonelik; parametre sekmeyi seçer; açık sekmenin DIŞINDAKİ para kancası bağlanmaz', async () => {
    let k = await ciz(<MagazaEkrani />);
    expect(varMi(k, 'magaza-abonelik')).toBe(true);
    expect(mockAboneCagrisi).toBeGreaterThan(0);
    expect(mockIapCagrilari).toHaveLength(0);
    await act(async () => cizilenler.pop()!.unmount());

    mockAboneCagrisi = 0;
    mockRoute = { params: { sekme: 'gold' } };
    k = await ciz(<MagazaEkrani />);
    expect(varMi(k, 'magaza-gold')).toBe(true);
    expect(mockAboneCagrisi).toBe(0);
    expect(mockIapCagrilari.length).toBeGreaterThan(0);
    await bas(k, 'magaza-sekme-packs');
    expect(varMi(k, 'magaza-paketler')).toBe(true);
    expect(varMi(k, 'magaza-gold')).toBe(false);
  });
  it('dipnot sekmeye göre: abonelikte yenileme, öbürlerinde tek seferlik', async () => {
    const k = await ciz(<MagazaEkrani />);
    expect(metin(bul(k, 'magaza-dipnot'))).toMatch(/Auto-renew/);
    await bas(k, 'magaza-sekme-gold');
    expect(metin(bul(k, 'magaza-dipnot'))).toMatch(/One-time purchase/);
  });
  it('ekonomi sözleşmesi vitrinde; ⓘ rehberi açar; Terms/Privacy yolları', async () => {
    const k = await ciz(<MagazaEkrani />);
    expect(metin(bul(k, 'magaza-ekonomi-sozlesmesi'))).toMatch(/Virtual \$/);
    await bas(k, 'magaza-rehber-ac');
    expect(bul(k, 'magaza-rehber')).toBeTruthy();
    await bas(k, 'magaza-kosullar');
    await bas(k, 'magaza-gizlilik');
    expect(mockYolYurut.mock.calls.map(c => c[0])).toEqual(['termsOfUse', 'privacyPolicy']);
  });
});

describe('abonelik sekmesi', () => {
  it('aktif kademe "Active" ve kapalı; sıradaki basamak işaretli; fiyatlı kart A-4 purchase(storeProductId) çağırır', async () => {
    const k = await ciz(<MagazaEkrani />);
    expect(kapaliMi(k, 'magaza-kademe-basic-dugme')).toBe(true);
    expect(varMi(k, 'magaza-kademe-premium-siradaki')).toBe(true);
    expect(varMi(k, 'magaza-kademe-pro-siradaki')).toBe(false);
    expect(metin(bul(k, 'magaza-kademe-premium-dugme'))).toBe('Subscribe — $4.99/mo');
    await bas(k, 'magaza-kademe-premium-dugme');
    expect(mockAbone.purchase).toHaveBeenCalledWith('sp2');
  });
  it('Play fiyatı yoksa düğme KAPALI + neden satırı (uydurma fiyat yok)', async () => {
    const k = await ciz(<MagazaEkrani />);
    expect(kapaliMi(k, 'magaza-kademe-pro-dugme')).toBe(true);
    expect(metin(bul(k, 'magaza-kademe-pro-dugme'))).toBe('Subscribe');
    expect(varMi(k, 'magaza-kademe-pro-hazir-degil')).toBe(true);
  });
  it('deneme satırı yalnız ücretsiz fazlı teklifte ve abone olmayana', async () => {
    mockAbone.activeSubscription = null;
    const k = await ciz(<MagazaEkrani />);
    expect(metin(bul(k, 'magaza-kademe-basic-deneme'))).toBe('7 days free · then $1.99/mo · auto-renews · cancel in Settings');
    expect(varMi(k, 'magaza-kademe-premium-deneme')).toBe(false);
  });
  it('hediye şeridi envanteri okur: sahip olunan işaretli, yeni sayısı doğru', async () => {
    const k = await ciz(<MagazaEkrani />);
    expect(varMi(k, 'magaza-kademe-basic-serit-ITM_001-sahip')).toBe(true);
    expect(varMi(k, 'magaza-kademe-basic-serit-REFINEMENT_BOOST_SCROLL')).toBe(true);
  });
  it('geri yükle A-4 restore()u çağırır', async () => {
    const k = await ciz(<MagazaEkrani />);
    await bas(k, 'magaza-abonelik-geri-yukle');
    expect(mockAbone.restore).toHaveBeenCalled();
  });
});

describe('gold sekmesi + H2O', () => {
  const goldAc = async () => {
    mockRoute = { params: { sekme: 'gold' } };
    return ciz(<MagazaEkrani />);
  };
  it('TR: Gold adedi TR ayraçla (KARAR 52 i, R-K6b)', async () => {
    const i18n = jest.requireMock('i18next') as { language: string };
    i18n.language = 'tr';
    try {
      mockIap.storeProducts = { g1: { displayPrice: '$0.99', price: 0.99 }, g2: { displayPrice: '$4.99', price: 4.99 }, g3: { displayPrice: '$9.99', price: 9.99 } };
      const k = await goldAc();
      const metinler = [0, 1, 2].map(j => metin(bul(k, `magaza-gold-${j}`)));
      expect(metinler[0]).toContain('1.000 GOLD');
      expect(metinler[2]).toContain('25.000 GOLD');
      expect(metinler.join(' ')).not.toMatch(/\d,\d{3} GOLD/);
    } finally {
      i18n.language = 'en';
    }
  });
  it('kademeler miktar sırasıyla Pouch/Chest/Vault; fiyat Play\'den; dokunuş A-4 requestPurchase(googleId)', async () => {
    mockIap.storeProducts = { g1: { displayPrice: '$0.99', price: 0.99 }, g2: { displayPrice: '$4.99', price: 4.99 }, g3: { displayPrice: '$9.99', price: 9.99 } };
    const k = await goldAc();
    expect([0, 1, 2].map(i => metin(bul(k, `magaza-gold-${i}`)))).toEqual([
      // önde sikkenin "G"si (iOS: yığın GOLD sikkesidir, '$' değil)
      expect.stringMatching(/^GGold Pouch1,000 GOLD≈ 44 reforge levels from \+0\$0\.99$/),
      expect.stringMatching(/^GGold Chest7,500 GOLD≈ 122 reforge levels from \+0\$4\.99$/),
      expect.stringMatching(/^GGold Vault25,000 GOLD≈ 223 reforge levels from \+0\$9\.99BEST RATE$/),
    ]);
    expect(varMi(k, 'magaza-gold-2-en-iyi')).toBe(true);
    expect(varMi(k, 'magaza-gold-0-en-iyi')).toBe(false);
    await bas(k, 'magaza-gold-0-dugme');
    expect(mockIap.requestPurchase).toHaveBeenCalledWith('g1');
    const son = mockIapCagrilari[mockIapCagrilari.length - 1];
    expect(son.backendItems).toEqual([
      { id: 't1', googleProductId: 'g1', currency: 'GOLD' },
      { id: 't2', googleProductId: 'g2', currency: 'GOLD' },
      { id: 't3', googleProductId: 'g3', currency: 'GOLD' },
    ]);
  });
  it('fiyat gelmeyen satır kapalı + neden; o zaman BEST RATE de yok', async () => {
    mockIap.storeProducts = { g1: { displayPrice: '$0.99', price: 0.99 } };
    const k = await goldAc();
    expect(kapaliMi(k, 'magaza-gold-1-dugme')).toBe(true);
    expect(varMi(k, 'magaza-gold-1-hazir-degil')).toBe(true);
    expect(k.root.findAll(n => /en-iyi$/.test(n.props.testID ?? '')).length).toBe(0);
  });
  it('H2O KAPALI (modül bayrağı kapalı): düğme yok, Play ürünü istenmez, "kapalı" denir', async () => {
    const k = await goldAc();
    expect(varMi(k, 'magaza-h2o-0')).toBe(false);
    expect(metin(bul(k, 'magaza-h2o-durum'))).toBe('NOT OPEN ON THIS SERVER');
    for (const c of mockIapCagrilari) expect(c.productIds).not.toContain('com.cryptohighway.h2o_tier_1');
  });
  it('H2O AÇIK: kademe satırı çizilir, TOPUP gövdesine H2O girer, dokunuş requestPurchase', async () => {
    mockServis.h2o = { semsiye: true, modul: true } as never;
    mockIap.storeProducts = { 'com.cryptohighway.h2o_tier_1': { displayPrice: '$0.99' } };
    const k = await goldAc();
    expect(metin(bul(k, 'magaza-h2o-0'))).toMatch(/^250 H2O/);
    const son = mockIapCagrilari[mockIapCagrilari.length - 1];
    expect(son.productIds).toContain('com.cryptohighway.h2o_tier_1');
    expect(son.backendItems).toContainEqual({ id: 'h1', googleProductId: 'com.cryptohighway.h2o_tier_1', currency: 'H2O' });
    await bas(k, 'magaza-h2o-0-dugme');
    expect(mockIap.requestPurchase).toHaveBeenCalledWith('com.cryptohighway.h2o_tier_1');
  });
  it('H2O kapısı okunamadı (ağ) → OFFLINE, düğme yok', async () => {
    mockServis.h2o = { semsiye: null, modul: null } as never;
    const k = await goldAc();
    expect(metin(bul(k, 'magaza-h2o-durum'))).toBe('OFFLINE · NOT CONNECTED');
    expect(varMi(k, 'magaza-h2o-0')).toBe(false);
  });
  it('Gold listesi okunamadı → OFFLINE satırı (sahte kademe yok)', async () => {
    mockServis['topup-GOLD'] = { durum: 'offline' };
    const k = await goldAc();
    expect(metin(bul(k, 'magaza-gold-durum'))).toBe('OFFLINE · NOT CONNECTED');
    expect(varMi(k, 'magaza-gold-0')).toBe(false);
  });
});

describe('paket sekmesi', () => {
  const paketAc = async () => {
    mockRoute = { params: { sekme: 'packs' } };
    return ciz(<MagazaEkrani />);
  };
  it('başlangıç paketi Google ürünü sunucudan (starter_499); dinamik raf kurucu/başlangıç/Play-dışı paketi çizmez', async () => {
    mockIap.storeProducts = { 'pack.starter.google': { displayPrice: '$4.99' } };
    const k = await paketAc();
    const son = mockIapCagrilari[mockIapCagrilari.length - 1];
    expect(son.packProductIds).toEqual(['pack.starter.google', 'pass.s2.g']);
    expect(son.backendItems).toEqual([]);
    await bas(k, 'magaza-baslangic-dugme');
    expect(mockIap.requestPurchase).toHaveBeenCalledWith('pack.starter.google');
    expect(varMi(k, 'magaza-paket-season_2__premium_pass')).toBe(true);
    expect(varMi(k, 'magaza-paket-genesis_founder')).toBe(false);
    expect(varMi(k, 'magaza-paket-noplay')).toBe(false);
    expect(varMi(k, 'magaza-kurucu')).toBe(false);
  });
  it('dinamik paketin fiyatı yoksa "Connecting…" + kapalı; sunucu owned:false iken "Owned" çizilmez', async () => {
    const k = await paketAc();
    expect(kapaliMi(k, 'magaza-paket-season_2__premium_pass-dugme')).toBe(true);
    expect(metin(tus(k, 'magaza-paket-season_2__premium_pass-dugme'))).toBe('Connecting…');
    expect(varMi(k, 'magaza-paket-season_2__premium_pass-dugme-hazir-degil')).toBe(true);
    expect(k.root.findAll(n => typeof n.props.children === 'string' && /Owned/i.test(n.props.children))).toHaveLength(0);
  });
  it('sunucu owned:true (Server-3) → Starter ve raf paketi kalıcı "OWNED", fiyat yok, basılamaz (iOS starterOwned/packOwned)', async () => {
    const veri = (mockServis.katalog as O).veri as Array<Record<string, unknown>>;
    mockServis.katalog = {
      durum: 'tamam',
      veri: veri.map(p => (p.key === 'starter_499' || p.key === 'season_2__premium_pass' ? { ...p, owned: true } : p)),
    };
    mockIap.storeProducts = { 'pack.starter.google': { displayPrice: '$4.99' }, 'pass.s2.g': { displayPrice: '$9.99' } };
    const k = await paketAc();
    for (const id of ['magaza-baslangic-dugme', 'magaza-paket-season_2__premium_pass-dugme']) {
      expect(metin(tus(k, id))).toBe('OWNED');
      expect(kapaliMi(k, id)).toBe(true);
      expect(varMi(k, `${id}-hazir-degil`)).toBe(false);
    }
    expect(k.root.findAll(n => typeof n.props.children === 'string' && /\$4\.99|\$9\.99/.test(n.props.children))).toHaveLength(0);
  });
  it('yalnız owned:true olan paket "OWNED"; öteki fiyatını korur', async () => {
    const veri = (mockServis.katalog as O).veri as Array<Record<string, unknown>>;
    mockServis.katalog = { durum: 'tamam', veri: veri.map(p => (p.key === 'starter_499' ? { ...p, owned: true } : p)) };
    mockIap.storeProducts = { 'pack.starter.google': { displayPrice: '$4.99' }, 'pass.s2.g': { displayPrice: '$9.99' } };
    const k = await paketAc();
    expect(metin(tus(k, 'magaza-baslangic-dugme'))).toBe('OWNED');
    expect(metin(tus(k, 'magaza-paket-season_2__premium_pass-dugme'))).toBe('$9.99');
    expect(kapaliMi(k, 'magaza-paket-season_2__premium_pass-dugme')).toBe(false);
  });
  it('sunucu ALREADY_OWNED (alreadyOwned) → katalog yeniden okunur (Owned taze çizilsin)', async () => {
    await paketAc();
    const once = mockKatalogOkuma;
    const son = mockIapCagrilari[mockIapCagrilari.length - 1];
    await act(async () => (son.onOutcome as (o: unknown) => void)({ kind: 'alreadyOwned', productId: 'pack.starter.google' }));
    await act(async () => undefined);
    expect(mockKatalogOkuma).toBeGreaterThan(once);
  });
  it('Genesis açık: kart + sunucu saatiyle sayaç; Google ürünü katalogdan key ile', async () => {
    mockServis.kurucu = {
      durum: 'tamam',
      veri: {
        available: true,
        serverNow: new Date(Date.now()).toISOString(),
        windowEndsAt: new Date(Date.now() + 3600_000).toISOString(),
        pack: { key: 'genesis_founder', appleProductId: 'a', name: 'Genesis Pack', description: null, gold: 10000, items: [], priceUsd: 2 },
      },
    };
    mockIap.storeProducts = { 'pack.founder.g': { displayPrice: '$1.99' } };
    const k = await paketAc();
    expect(metin(bul(k, 'magaza-kurucu-sayac'))).toMatch(/^ENDS IN 0[01]:[0-5]\d:[0-5]\d$/);
    expect(metin(bul(k, 'magaza-kurucu-dugme'))).toBe('$1.99');
    await bas(k, 'magaza-kurucu-dugme');
    expect(mockIap.requestPurchase).toHaveBeenCalledWith('pack.founder.g');
  });
});

describe('üyelik durumu', () => {
  it('aktif ücretli abonelik: yenileme açıkken "Renews"; yönet düğmesi var', async () => {
    mockAktifAbonelik.mockResolvedValue({
      status: 'ACTIVE', originalTransactionId: 'GPA.1', isAutoRenewing: true, expiresAt: '2026-11-01T00:00:00.000Z',
      subscriptionPlan: { name: 'Premium', tierLevel: 2 },
    });
    const k = await ciz(<AbonelikDurumuEkrani />);
    expect(metin(bul(k, 'abonelik-durumu-tarih'))).toMatch(/^Renews/);
    expect(varMi(k, 'abonelik-durumu-yonet')).toBe(true);
  });
  it('erken destekçi: tarih/yenileme yerine ömür boyu açıklaması', async () => {
    mockAktifAbonelik.mockResolvedValue({
      status: 'ACTIVE', originalTransactionId: null, isAutoRenewing: false, expiresAt: null,
      subscriptionPlan: { name: 'Basic', tierLevel: 1 },
    });
    const k = await ciz(<AbonelikDurumuEkrani />);
    expect(varMi(k, 'abonelik-durumu-omur')).toBe(true);
    expect(varMi(k, 'abonelik-durumu-yonet')).toBe(false);
  });
  it('abonelik yok: planlar düğmesi mağazanın abonelik yoluna gider', async () => {
    mockAktifAbonelik.mockResolvedValue(null);
    const k = await ciz(<AbonelikDurumuEkrani />);
    await bas(k, 'abonelik-durumu-planlar');
    expect(mockYolYurut.mock.calls[0][0]).toBe('purchaseSubscriptions');
  });
});
