/**
 * Daily Return (b) — Blok 115, iOS ebcd7751: saf kurallar (patlama · taç · seri · altbilgi ·
 * dürtme · otomatik koşul) + durum (sayaç, defter, taç, bekleyen sunum, kapı) + tam sahne
 * (anatomi, takvim, odak kartı, alındı hâli, dönüş tuşu, patlama).
 */
import React from 'react';

type Yanit = { data?: unknown; error?: { status?: number; message?: string; code?: string } };
const mockYanitlar: Record<string, Yanit> = {};
const mockIstekler: string[] = [];
jest.mock('../../src/services/apiClient', () => ({
  ApiClient: jest.fn(),
  apiClient: {
    get: (yol: string) => {
      mockIstekler.push(`GET ${yol}`);
      return Promise.resolve(mockYanitlar[`GET ${yol}`] ?? { error: { status: 404, message: 'yok' } });
    },
    post: (yol: string) => {
      mockIstekler.push(`POST ${yol}`);
      return Promise.resolve(mockYanitlar[`POST ${yol}`] ?? { error: { status: 404, message: 'yok' } });
    },
  },
}));
const mockOnbellek: Record<string, unknown> = {};
jest.mock('../../src/providers/QueryProvider', () => ({
  queryClient: {
    invalidateQueries: jest.fn(),
    getQueryData: (k: string[]) => mockOnbellek[k.join('/')],
    prefetchQuery: jest.fn(() => Promise.resolve()),
  },
}));
const mockGit = jest.fn();
jest.mock('@react-navigation/native', () => ({ ...jest.requireActual('@react-navigation/native'), useNavigation: () => ({ navigate: mockGit }) }));
jest.mock('../../src/sk/hesap/SkHesapBaglaSheet', () => ({ SkHesapBaglaSheet: () => null }));

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import en from '../../src/localization/locales/en.json';
import tr from '../../src/localization/locales/tr.json';
import { GunlukDonusSahnesi } from '../../src/sk/ekranlar/gunlukDonus/GunlukDonusSahnesi';
import { useGunlukDonus, DEFTER_ANAHTARI } from '../../src/store/gunlukDonusStore';
import { gunlukDonusEvCoz } from '../../src/services/gunlukDonus/gunlukDonus.service';
import { useTorenKuyrugu } from '../../src/sk/ekranlar/ilerleme/durum';
import { useSezonDeposu } from '../../src/sk/ekranlar/sezon/depo';
import { useFlagsStore } from '../../src/store/flagsStore';
import { useYasal } from '../../src/sk/uyanis/yasal/yasal';
import { dTf } from '../../src/sk/ekranlar/gunlukDonus/dil';
import {
  donusHafizasi,
  kapanisMetni,
  orderYukumlulugu,
  otomatikAcilabilir,
  parcacikSayisi,
  parkurSatiri,
  passDurtmesi,
  patlamaSiddeti,
  premiumOdulAdi,
  tacKarari,
} from '../../src/sk/ekranlar/gunlukDonus/kurallar';
import type { SezonEvi } from '../../src/sk/ekranlar/sezon/tipler';

beforeAll(async () => {
  await i18next.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: false,
    resources: { en: { translation: en }, tr: { translation: tr } },
    interpolation: { escapeValue: false },
  });
});

const SAAT = Date.parse('2026-10-08T10:00:00.000Z');
const BUGUN = { dateKey: '2026-10-08', cycleDay: 3, claimable: true, claimed: false, nextClaimAt: null, rewardEligible: true };
const IZ = (day: number, state: string, items: unknown[] = [], milestone = false) => ({ day, gold: 5 + day, items, milestone, state });
const TRACK = Array.from({ length: 28 }, (_, i) => {
  const d = i + 1;
  return IZ(d, d < 3 ? 'claimed' : d === 3 ? 'next' : 'upcoming', d === 5 ? [{ itemCode: 'x', quantity: 1, level: 1 }] : [], [7, 14, 21, 28].includes(d));
});
const EV = { available: true, serverNow: '2026-10-08T10:00:00.000Z', today: BUGUN, streak: { current: 2, longest: 4 }, track: TRACK };
const ev = (today: object = {}, ek: object = {}) => gunlukDonusEvCoz({ ...EV, ...ek, today: { ...BUGUN, ...today } })!;
const SEZON = (ek: Partial<SezonEvi> = {}, sezon: object = {}, ilerleme: object = {}): SezonEvi => ({
  available: true,
  season: { code: 's1', title: 'S1', endsAt: '2026-12-01T00:00:00.000Z', maxTier: 30, xpPerTier: 100, hasPremium: true, ...sezon },
  progress: { xp: 450, tier: 4, premium: false, xpIntoTier: 50, xpForNextTier: 100, ...ilerleme },
  ...ek,
});

