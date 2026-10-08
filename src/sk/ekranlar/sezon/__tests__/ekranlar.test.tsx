/**
 * A-19 · ekran ağaçları — gerçek ekranlar + gerçek native-stack; YALNIZ ağ
 * katmanı (`apiClient`) ve iki veri kancası (kervan listesi, profil) yer
 * tutucu. Cevaplar Server `origin/sk` servislerinin döndürdüğü BİÇİMDE
 * (sözleşme testi alan kümelerini ayrıca kilitler); değerler test girdisidir,
 * uygulamaya gömülü değildir.
 *
 * Ölçülen: karanlık/mühürlü hâller · çözülemeyen cevapta veri uydurulmaması ·
 * Highway Pass içerik bölümleri, düğüm durumları, toplama ve sessiz-200 dalı ·
 * premium kapısı · takvim rafları + convergence + koşan-yok kapısı · detay
 * kayıt, son sonuç, sıralama, paket rafının Play kimliği çözümü · VIP merdiveni,
 * perk kapısı, zirve, kademe atlama duyurusu.
 */
import React from 'react';
import { Alert, Text, View } from 'react-native';

const mockGet = jest.fn();
const mockPost = jest.fn();
jest.mock('../../../../services/apiClient', () => ({
  ...jest.requireActual('../../../../services/apiClient'),
  apiClient: { get: (...a: unknown[]) => mockGet(...a), post: (...a: unknown[]) => mockPost(...a) },
}));
const mockKervan = { data: undefined as unknown, hasNextPage: false, isFetchingNextPage: false, fetchNextPage: jest.fn() };
jest.mock('../../../../hook/terminal/terminal.hook', () => ({
  useCaravanItems: () => mockKervan,
  usePurchase: () => ({ mutateAsync: jest.fn() }),
}));
jest.mock('../../../../hook/profile/profile.hook', () => ({ useProfile: () => ({ data: { avatarUrl: null } }) }));

import ReactTestRenderer, { act } from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import i18next from 'i18next';
import { NavigationContainer, useRoute } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { rotalar } from '../rotalar';
import { sezonDepolariniSifirla } from '../depo';
import { useSezonDuyurusu } from '../kutlama';
import { useFlagsStore } from '../../../../store/flagsStore';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { useGeriBildirimAyari } from '../../../fx/ayar';

const tetik = ReactNativeHapticFeedback.trigger as jest.Mock;

// ── Sunucu biçiminde cevaplar ───────────────────────────────────────────

const ok = (data: unknown) => Promise.resolve({ data, error: undefined });
const hata = () => Promise.resolve({ data: undefined, error: { status: 503, message: 'down' } });

const EV = {
  available: true,
  rewardEligible: true,
  pendingArchives: [{ id: 'a0', code: 'S0', title: 'HIGHWAY PASS — SEASON 0', endsAt: '2026-08-31T00:00:00.000Z', claimableCount: 2 }],
  dailyQuota: [
    { metric: 'LOGIN', xp: 100, dailyCap: 1, used: 1, remaining: 0 },
    { metric: 'OMEGATSU_COMPLETE', xp: 20, dailyCap: 50, used: 4, remaining: 46 },
    { metric: 'FIGHTARENA_BOUT', xp: 25, dailyCap: 10, used: 0, remaining: 10 },
  ],
  doubleYield: false,
  season: {
    code: 'S1',
    title: 'HIGHWAY PASS — SEASON 1',
    endsAt: new Date(Date.now() + 20 * 86400_000).toISOString(),
    maxTier: 10,
    xpPerTier: 1000,
    hasPremium: true,
    premiumPurchasable: true,
    archived: false,
  },
  progress: { xp: 3390, tier: 3, premium: false, xpIntoTier: 390, xpForNextTier: 1000 },
  tiers: [
    { tier: 1, track: 'FREE', deltaGold: 50, items: [], label: null, claimed: true, claimable: false },
    { tier: 1, track: 'PREMIUM', deltaGold: 500, items: [], label: null, claimed: false, claimable: false },
    { tier: 3, track: 'FREE', deltaGold: 1500, items: [], label: null, claimed: false, claimable: true },
    { tier: 5, track: 'FREE', deltaGold: 0, items: [{ itemCode: 'ITM_101', quantity: 1 }], label: 'BLADE', claimed: false, claimable: false },
  ],
};