let agac: ReactTestRenderer.ReactTestRenderer | undefined;
beforeEach(async () => {
  for (const k of Object.keys(mockYanitlar)) delete mockYanitlar[k];
  for (const k of Object.keys(mockOnbellek)) delete mockOnbellek[k];
  mockIstekler.length = 0;
  mockGit.mockClear();
  await AsyncStorage.clear();
  useTorenKuyrugu.setState({ kuyruk: [] });
  useYasal.setState({ acik: false });
  useSezonDeposu.setState({ ev: undefined });
  useFlagsStore.setState({ kabuk: 'classic' });
  useGunlukDonus.setState({
    home: undefined,
    sahneAcik: false,
    tahsilEdiliyor: false,
    hataMesaji: undefined,
    justClaimedDay: undefined,
    claimedAt: undefined,
    hesapBaglaAcik: false,
    sonOkuma: Date.now(),
    sunucuFarki: 0,
    omurBoyuDonus: 0,
    defterTohumlu: false,
    taclananSeri: 0,
    otomatikGosterilen: '',
    bekleyenTac: undefined,
    bekleyenSunum: undefined,
    kayitlarOkundu: true,
  });
});
afterEach(() => {
  act(() => agac?.unmount());
  agac = undefined;
  jest.useRealTimers();
  i18next.changeLanguage('en');
});

const ciz = (el: React.ReactElement) => {
  act(() => {
    agac = ReactTestRenderer.create(el);
  });
  return agac!;
};
const metinler = (a: ReactTestRenderer.ReactTestRenderer) =>
  a.root.findAll(n => (n.type as unknown) === 'Text').map(n => [].concat(n.props.children).join(''));
/** Yalnız HOST düğümler (bileşen + host çift sayılmasın). */
const id = (a: ReactTestRenderer.ReactTestRenderer, t: string | RegExp) =>
  a.root.findAll(n => typeof n.type === 'string' && typeof n.props.testID === 'string' && (typeof t === 'string' ? n.props.testID === t : t.test(n.props.testID)));