const SIMDI = Date.now();
const iso = (ms: number) => new Date(SIMDI + ms).toISOString();
const ozet = (o: Record<string, unknown>) => ({
  theme: null,
  type: 'LFA_TOURNAMENT',
  status: 'ACTIVE',
  startsAt: iso(-86400_000),
  endsAt: iso(2 * 86400_000),
  hasScore: true,
  enrolled: false,
  score: 0,
  ...o,
});

const VIP = {
  available: true,
  tier: 2,
  tierName: 'Silver',
  lifetimePoints: 0,
  frameMotif: 'paragon',
  color: '8B5CF6',
  monthlyStipendGold: 0,
  activePerksEnabled: false,
  nextTier: { tier: 3, name: 'Gold', pointsNeeded: 15000 },
  pointsIntoTier: 0,
  pointsForNextTier: 15000,
  tiers: [
    { tier: 1, name: 'Bronze', minPoints: 0, frameMotif: null, color: null, monthlyStipendGold: 0 },
    { tier: 2, name: 'Silver', minPoints: 5000, frameMotif: 'paragon', color: '8B5CF6', monthlyStipendGold: 0 },
    { tier: 3, name: 'Gold', minPoints: 20000, frameMotif: 'ancient', color: 'F59E0B', monthlyStipendGold: 2500 },
  ],
};

type Yanit = Record<string, () => Promise<unknown>>;
const sunucu = (get: Yanit, post: Yanit = {}) => {
  mockGet.mockImplementation((yol: string) => (get[yol] ?? hata)());
  mockPost.mockImplementation((yol: string) => (post[yol] ?? hata)());
};

// ── Ağaç ────────────────────────────────────────────────────────────────

const Yigin = createNativeStackNavigator();
const Varis = () => {
  const route = useRoute();
  return (
    <View testID={`varis-${route.name}`}>
      <Text testID="varis-params">{JSON.stringify(route.params ?? {})}</Text>
    </View>
  );
};

let son: ReactTestRenderer.ReactTestRenderer | undefined;
const kur = async (ilk: string, params?: object) => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(
      <NavigationContainer>
        <Yigin.Navigator initialRouteName={ilk} screenOptions={{ headerShown: false }}>
          {rotalar.ekranlar.map(e => (
            <Yigin.Screen key={e.ad} name={e.ad} component={e.component} initialParams={e.ad === ilk ? params : undefined} />
          ))}
          <Yigin.Screen name="SkBosKok" component={Varis} />
          <Yigin.Screen name="LFA" component={Varis} />
          {/* RN-2 birleşimi: kardeş dilimlerin açtığı yolların kayıtlı ekran adları (A-16 mağaza · A-20 lonca). */}
          <Yigin.Screen name="SkMagazaVitrin" component={Varis} />
          <Yigin.Screen name="SkOrderHub" component={Varis} />
        </Yigin.Navigator>
      </NavigationContainer>,
    );
  });
  await act(async () => {}); // odak efekti + ilk çekim
  son = r;
  return r;
};
const bul = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => n.props.testID === id && typeof n.type === 'string');
const var_ = (r: ReactTestRenderer.ReactTestRenderer, id: string) => bul(r, id).length > 0;
const metin = (r: ReactTestRenderer.ReactTestRenderer, id: string): string => {
  const n = bul(r, id)[0];
  const topla = (x: ReactTestRenderer.ReactTestInstance | string): string =>
    typeof x === 'string' ? x : x.children.map(topla).join('');
  return n ? topla(n) : '';
};
const tumMetin = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll(n => (n.type as unknown) === 'Text').map(n => n.children.filter(c => typeof c === 'string').join('')).join(' | ');
const bas = async (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  const n = r.root.findAll(x => x.props.testID === id && typeof x.props.onPress === 'function')[0];
  expect(n).toBeDefined();
  await act(async () => {
    n.props.onPress();
  });
  await act(async () => {});
};

beforeEach(async () => {
  jest.clearAllMocks();
  sezonDepolariniSifirla();
  useSezonDuyurusu.setState({ duyuru: undefined });
  useFlagsStore.setState({ userFlags: {}, globalFlags: {} });
  mockKervan.data = undefined;
  await AsyncStorage.clear();
});
afterEach(() => {
  act(() => son?.unmount());
  son = undefined;
});

// ═══ HIGHWAY PASS ═══════════════════════════════════════════════════════

describe('Highway Pass', () => {
  it('available:false → dürüst vaat; içerik yok', async () => {
    sunucu({ '/season/home': () => ok({ available: false, rewardEligible: true }) });
    const r = await kur('SkSezonHighwayPass');
    expect(var_(r, 'pass-vaat')).toBe(true);
    expect(var_(r, 'pass-icerik')).toBe(false);
  });

  it('çözülemeyen cevap (zorunlu alan yok) → veri uydurulmaz, vaat', async () => {
    sunucu({ '/season/home': () => ok({ ...EV, progress: { tier: 3 } }) });
    const r = await kur('SkSezonHighwayPass');
    expect(var_(r, 'pass-icerik')).toBe(false);
    expect(var_(r, 'pass-vaat')).toBe(true);
  });

  it('TR: XP çubuğu sayısı TR ayraçla (KARAR 52 i, R-K6b)', async () => {
    const i18n = i18next as unknown as { language: string };
    const onceki = i18n.language;
    i18n.language = 'tr';
    try {
      sunucu({ '/season/home': () => ok(EV) });
      const r = await kur('SkSezonHighwayPass');
      expect(metin(r, 'pass-xp-sag')).toBe('390 / 1.000 HXP');
    } finally {
      i18n.language = onceki;
    }
  });

  it('dolu ev: başlık, XP, CTA, toplu toplama, arşiv, otoban, HXP, sıradaki taş', async () => {
    sunucu({ '/season/home': () => ok(EV) });
    const r = await kur('SkSezonHighwayPass');
    expect(metin(r, 'pass-sezon-basligi')).toBe('SEASON 1');
    expect(metin(r, 'pass-xp-sol')).toBe('TIER 3');
    expect(metin(r, 'pass-xp-sag')).toBe('390 / 1,000 HXP');
    expect(var_(r, 'pass-premium-cta')).toBe(true);
    expect(var_(r, 'pass-hepsini-topla')).toBe(true);
    expect(var_(r, 'pass-arsiv')).toBe(true);
    expect(tumMetin(r)).toContain('2 rewards still waiting');
    expect(var_(r, 'pass-misafir')).toBe(false);
    // Düğümler: alındı rozeti, premium kilidi, toplanabilir.
    expect(var_(r, 'pass-dugum-1:FREE-alindi')).toBe(true);
    expect(var_(r, 'pass-dugum-1:PREMIUM-kilit')).toBe(true);
    expect(var_(r, 'pass-dugum-3:FREE')).toBe(true);
    expect(var_(r, 'pass-gise-burada')).toBe(true);
    // HXP: arena bayrağı kapalı → satır yok; LOGIN dolu → dipnot.
    expect(var_(r, 'pass-hxp-LOGIN')).toBe(true);
    expect(var_(r, 'pass-hxp-FIGHTARENA_BOUT')).toBe(false);
    expect(var_(r, 'pass-hxp-dolu')).toBe(true);
    expect(var_(r, 'pass-hxp-2x')).toBe(false);
    // Sıradaki taş: ilk alınmamış FREE (tier 3) — toplanabilir.
    expect(tumMetin(r)).toContain('READY TO CLAIM');
    expect(var_(r, 'pass-bitis')).toBe(true);
  });

  it('arena bayrağı açıkken arena satırı çizilir', async () => {
    useFlagsStore.setState({ userFlags: { FIGHTARENA_ENABLED: true } });
    sunucu({ '/season/home': () => ok(EV) });
    const r = await kur('SkSezonHighwayPass');
    expect(var_(r, 'pass-hxp-FIGHTARENA_BOUT')).toBe(true);
  });

  // iOS `HighwayPassView.guestRewardNotice` (eee94bd6): Button → `hapticFeedback()` (.light) →
  // `.presentAccountLink` "season" (KARAR 36 sheet'i). Gövde KARAR 53 (e) tek metni + LINK ACCOUNT + ›.
  it('misafir: ödül uygunluğu açık false → dokunulur uyarı → light his + hesap bağlama sheet, POST yok', async () => {
    useGeriBildirimAyari.setState({ ses: true, his: true, yuklendi: true });
    sunucu({ '/season/home': () => ok({ ...EV, rewardEligible: false }) });
    const r = await kur('SkSezonHighwayPass');
    expect(var_(r, 'pass-misafir')).toBe(true);
    expect(metin(r, 'pass-misafir')).toContain('THE CLIMB COUNTS');
    expect(metin(r, 'pass-misafir')).toContain('You can keep playing. Connect your account with Apple or Google to collect.');
    expect(metin(r, 'pass-misafir')).toContain('LINK ACCOUNT');
    expect(var_(r, 'sk-hesap-bagla')).toBe(false);
    tetik.mockClear();
    await bas(r, 'pass-misafir');
    expect(tetik.mock.calls.map(c => c[0])).toEqual(['impactLight']);
    expect(var_(r, 'sk-hesap-bagla')).toBe(true);
    expect(mockPost).not.toHaveBeenCalled();
  });

  it('KARAR 53 (d): linkRequired düğümü → POST YOK, hesap bağlama sheet açılır; Claim All çizilmez', async () => {
    const tiers = EV.tiers.map(k => (k.tier === 3 && k.track === 'FREE' ? { ...k, linkRequired: true } : { ...k, linkRequired: false }));
    sunucu({ '/season/home': () => ok({ ...EV, rewardEligible: false, premiumRewardEligible: true, tiers }) });
    const r = await kur('SkSezonHighwayPass');
    expect(var_(r, 'pass-hepsini-topla')).toBe(false);
    expect(var_(r, 'pass-misafir')).toBe(true);
    expect(tumMetin(r)).not.toContain('READY TO CLAIM');
    expect(var_(r, 'sk-hesap-bagla')).toBe(false);
    await bas(r, 'pass-dugum-3:FREE');
    expect(mockPost).not.toHaveBeenCalledWith('/season/claim', expect.anything());
    expect(var_(r, 'sk-hesap-bagla')).toBe(true);
    expect(var_(r, 'sk-hesap-bagla-google')).toBe(true);
  });

  it('eski sunucu (premiumPurchasable yok) → CTA çizilmez', async () => {
    const eski: Record<string, unknown> = { ...EV.season };
    delete eski.premiumPurchasable;
    sunucu({ '/season/home': () => ok({ ...EV, season: eski }) });
    const r = await kur('SkSezonHighwayPass');
    expect(var_(r, 'pass-premium-cta')).toBe(false);
  });

  it('toplanabilir düğüm → POST /season/claim {tier,track} → duyuru + ev yeniden çekilir', async () => {
    sunucu(
      { '/season/home': () => ok(EV) },
      { '/season/claim': () => ok({ claimed: true, tier: 3, track: 'FREE', reward: { deltaGold: 1500, items: [] } }) },
    );
    const r = await kur('SkSezonHighwayPass');
    const once = mockGet.mock.calls.filter(c => c[0] === '/season/home').length;
    await bas(r, 'pass-dugum-3:FREE');
    expect(mockPost).toHaveBeenCalledWith('/season/claim', { tier: 3, track: 'FREE' });
    expect(metin(r, 'sezon-duyuru-baslik')).toBe('Tier 3 Claimed');
    expect(mockGet.mock.calls.filter(c => c[0] === '/season/home').length).toBe(once + 1);
  });

  it('sessiz 200 (alreadyClaimed) → sebep söylenir, kutlama yok', async () => {
    sunucu({ '/season/home': () => ok(EV) }, { '/season/claim': () => ok({ claimed: false, alreadyClaimed: true }) });
    const r = await kur('SkSezonHighwayPass');
    await bas(r, 'pass-dugum-3:FREE');
    expect(metin(r, 'sezon-duyuru-baslik')).toBe('Nothing to collect');
  });

  it('toplama ağ hatası → "No answer from the Pass"', async () => {
    sunucu({ '/season/home': () => ok(EV) });
    const r = await kur('SkSezonHighwayPass');
    await bas(r, 'pass-dugum-3:FREE');
    expect(metin(r, 'sezon-duyuru-baslik')).toBe('No answer from the Pass');
  });

  it('Claim All → POST /season/claim-all; boş liste → sebep uydurulmaz', async () => {
    sunucu({ '/season/home': () => ok(EV) }, { '/season/claim-all': () => ok({ granted: [] }) });
    const r = await kur('SkSezonHighwayPass');
    await bas(r, 'pass-hepsini-topla');
    expect(mockPost).toHaveBeenCalledWith('/season/claim-all');
    expect(metin(r, 'sezon-duyuru-baslik')).toBe('Nothing to collect');
  });

  it('premium kapısı: `packs` yolu A-16 mağazasında → SkMagazaVitrin { sekme: packs }; "hazır değil" duyurusu yok (RN-2)', async () => {
    sunucu({ '/season/home': () => ok(EV) });
    const r = await kur('SkSezonHighwayPass');
    await bas(r, 'pass-premium-dugme');
    expect(var_(r, 'varis-SkBosKok')).toBe(false);
    expect(var_(r, 'varis-SkMagazaVitrin')).toBe(true);
    expect(metin(r, 'varis-params')).toBe('{"sekme":"packs"}');
    expect(metin(r, 'sezon-duyuru-baslik')).toBe('');
  });

  it('ilk görüş sessiz; kayıtlı kademe aşılınca TIER duyurusu', async () => {
    await AsyncStorage.setItem('highwaySeenTier.S1', '2');
    await AsyncStorage.setItem('highwaySeenPremium.S1', 'false');
    sunucu({ '/season/home': () => ok(EV) });
    const r = await kur('SkSezonHighwayPass');
    expect(metin(r, 'sezon-duyuru-baslik')).toBe('Tier 3 Reached');
    expect(await AsyncStorage.getItem('highwaySeenTier.S1')).toBe('3');
  });
});