const tus = (a: ReactTestRenderer.ReactTestRenderer, t: string) =>
  a.root.find(n => n.props.testID === t && n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' && (n.type as unknown) !== 'View');

// ── Saf kurallar ─────────────────────────────────────────────────────────

describe('kurallar (iOS sayıları)', () => {
  it('patlama şiddeti ve parçacık sayısı', () => {
    expect([1, 6, 7, 14, 20, 21, 27, 28].map(patlamaSiddeti)).toEqual([1, 1, 2, 2, 1, 3, 1, 4]);
    expect([1, 2, 3, 4].map(parcacikSayisi)).toEqual([38, 52, 66, 80]);
  });

  it('taç: seri 30/60/100/200/365 (bir kez) · döngü apeksi gün 28 · haftalık taç yok', () => {
    expect(tacKarari(30, 0, 2, false)).toMatchObject({ baslik: 'THE VIGIL CROWNED', alt: '30 days unbroken.', rank: 1, seriKoruma: 30 });
    expect(tacKarari(100, 60, 2, false)?.rank).toBe(2);
    expect(tacKarari(200, 100, 2, false)?.rank).toBe(2);
    expect(tacKarari(365, 200, 2, false)?.rank).toBe(3);
    expect(tacKarari(30, 30, 2, false)).toBeUndefined();
    expect(tacKarari(31, 0, 2, false)).toBeUndefined();
    expect(tacKarari(30, 30, 28, true)).toMatchObject({ baslik: 'THE CIRCLE CLOSED', rank: 0 });
    expect(tacKarari(30, 30, 28, true)?.seriKoruma).toBeUndefined();
    expect(tacKarari(5, 0, 28, false)).toBeUndefined();
    expect(tacKarari(7, 0, 7, true)).toBeUndefined();
  });

  it('parkur satırı yalnız sıfırlanan oyuncuya; defter cümlesi n ≥ 2', () => {
    expect(parkurSatiri(0, 5, 9, 28)).toBe('The streak reset. The track did not — you resume at Day 9 of 28.');
    expect(parkurSatiri(1, 5, 9, 28)).toBeUndefined();
    expect(parkurSatiri(0, 0, 9, 28)).toBeUndefined();
    expect(parkurSatiri(0, 5, 9, 0)).toBeUndefined();
    expect(donusHafizasi(1, 3, 3)).toBe('Return tomorrow. The chain continues.');
    expect(donusHafizasi(12, 3, 3)).toBe('You have answered the call 12 times.');
    expect(donusHafizasi(12, 0, 3)).toBe('You have answered the call 12 times. A break does not erase them.');
  });

  it('Order satırı: sıra sunucu dizisinin indeksi (me.rank değil); veri yoksa gizli', () => {
    const s = { available: true, orders: [{ order: 'TETSU', points: 9, members: 1, perCapita: 9 }, { order: 'TEMPEST', points: 5, members: 1, perCapita: 5 }], me: { order: 'TEMPEST', points: 5, rank: 1 } };
    expect(orderYukumlulugu(s)).toEqual({ metin: 'The STORMBORN sit #2 — they need you today.', order: 'TEMPEST' });
    expect(orderYukumlulugu({ ...s, me: { order: 'TETSU', points: 9, rank: 7 } })?.metin).toBe('The UNBROKEN hold the lead — defend it today.');
    expect(orderYukumlulugu({ ...s, available: false })).toBeUndefined();
    expect(orderYukumlulugu({ ...s, me: null })).toBeUndefined();
    expect(orderYukumlulugu({ ...s, me: { order: 'BUSHIDO', points: 0, rank: null } })).toBeUndefined();
    expect(orderYukumlulugu(undefined)).toBeUndefined();
  });

  it('kapanış metni: ≤ 48 sa ve > 0 · saat aşağı · gün yukarı', () => {
    const iso = (sn: number) => new Date(SAAT + sn * 1000).toISOString();
    expect(kapanisMetni(iso(1800), SAAT)).toBe('within the hour');
    expect(kapanisMetni(iso(5 * 3600 + 59), SAAT)).toBe('in 5h');
    expect(kapanisMetni(iso(24 * 3600 + 1), SAAT)).toBe('in 2d');
    expect(kapanisMetni(iso(48 * 3600), SAAT)).toBe('in 2d');
    expect(kapanisMetni(iso(48 * 3600 + 1), SAAT)).toBeUndefined();
    expect(kapanisMetni(iso(-5), SAAT)).toBeUndefined();
  });

  it('dürtme: kapanış > premium yakınlık (yalnız satılıyorsa) > zirve > momentum', () => {
    const kapaniyor = SEZON({}, { endsAt: new Date(SAAT + 3 * 3600 * 1000).toISOString() });
    expect(passDurtmesi(kapaniyor, SAAT)).toEqual({ ikon: 'hourglass', satir: 'Highway Pass closes in 3h — your Tier 4 rewards lock at reset.', alt: 'SEASON CLOSING' });
    const tiers = [{ tier: 5, track: 'PREMIUM', deltaGold: 40, items: [], claimed: false, claimable: false }];
    expect(passDurtmesi(SEZON({ tiers }, { premiumPurchasable: true }), SAAT)?.satir).toBe("You're 1 tier from +40 Gold on the premium lane.");
    expect(passDurtmesi(SEZON({ tiers }, { premiumPurchasable: undefined }), SAAT)?.ikon).toBe('chevron.up.circle.fill');
    expect(passDurtmesi(SEZON({ tiers }, { premiumPurchasable: true }, { premium: true }), SAAT)?.ikon).toBe('chevron.up.circle.fill');
    expect(passDurtmesi(SEZON({}, {}, { tier: 30 }), SAAT)).toEqual({ ikon: 'flag.checkered', satir: "You're at Tier 30 — the top of the Highway Pass.", alt: 'HIGHWAY PASS' });
    expect(passDurtmesi(SEZON(), SAAT)?.satir).toBe("You're Tier 4 on the Highway Pass · 50 HXP to Tier 5.");
    expect(passDurtmesi(SEZON({ available: false }), SAAT)).toBeUndefined();
    expect(passDurtmesi(SEZON({}, { maxTier: 0 }), SAAT)).toBeUndefined();
    expect(passDurtmesi(undefined, SAAT)).toBeUndefined();
    expect(premiumOdulAdi([{ ...tiers[0], deltaGold: 0, label: 'Neon Trail' }], 5)).toBe('Neon Trail');
    expect(premiumOdulAdi([{ ...tiers[0], claimed: true }], 5)).toBeUndefined();
  });

  it('otomatik açılış koşulu: available ∧ claimable ∧ eligible≠false ∧ yeni gün ∧ kapalı', () => {
    expect(otomatikAcilabilir(ev(), '', false)).toBe('2026-10-08');
    expect(otomatikAcilabilir(ev(), '2026-10-08', false)).toBeUndefined();
    expect(otomatikAcilabilir(ev(), '', true)).toBeUndefined();
    expect(otomatikAcilabilir(ev({ claimable: false }), '', false)).toBeUndefined();
    expect(otomatikAcilabilir(ev({ rewardEligible: false }), '', false)).toBeUndefined();
    expect(otomatikAcilabilir(ev({ rewardEligible: undefined }), '', false)).toBe('2026-10-08');
    expect(otomatikAcilabilir(ev({}, { available: false }), '', false)).toBeUndefined();
    expect(otomatikAcilabilir(undefined, '', false)).toBeUndefined();
  });

  it('TR: sayı eki Blok 109 kapısından · konumlu argümanlar', async () => {
    await i18next.changeLanguage('tr');
    expect(dTf('daily.claimDay', 3)).toBe("GÜN 3'Ü AL");
    expect(dTf('daily.claimDay', 2)).toBe("GÜN 2'Yİ AL");
    expect(dTf('daily.nudge.momentum', 4, 50, 5)).toBe("Highway Pass'te Kademe 4'tesin · Kademe 5'e 50 HXP.");
  });
});

// ── Durum ────────────────────────────────────────────────────────────────

const TAHSIL = (ek: object = {}) => ({
  data: { claimed: true, alreadyClaimed: false, day: 3, milestone: false, reward: { gold: 8, items: [] }, streak: { current: 3, longest: 4 }, nextCycleDay: 4, nextClaimAt: '2026-10-09T00:00:00.000Z', serverNow: '2026-10-08T10:00:00.000Z', ...ek },
});

describe('durum (iOS DailyReturnViewModel)', () => {
  it('toplama: patlama referansı + defter +1 + 1.8 sn sonra temizlik; zaten alındı sayılmaz', async () => {
    jest.useFakeTimers();
    useGunlukDonus.setState({ home: ev(), omurBoyuDonus: 7, defterTohumlu: true });
    mockYanitlar['POST /daily-return/claim'] = TAHSIL();
    await act(async () => useGunlukDonus.getState().claim());
    const d = useGunlukDonus.getState();
    expect(d.claimedAt).toBeDefined();
    expect(d.justClaimedDay).toBe(3);
    expect(d.omurBoyuDonus).toBe(8);
    expect(await AsyncStorage.getItem(DEFTER_ANAHTARI)).toBe('8');
    act(() => jest.advanceTimersByTime(1799));
    expect(useGunlukDonus.getState().claimedAt).toBeDefined();
    act(() => jest.advanceTimersByTime(2));
    expect(useGunlukDonus.getState().claimedAt).toBeUndefined();
    useGunlukDonus.setState({ home: ev() });
    mockYanitlar['POST /daily-return/claim'] = TAHSIL({ claimed: false, alreadyClaimed: true });
    await act(async () => useGunlukDonus.getState().claim());
    expect(useGunlukDonus.getState().omurBoyuDonus).toBe(8);
  });

  it('tohumsuz defter: toplama tabanı current-1, sonra +1; okuma max(current, longest) ile tohumlar', async () => {
    useGunlukDonus.setState({ home: ev() });
    mockYanitlar['POST /daily-return/claim'] = TAHSIL({ streak: { current: 6, longest: 9 } });
    await act(async () => useGunlukDonus.getState().claim());
    expect(useGunlukDonus.getState()).toMatchObject({ omurBoyuDonus: 6, defterTohumlu: true });
    useGunlukDonus.setState({ omurBoyuDonus: 0, defterTohumlu: false });
    mockYanitlar['GET /daily-return/home'] = { data: { ...EV, streak: { current: 2, longest: 11 } } };
    await act(async () => useGunlukDonus.getState().fetch());
    expect(useGunlukDonus.getState()).toMatchObject({ omurBoyuDonus: 11, defterTohumlu: true });
    // Tohum bir kez: ikinci okuma tabanı ezmez.
    mockYanitlar['GET /daily-return/home'] = { data: { ...EV, streak: { current: 30, longest: 40 } } };
    await act(async () => useGunlukDonus.getState().fetch());
    expect(useGunlukDonus.getState().omurBoyuDonus).toBe(11);
  });

  it('taç sahne KAPANINCA tören kuyruğuna (0.4 sn) ve en yüksek taçlanan yazılır', async () => {
    jest.useFakeTimers();
    useGunlukDonus.setState({ home: ev(), sahneAcik: true, defterTohumlu: true });
    mockYanitlar['POST /daily-return/claim'] = TAHSIL({ streak: { current: 30, longest: 30 } });
    await act(async () => useGunlukDonus.getState().claim());
    expect(useTorenKuyrugu.getState().kuyruk).toHaveLength(0);
    act(() => useGunlukDonus.getState().sahneyiKapat());
    expect(useGunlukDonus.getState().taclananSeri).toBe(30);
    act(() => jest.advanceTimersByTime(399));
    expect(useTorenKuyrugu.getState().kuyruk).toHaveLength(0);
    act(() => jest.advanceTimersByTime(1));
    expect(useTorenKuyrugu.getState().kuyruk[0]).toMatchObject({ baslik: 'THE VIGIL CROWNED', aciklama: '30 days unbroken.', glif: 'crown.fill', kilometreTasi: false });
    expect(await AsyncStorage.getItem('dailyReturnCrownedStreak')).toBe('30');
  });

  it('sayaç sunucu saatine göre (serverOffset); gün devrilince yeniden okur', async () => {
    mockYanitlar['GET /daily-return/home'] = { data: { ...EV, serverNow: new Date(Date.now() + 3_600_000).toISOString(), today: { ...BUGUN, nextClaimAt: new Date(Date.now() + 7_200_000).toISOString() } } };
    await act(async () => useGunlukDonus.getState().fetch());
    const kalan = useGunlukDonus.getState().kalanSaniye()!;
    expect(kalan).toBeGreaterThan(3590);
    // Sunucu saati ms ile ölçülür; yanıt ile okuma arası yuvarlama +1 sn içinde (X86).
    expect(kalan).toBeLessThanOrEqual(3601);
    mockIstekler.length = 0;
    useGunlukDonus.getState().refetchIfDayRolled();
    expect(mockIstekler).toHaveLength(0);
    useGunlukDonus.getState().refetchIfDayRolled(Date.now() + 3_600_000);
    expect(mockIstekler).toEqual(['GET /daily-return/home']);
  });

  it('ev yokken sunum isteği saklanır, okuma gelince açılır; 60 sn bayatsa düşer', async () => {
    mockYanitlar['GET /daily-return/home'] = { data: EV };
    await act(async () => useGunlukDonus.getState().sunumIste('activity_card'));
    expect(mockIstekler).toContain('GET /daily-return/home');
    expect(useGunlukDonus.getState().sahneAcik).toBe(true);
    useGunlukDonus.setState({ home: undefined, sahneAcik: false, bekleyenSunum: { kaynak: 'activity_card', an: Date.now() - 61_000 } });
    await act(async () => useGunlukDonus.getState().fetch());
    expect(useGunlukDonus.getState().sahneAcik).toBe(false);
  });

  it('otomatik sunum tören/çekmece/yasal uyarı varken açılmaz; elle sunum açılır', () => {
    useGunlukDonus.setState({ home: ev() });
    useTorenKuyrugu.setState({ kuyruk: [{ id: 'x', ust: '', baslik: '', aciklama: '', renk: { rol: 'vurgu' }, kilometreTasi: false }] });
    useGunlukDonus.getState().sunumIste('auto');
    expect(useGunlukDonus.getState().sahneAcik).toBe(false);
    useTorenKuyrugu.setState({ kuyruk: [] });
    useYasal.setState({ acik: true });
    useGunlukDonus.getState().sunumIste('auto');
    expect(useGunlukDonus.getState().sahneAcik).toBe(false);
    useGunlukDonus.getState().sunumIste('activity_card');
    expect(useGunlukDonus.getState().sahneAcik).toBe(true);
    useGunlukDonus.setState({ sahneAcik: false });
    useYasal.setState({ acik: false });
    useGunlukDonus.getState().sunumIste('auto');
    expect(useGunlukDonus.getState().sahneAcik).toBe(true);
  });
});

// ── Sahne ────────────────────────────────────────────────────────────────

describe('sahne (iOS DailyReturnSceneView)', () => {
  it('anatomi: başlık · seri · 28 gün · odak kartı · defter · şeffaflık · CLAIM', () => {
    useGunlukDonus.setState({ home: ev(), sahneAcik: true, omurBoyuDonus: 12 });
    const a = ciz(<GunlukDonusSahnesi />);
    const m = metinler(a);
    expect(m).toEqual(
      expect.arrayContaining([
        '◇  DAILY RETURN  ◇',
        "Today's Return",
        'RETURN STREAK — DAY 2',
        'BEST 4',
        'You have answered the call 12 times.',
        'All 28 rewards are shown up front. No chance, no surprises.',
        'CLAIM DAY 3',
        'DAY 3',
        '+8 GOLD',
      ]),
    );
    const sira = ['◇  DAILY RETURN  ◇', "Today's Return", 'RETURN STREAK — DAY 2', 'You have answered the call 12 times.', 'CLAIM DAY 3'].map(x => m.indexOf(x));
    expect([...sira].sort((x, y) => x - y)).toEqual(sira);
    expect(id(a, /^gunluk-donus-gun-\d+$/)).toHaveLength(28);
    // Alınmış gün %40, gün 7/14 PARAGON, 21/28 ANCIENT; eşya günü "Ng" yazmaz.
    const hucre = (g: number) => id(a, `gunluk-donus-gun-${g}`)[0];
    expect(JSON.stringify(hucre(1).props.style)).toContain('"opacity":0.4');
    expect(JSON.stringify(hucre(3).props.style)).toContain('"opacity":1');
    expect(id(a, 'kanit-cerceve-PARAGON')).toHaveLength(2);
    expect(id(a, 'kanit-cerceve-ANCIENT')).toHaveLength(2);
    expect(m).not.toContain('10g');
    expect(m).toContain('9g');
    expect(id(a, 'gunluk-donus-parkur')).toHaveLength(0);
  });

  it('seri 0: rozet yok, DAY ONE + UNMARKED; sıfırlanan oyuncuya parkur satırı', () => {
    useGunlukDonus.setState({ home: ev({}, { streak: { current: 0, longest: 0 } }), sahneAcik: true });
    let a = ciz(<GunlukDonusSahnesi />);
    expect(metinler(a)).toEqual(expect.arrayContaining(['RETURN STREAK — DAY ONE', 'BEST UNMARKED', 'Return tomorrow. The chain continues.']));
    act(() => agac?.unmount());
    useGunlukDonus.setState({ home: ev({}, { streak: { current: 0, longest: 6 } }) });
    a = ciz(<GunlukDonusSahnesi />);
    expect(metinler(a)).toContain('The streak reset. The track did not — you resume at Day 3 of 28.');
  });

  it('Order satırı önbellekte standings varsa; yoksa gizli', () => {
    mockOnbellek['lonca/orders/standings'] = { available: true, orders: [{ order: 'BUSHIDO', points: 3, members: 1, perCapita: 3 }], me: { order: 'BUSHIDO', points: 3, rank: 4 } };
    useGunlukDonus.setState({ home: ev(), sahneAcik: true });
    const a = ciz(<GunlukDonusSahnesi />);
    expect(metinler(a)).toContain('The STILL HAND hold the lead — defend it today.');
  });

  it('alındı (Classic): mühür · sayaç HH:MM:SS · dürtme yok · BACK TO THE MAT → kapanır + LFA', () => {
    const sonra = new Date(Date.now() + 2 * 3600 * 1000 + 5 * 60 * 1000 + 30_500).toISOString();
    useGunlukDonus.setState({ home: ev({ claimable: false, claimed: true, nextClaimAt: sonra }), sahneAcik: true });
    useSezonDeposu.setState({ ev: SEZON() });
    const a = ciz(<GunlukDonusSahnesi />);
    const m = metinler(a);
    expect(m).toContain('Claimed — return tomorrow');
    expect(m.find(x => /^\d{2}:\d{2}:\d{2}$/.test(x))).toMatch(/^02:05:(29|30)$/);
    expect(id(a, 'gunluk-donus-durtme')).toHaveLength(0);
    expect(m).toContain('BACK TO THE MAT');
    act(() => tus(a, 'gunluk-donus-don').props.onPress());
    expect(useGunlukDonus.getState().sahneAcik).toBe(false);
    expect(mockGit).toHaveBeenCalledWith('LFA');
  });

  it('alındı (SK + sezon verisi): dürtme + CONTINUE; dürtme → Highway Pass, CONTINUE LFA\'ya gitmez', () => {
    useFlagsStore.setState({ kabuk: 'sk' });
    useSezonDeposu.setState({ ev: SEZON() });
    useGunlukDonus.setState({ home: ev({ claimable: false, claimed: true }), sahneAcik: true });
    let a = ciz(<GunlukDonusSahnesi />);
    expect(metinler(a)).toEqual(expect.arrayContaining(['CONTINUE', 'HIGHWAY PASS', "You're Tier 4 on the Highway Pass · 50 HXP to Tier 5."]));
    act(() => tus(a, 'gunluk-donus-don').props.onPress());
    expect(mockGit).not.toHaveBeenCalled();
    act(() => agac?.unmount());
    useGunlukDonus.setState({ sahneAcik: true });
    a = ciz(<GunlukDonusSahnesi />);
    act(() => tus(a, 'gunluk-donus-durtme').props.onPress());
    expect(mockGit).toHaveBeenCalledWith('SkSezonHighwayPass');
    expect(useGunlukDonus.getState().sahneAcik).toBe(false);
  });

  it('toplama: patlama çizilir (şiddet gün 28 → 80 parçacık); referans temizlenince sökülür', async () => {
    jest.useFakeTimers();
    useGunlukDonus.setState({ home: ev({ cycleDay: 28 }), sahneAcik: true, defterTohumlu: true });
    mockYanitlar['POST /daily-return/claim'] = TAHSIL({ day: 28, milestone: true });
    const a = ciz(<GunlukDonusSahnesi />);
    expect(id(a, 'gunluk-donus-patlama')).toHaveLength(0);
    await act(async () => tus(a, 'gunluk-donus-claim').props.onPress());
    const p = id(a, 'gunluk-donus-patlama');
    expect(p).toHaveLength(1);
    act(() => p[0].props.onLayout({ nativeEvent: { layout: { width: 390, height: 800 } } }));
    expect(a.root.findAll(n => n.props.r !== undefined && n.props.animatedProps !== undefined)).toHaveLength(80);
    act(() => jest.advanceTimersByTime(1801));
    expect(id(a, 'gunluk-donus-patlama')).toHaveLength(0);
  });

  it('TR: başlık, seri, CLAIM sayı ekiyle', async () => {
    await i18next.changeLanguage('tr');
    useGunlukDonus.setState({ home: ev(), sahneAcik: true });
    const a = ciz(<GunlukDonusSahnesi />);
    expect(metinler(a)).toEqual(expect.arrayContaining(['◇  GÜNLÜK DÖNÜŞ  ◇', 'Bugünün Dönüşü', "DÖNÜŞ STREAK'İ — GÜN 2", "GÜN 3'Ü AL", 'GÜN 3']));
  });
});