// ═══ LIVE EVENTS ════════════════════════════════════════════════════════

const TAKVIM = {
  available: true,
  now: [
    ozet({ code: 'convergence', title: 'THE CONVERGENCE', type: 'COMMUNITY_GOAL', hasScore: false }),
    ozet({ code: 'lfa-cup', title: 'LFA CUP', enrolled: true, score: 1250 }),
  ],
  soon: [],
  past: [ozet({ code: 'old', title: 'OLD CUP', status: 'ENDED', endsAt: iso(-3 * 86400_000) })],
};

describe('Live Events takvimi', () => {
  it('available:false → mühürlü', async () => {
    sunucu({ '/events/calendar': () => ok({ available: false }), '/season/home': () => ok({ available: false, rewardEligible: true }) });
    const r = await kur('SkSezonLiveEvents');
    expect(var_(r, 'takvim-muhurlu')).toBe(true);
  });

  it('üç raf daima basılır; boş rafın tek satırı; katılım çipi', async () => {
    sunucu({ '/events/calendar': () => ok(TAKVIM), '/season/home': () => ok(EV) });
    const r = await kur('SkSezonLiveEvents');
    ['takvim-raf-now', 'takvim-raf-soon', 'takvim-raf-past'].forEach(id => expect(var_(r, id)).toBe(true));
    expect(var_(r, 'takvim-raf-soon-bos')).toBe(true);
    expect(tumMetin(r)).toContain('ENTERED · 1.2K PTS');
    expect(var_(r, 'takvim-kosan-yok')).toBe(false);
  });

  it('convergence → Order Hub yolu: A-20 lonca ekranı SkOrderHub (RN-2; boş kök değil)', async () => {
    sunucu({ '/events/calendar': () => ok(TAKVIM), '/season/home': () => ok(EV) });
    const r = await kur('SkSezonLiveEvents');
    await bas(r, 'takvim-kart-convergence');
    expect(var_(r, 'varis-SkBosKok')).toBe(false);
    expect(var_(r, 'varis-SkOrderHub')).toBe(true);
    expect(metin(r, 'varis-params')).toBe('{}');
  });

  it('kart → SkSezonLiveEventDetail { code }', async () => {
    sunucu({
      '/events/calendar': () => ok(TAKVIM),
      '/season/home': () => ok(EV),
      '/events/lfa-cup': () => ok({ ...ozet({ code: 'lfa-cup', title: 'LFA CUP' }), goalTarget: null, rewardConfig: [], rank: null, packs: [] }),
      '/events/lfa-cup/leaderboard': () => ok({ entries: [], me: null }),
    });
    const r = await kur('SkSezonLiveEvents');
    await bas(r, 'takvim-kart-lfa-cup');
    expect(var_(r, 'sk-live-event-detail')).toBe(true);
    expect(mockGet).toHaveBeenCalledWith('/events/lfa-cup');
  });

  it('koşan yok + sezon canlı → Highway Pass kapısı; sezon kapalı → LFA', async () => {
    const bos = { available: true, now: [], soon: [], past: TAKVIM.past };
    sunucu({ '/events/calendar': () => ok(bos), '/season/home': () => ok(EV) });
    let r = await kur('SkSezonLiveEvents');
    expect(var_(r, 'takvim-kosan-yok')).toBe(true);
    expect(tumMetin(r)).toContain('Open Highway Pass');
    // A-13 kaydı: `highwayPass` yolu artık bu dilimin gerçek ekranına açılır (boş kök değil).
    await bas(r, 'takvim-kosan-yok-kapi');
    expect(var_(r, 'sk-highway-pass')).toBe(true);
    expect(var_(r, 'varis-SkBosKok')).toBe(false);
    act(() => r.unmount());
    sezonDepolariniSifirla();
    sunucu({ '/events/calendar': () => ok(bos), '/season/home': () => ok({ available: false, rewardEligible: true }) });
    r = await kur('SkSezonLiveEvents');
    await bas(r, 'takvim-kosan-yok-kapi');
    expect(var_(r, 'varis-LFA')).toBe(true);
  });
});

// ═══ LIVE EVENT DETAYI ══════════════════════════════════════════════════

describe('Live Event detayı', () => {
  it('kayıtsız ACTIVE → Enter → POST enroll → yeniden yüklenir', async () => {
    let kayitli = false;
    sunucu(
      {
        '/events/lfa-cup': () => ok({ ...ozet({ code: 'lfa-cup', title: 'LFA CUP', enrolled: kayitli }), goalTarget: null, rewardConfig: [], rank: kayitli ? 4 : null, packs: [] }),
        '/events/lfa-cup/leaderboard': () => ok({ entries: [], me: null }),
        '/events/calendar': () => ok(TAKVIM),
      },
      {
        '/events/lfa-cup/enroll': () => {
          kayitli = true;
          return ok({ enrolled: true });
        },
      },
    );
    const r = await kur('SkSezonLiveEventDetail', { code: 'lfa-cup' });
    expect(var_(r, 'detay-katil')).toBe(true);
    expect(var_(r, 'detay-siralama-bos')).toBe(true);
    await bas(r, 'detay-katil');
    expect(mockPost).toHaveBeenCalledWith('/events/lfa-cup/enroll');
    expect(var_(r, 'detay-katil')).toBe(false);
    expect(metin(r, 'detay-durus-sira')).toBe('#4');
    expect(metin(r, 'detay-durus-skor')).toBe('NOT YET');
    expect(var_(r, 'detay-skor-kaynagi')).toBe(true);
  });

  it('bitmiş + kayıtlı → son sıra ve mühürlenen Gold (ödül aralığından)', async () => {
    sunucu({
      '/events/old': () =>
        ok({
          ...ozet({ code: 'old', title: 'OLD CUP', status: 'ENDED', enrolled: true, score: 900, endsAt: iso(-86400_000) }),
          goalTarget: null,
          rewardConfig: [{ rankStart: 1, rankEnd: 3, gold: 500 }, { rankStart: 4, rankEnd: 10, gold: 100 }],
          rank: 2,
          packs: [],
        }),
      '/events/old/leaderboard': () =>
        ok({ entries: [{ rank: 1, userId: 'u1', name: 'Racer', avatarUrl: null, score: 1200, isMe: false }, { rank: 2, userId: 'me', name: 'Ben', avatarUrl: null, score: 900, isMe: true }], me: { rank: 2, score: 900 } }),
    });
    const r = await kur('SkSezonLiveEventDetail', { code: 'old' });
    expect(tumMetin(r)).toContain('FINAL — RANK #2 · +500 GOLD SETTLED');
    expect(metin(r, 'detay-zaman')).toBe('ENDED');
    expect(var_(r, 'detay-sira-1')).toBe(true);
    expect(var_(r, 'detay-sira-2')).toBe(true);
    expect(var_(r, 'detay-skor-kaynagi')).toBe(false);
    expect(tumMetin(r)).toContain('+500 Gold');
  });

  it('tek satırlı (yalnız ben) tablo → onurlu tekil satır, uydurma rakip yok', async () => {
    sunucu({
      '/events/x': () => ok({ ...ozet({ code: 'x', title: 'X', enrolled: true, score: 10 }), goalTarget: null, rewardConfig: [], rank: 1, packs: [] }),
      '/events/x/leaderboard': () => ok({ entries: [{ rank: 1, userId: 'me', name: 'Ben', avatarUrl: null, score: 10, isMe: true }], me: { rank: 1, score: 10 } }),
    });
    const r = await kur('SkSezonLiveEventDetail', { code: 'x' });
    expect(tumMetin(r)).toContain('The board is open — your score stands first');
    expect(r.root.findAll(n => typeof n.props.testID === 'string' && n.props.testID.startsWith('detay-sira-') && typeof n.type === 'string').length).toBe(1);
  });

  it('detay alınamazsa → "Event unavailable" (veri yok)', async () => {
    sunucu({});
    const r = await kur('SkSezonLiveEventDetail', { code: 'yok' });
    expect(var_(r, 'detay-yok')).toBe(true);
  });

  it('paket rafı: Play kimliği kervandan çözülür; fiyat yoksa BUY; çözülemeyen paket satın alma BAŞLATMAZ', async () => {
    const alarm = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    mockKervan.data = { pages: [{ data: [{ id: 'cv1', googleProductId: 'com.cryptohighway.event.pack1' }] }] };
    sunucu({
      '/events/x': () =>
        ok({
          ...ozet({ code: 'x', title: 'X' }),
          goalTarget: null,
          rewardConfig: [],
          rank: null,
          packs: [
            { caravanItemId: 'cv1', name: 'Arena Pack', imageUrl: null, appleProductId: 'com.cryptohighway.pack.arena', priceUsd: '4.99', priceCurrency: 'USD' },
            { caravanItemId: 'cv2', name: 'Ghost Pack', imageUrl: null, appleProductId: 'com.cryptohighway.pack.ghost', priceUsd: null, priceCurrency: null },
          ],
        }),
      '/events/x/leaderboard': () => ok({ entries: [], me: null }),
    });
    const r = await kur('SkSezonLiveEventDetail', { code: 'x' });
    expect(var_(r, 'detay-paketler')).toBe(true);
    expect(metin(r, 'detay-paket-cv1-fiyat')).toBe('BUY'); // Play fiyatı yok → sunucu sayısı basılmaz
    await bas(r, 'detay-paket-cv2');
    expect(alarm).toHaveBeenCalledWith('iap.error.title', 'iap.productMissing');
    alarm.mockRestore();
  });
});

// ═══ YAZI AİLESİ (A-7 bulgusu) ═══════════════════════════════════════════

describe('SezonYazi — aile + kesim', () => {
  const { SezonYazi } = require('../parcalar');
  const { SkTemaKapsami, aileCoz } = require('../../../tema');
  const { StyleSheet } = require('react-native');
  const stil = (tema: string, props: object) => {
    let r!: ReactTestRenderer.ReactTestRenderer;
    act(() => {
      r = ReactTestRenderer.create(
        <SkTemaKapsami tema={tema}>
          <SezonYazi renk="#FFFFFF" testID="y" {...props}>
            x
          </SezonYazi>
        </SkTemaKapsami>,
      );
    });
    const s = StyleSheet.flatten(r.root.findAll((n: ReactTestRenderer.ReactTestInstance) => n.props.testID === 'y' && (n.type as unknown) === 'Text')[0].props.style);
    act(() => r.unmount());
    return s;
  };
  it('Inter gövdeli temada ağırlık KESİMLE gelir, fontWeight verilmez', () => {
    const s = stil('pro', { boy: 12, agirlik: '900' });
    expect(s.fontFamily).toBe('Inter-Black');
    expect(s.fontWeight).toBeUndefined();
    expect(stil('pro', { boy: 12, agirlik: '700' }).fontFamily).toBe('Inter-Bold');
    expect(stil('pro', { boy: 12 }).fontFamily).toBe('Inter-Regular');
  });
  it('mono = sfMono ailesi; rol + mono rolün kesimini korur', () => {
    expect(aileCoz(stil('pro', { boy: 9, agirlik: '700', mono: true }))).toEqual({ aile: 'sfMono', agirlik: 700 });
    expect(aileCoz(stil('pro', { rol: 'bolum', mono: true }))?.aile).toBe('sfMono');
  });
});

// ═══ VIP ════════════════════════════════════════════════════════════════

describe('VIP', () => {
  it('available:false → "Sealed."', async () => {
    sunucu({ '/vip/status': () => ok({ available: false }) });
    const r = await kur('SkSezonVip');
    expect(var_(r, 'vip-muhurlu')).toBe(true);
    expect(tumMetin(r)).toContain('Sealed.');
  });

  it('taht + ömür (ZERO LAW) + merdiven + sonraki kademe + perk kapısı + guardrail', async () => {
    sunucu({ '/vip/status': () => ok(VIP) });
    const r = await kur('SkSezonVip');
    expect(metin(r, 'vip-kademe-adi')).toBe('Silver');
    expect(metin(r, 'vip-omur-puan')).toBe('NOT YET');
    expect(var_(r, 'vip-merdiven')).toBe(true);
    ['vip-basamak-1', 'vip-basamak-2', 'vip-basamak-3'].forEach(id => expect(var_(r, id)).toBe(true));
    expect(tumMetin(r)).toContain('YOU ARE HERE');
    expect(var_(r, 'vip-basamak-3-odenek')).toBe(true); // ödenekli basamak söyler
    expect(var_(r, 'vip-basamak-2-odenek')).toBe(false); // ödeneksiz susar
    expect(tumMetin(r)).toContain('NEXT: GOLD');
    expect(tumMetin(r)).toContain('15K pts to go');
    expect(var_(r, 'vip-perk-odenek')).toBe(false);
    expect(var_(r, 'vip-guardrail')).toBe(true);
    await bas(r, 'vip-uyelik');
    // RN-2: `purchaseSubscriptions` A-16 mağazasının abonelik sekmesi (boş kök değil).
    expect(var_(r, 'varis-SkBosKok')).toBe(false);
    expect(var_(r, 'varis-SkMagazaVitrin')).toBe(true);
    expect(metin(r, 'varis-params')).toBe('{"sekme":"subscriptions"}');
  });

  it('zirve kademede MAX TIER bandı; perkler aktifken üyelik kapısı yok', async () => {
    sunucu({ '/vip/status': () => ok({ ...VIP, nextTier: null, activePerksEnabled: true, monthlyStipendGold: 2500 }) });
    const r = await kur('SkSezonVip');
    expect(var_(r, 'vip-zirve')).toBe(true);
    expect(var_(r, 'vip-uyelik')).toBe(false);
    expect(tumMetin(r)).toContain('Monthly stipend: +2,500 Gold');
  });

  it('TR: aylık ödenek Gold adedi TR ayraçla (KARAR 52 i, R-K6b)', async () => {
    const i18n = i18next as unknown as { language: string };
    const onceki = i18n.language;
    i18n.language = 'tr';
    try {
      sunucu({ '/vip/status': () => ok({ ...VIP, nextTier: null, activePerksEnabled: true, monthlyStipendGold: 2500 }) });
      const r = await kur('SkSezonVip');
      expect(tumMetin(r)).toContain('+2.500');
      expect(tumMetin(r)).not.toContain('2,500');
    } finally {
      i18n.language = onceki;
    }
  });

  it('kayıtlı kademe aşılınca rank-up duyurusu; ilk okuma sessiz', async () => {
    sunucu({ '/vip/status': () => ok(VIP) });
    let r = await kur('SkSezonVip');
    expect(var_(r, 'sezon-duyuru')).toBe(false);
    expect(await AsyncStorage.getItem('vip.lastKnownTier')).toBe('2');
    act(() => r.unmount());
    sezonDepolariniSifirla();
    sunucu({ '/vip/status': () => ok({ ...VIP, tier: 3, tierName: 'Gold' }) });
    r = await kur('SkSezonVip');
    expect(metin(r, 'sezon-duyuru-baslik')).toBe('Gold Unlocked');
  });
});
