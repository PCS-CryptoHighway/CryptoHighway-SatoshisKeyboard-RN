/**
 * SK › STREAK sayfası (iOS 9a1a34fe `SKStreakKoku` + `SKIlerlemeServisi` + `SKSeriCumlesi`).
 * Sahte olan YALNIZ ağ katmanı (`apiClient`) ve yan kanallar (bildirim izni, bağlama
 * sheet'i, sorgu önbelleği). Gezinme GERÇEK: NavigationContainer + native-stack, hedef
 * ekranlar boş görünüm. Ölçülen: tutma cümlesinin üç hâli + okunmadı, kapalı (404) /
 * offline hâlleri, Day N, 7 gold kutusu (formül iOS `SKSeriGold`), CLAIM akışı ve 409
 * düşüşleri, ilk adımlar penceresi (rota · TRY 5 MIN · bitti), taşlar, M0 blok sırası,
 * 28 gün / ilk hafta YOK, EN + TR metinleri.
 */
import React from 'react';
import { View } from 'react-native';

type Yanit = { data?: unknown; error?: { status?: number; message: string; code?: string } };
const mockYanitlar: Record<string, Yanit | ((govde?: unknown) => Yanit)> = {};
const mockCagrilar: Array<{ m: string; yol: string; govde?: unknown }> = [];
const mockCevap = (m: string, yol: string, govde?: unknown): Promise<Yanit> => {
  mockCagrilar.push({ m, yol, govde });
  const y = mockYanitlar[`${m} ${yol}`];
  return Promise.resolve(typeof y === 'function' ? y(govde) : y ?? { error: { status: 404, message: 'yok' } });
};
jest.mock('../../src/services/apiClient', () => ({
  ApiClient: jest.fn(),
  apiClient: {
    get: (yol: string) => mockCevap('GET', yol),
    post: (yol: string, govde?: unknown) => mockCevap('POST', yol, govde),
  },
}));
jest.mock('../../src/store/sheetStore', () => ({ SheetAPI: { open: jest.fn() } }));
const mockBayat = jest.fn();
jest.mock('../../src/providers/QueryProvider', () => ({ queryClient: { invalidateQueries: (...a: unknown[]) => mockBayat(...a) } }));
jest.mock('../../src/screens/TerminalScreen/store/terminalStore', () => ({
  useTerminalStore: Object.assign((sel: (s: unknown) => unknown) => sel({ setActiveModule: jest.fn() }), {
    getState: () => ({ setActiveModule: jest.fn() }),
  }),
}));
jest.mock('../../src/sk/hesap/SkHesapBaglaSheet', () => {
  const { View: V } = require('react-native');
  return { SkHesapBaglaSheet: ({ acik }: { acik: boolean }) => (acik ? <V testID="hesap-bagla-sheet" /> : null) };
});
let mockIzin: 'izinli' | 'reddedildi' | 'sorulmadi' = 'izinli';
jest.mock('../../src/sk/ekranlar/ayarlar/bildirimIzni', () => ({
  izinDurumu: () => Promise.resolve(mockIzin),
  sistemAyarlariniAc: jest.fn(),
}));
jest.mock('../../src/hook/profile/profile.hook', () => ({ useWallet: () => ({ data: undefined, refetch: jest.fn() }) }));
jest.mock('../../src/hook/inventory/inventory.hook', () => ({
  useUserItems: () => ({ data: undefined, hasNextPage: false, isFetchingNextPage: false, fetchNextPage: jest.fn(), refetch: jest.fn() }),
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import en from '../../src/localization/locales/en.json';
import tr from '../../src/localization/locales/tr.json';
import { rotalar, ILERLEME_ROTALARI } from '../../src/sk/ekranlar/ilerleme/rotalar';
import { seriHali, seriGold, goldPenceresi, TABAN_GOLD, ADIM_GOLD, TAVAN_GOLD } from '../../src/sk/ekranlar/ilerleme/seriCumlesi';
import { seriDurumuCoz, yolDurumuCoz, talepHatasiSinifla } from '../../src/services/skIlerleme/skIlerleme.service';
import { useSkIlerleme } from '../../src/store/skIlerlemeStore';
import { useQuestDurumu } from '../../src/store/questStore';
import { BOS_KOK_ROTASI, kayitDenetimi, skGruplari } from '../../src/sk/ekranlar/kayit';
import { YOL_TABANI, rnHedefi, bosKok } from '../../src/sk/kabuk/yol';
import { SOZLESME } from '../../src/sk/kabuk/sozlesme';

beforeAll(async () => {
  await i18next.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: false,
    resources: { en: { translation: en }, tr: { translation: tr } },
    interpolation: { escapeValue: false },
  });
});

const SERI = (o: Record<string, unknown> = {}) => ({
  currentStreak: 3,
  todayCounted: true,
  goldToday: 14,
  claimedToday: false,
  claimDay: '2026-10-08',
  milestones: [
    { day: 7, cosmeticId: 'caps-pilot-light', badgeId: 'badge-streak-7', reachedAt: null },
    { day: 30, cosmeticId: 'anim-steady-flame', badgeId: 'badge-streak-30', reachedAt: null },
    { day: 100, cosmeticId: 'frame-eternal-flame', badgeId: 'badge-streak-100', reachedAt: null },
  ],
  next: { day: 7, cosmeticId: 'caps-pilot-light', badgeId: 'badge-streak-7', daysLeft: 4 },
  serverNow: '2026-10-08T10:00:00.000Z',
  ...o,
});
const ADIM = (o: Record<string, unknown>) => ({ id: 's', title: 'T', body: 'B', route: null, done: false, current: false, replay: null, ...o });
const YOL_ = (o: Record<string, unknown> = {}) => ({
  steps: [
    ADIM({ id: 'arcade', title: 'Arcade result', body: 'If the smaller side wins…', route: '/arcade', done: true }),
    ADIM({ id: 'paragon', title: 'Trade with trial Paragon', body: 'Stop-loss…', route: '/terminal', current: true, replay: 'paragon' }),
    ADIM({ id: 'lfa', title: 'Laser Focus Again', body: 'One on one…', route: '/lfa' }),
  ],
  progress: { done: 4, total: 15 },
  serverNow: '2026-10-08T10:00:00.000Z',
  ...o,
});

const Yigin = createNativeStackNavigator();
const bos = (id: string) => () => <View testID={id} />;
let son: ReactTestRenderer.ReactTestRenderer | undefined;

const kur = async () => {
  const qc = new QueryClient();
  await act(async () => {
    son = ReactTestRenderer.create(
      <QueryClientProvider client={qc}>
        <NavigationContainer>
          <Yigin.Navigator initialRouteName={ILERLEME_ROTALARI.skStreak} screenOptions={{ headerShown: false }}>
            {rotalar.ekranlar.map(e => (
              <Yigin.Screen key={e.ad} name={e.ad} component={e.component} />
            ))}
            <Yigin.Screen name="LFA" component={bos('hedef-lfa')} />
            <Yigin.Screen name="Activity" component={bos('hedef-activity')} />
            <Yigin.Screen name={BOS_KOK_ROTASI} component={bos('hedef-bos-kok')} />
          </Yigin.Navigator>
        </NavigationContainer>
      </QueryClientProvider>,
    );
  });
  await act(async () => {
    await new Promise(r => setTimeout(r, 0));
  });
  return son!;
};
const bul = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(n => n.props.testID === id && typeof n.type !== 'string');
const var_ = (r: ReactTestRenderer.ReactTestRenderer, id: string) => bul(r, id).length > 0;
const metin = (r: ReactTestRenderer.ReactTestRenderer, id?: string): string => {
  const kok = id ? bul(r, id)[0] : r.root;
  if (!kok) return '';
  return kok
    .findAll(n => (n.type as unknown) === 'Text')
    .map(n => [n.props.children].flat(5).filter(c => typeof c === 'string' || typeof c === 'number').join(''))
    .join(' | ');
};
const bas = async (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  // Aynı testID dış bileşende de durur (SkAksiyonTusu → Pressable): basılabilen ilk düğüm.
  const d = bul(r, id).find(n => n.props.onPress || n.props.onPressIn);
  if (!d) throw new Error(`düğme yok: ${id}`);
  await act(async () => {
    (d.props.onPress ?? d.props.onPressIn)?.();
    await new Promise(res => setTimeout(res, 0));
  });
};

beforeEach(() => {
  for (const k of Object.keys(mockYanitlar)) delete mockYanitlar[k];
  mockCagrilar.length = 0;
  mockBayat.mockClear();
  mockIzin = 'izinli';
  useSkIlerleme.setState(useSkIlerleme.getInitialState(), true);
  useQuestDurumu.setState({ home: undefined, sonOkuma: Date.now() });
  i18next.changeLanguage('en');
});
afterEach(() => {
  act(() => son?.unmount());
  son = undefined;
});

// ── Çekirdek ────────────────────────────────────────────────────────────────

test('seriHali: iOS C2 vektörleri — okunmadı · tutuldu(yarının gold) · koru · başla', () => {
  expect(seriHali(undefined, undefined)).toEqual({ tur: 'okunmadi' });
  expect(seriHali(5, true)).toEqual({ tur: 'tutuldu', yarinGold: seriGold(6) });
  expect(seriHali(5, false)).toEqual({ tur: 'koru' });
  expect(seriHali(0, false)).toEqual({ tur: 'basla' });
  expect(seriHali(0, true)).toEqual({ tur: 'tutuldu', yarinGold: seriGold(1) });
  expect(seriHali(3, false)).toEqual({ tur: 'koru' });
  expect(seriHali(5, undefined)).toEqual({ tur: 'okunmadi' });
  expect(seriHali(undefined, true)).toEqual({ tur: 'okunmadi' });
});

test('seriGold = iOS SKSeriGold / Server streakGold: 10 + 2·(gün−1), tavan 60, gün ≤ 0 → 0', () => {
  expect([TABAN_GOLD, ADIM_GOLD, TAVAN_GOLD]).toEqual([10, 2, 60]);
  expect([0, -1, 1, 2, 4, 6, 25, 26, 27, 100].map(seriGold)).toEqual([0, 0, 10, 12, 16, 20, 58, 60, 60, 60]);
});

test('goldPenceresi: yedi kutu; bugün sayılmadıysa pencere bir gün geriden; dolu yalnız sayılmış günler (prototip Streak.tsx:75-77)', () => {
  const a = goldPenceresi(3, true);
  expect(a.map(k => k.gun)).toEqual([3, 4, 5, 6, 7, 8, 9]);
  expect(a.map(k => k.dolu)).toEqual([true, false, false, false, false, false, false]);
  expect(a[0].gold).toBe(14);
  const b = goldPenceresi(3, false);
  expect(b.map(k => k.gun)).toEqual([2, 3, 4, 5, 6, 7, 8]);
  expect(b.every(k => !k.dolu)).toBe(true);
  expect(goldPenceresi(0, false).map(k => k.gun)).toEqual([0, 1, 2, 3, 4, 5, 6]);
});

// ── Servis ──────────────────────────────────────────────────────────────────

test('çözümleyiciler katı: zorunlu alan eksikse yanıtın TAMAMI okunamadı (boş liste uydurulmaz)', () => {
  expect(seriDurumuCoz(SERI())).toMatchObject({ currentStreak: 3, todayCounted: true, goldToday: 14 });
  expect(seriDurumuCoz({ ...SERI(), currentStreak: undefined })).toBeUndefined();
  expect(seriDurumuCoz({ ...SERI(), milestones: [{ day: 7 }] })).toBeUndefined();
  expect(seriDurumuCoz({ ...SERI(), next: null })).toMatchObject({ next: null });
  expect(yolDurumuCoz(YOL_())?.steps).toHaveLength(3);
  expect(yolDurumuCoz({ ...YOL_(), progress: undefined })).toBeUndefined();
  expect(yolDurumuCoz({ ...YOL_(), steps: [{ id: 'x' }] })).toBeUndefined();
});

test('409 kodları → oyuncu düşüşü; 404/401 → kapalı; gerisi ulaşılamadı', () => {
  expect(talepHatasiSinifla({ status: 409, code: 'ACCOUNT_REQUIRED' })).toBe('hesapGerekli');
  expect(talepHatasiSinifla({ status: 409, code: 'CLAIM_DAY_CLOSED' })).toBe('gunKapandi');
  expect(talepHatasiSinifla({ status: 409, code: 'NOT_PLAYED_TODAY' })).toBe('oynanmadi');
  expect(talepHatasiSinifla({ status: 409, code: 'ALREADY_CLAIMED' })).toBe('zatenAlindi');
  expect(talepHatasiSinifla({ status: 404 })).toBe('kapali');
  expect(talepHatasiSinifla({ status: 401 })).toBe('kapali');
  expect(talepHatasiSinifla({ status: 500 })).toBe('ulasilamadi');
  expect(talepHatasiSinifla(undefined)).toBe('ulasilamadi');
});

// ── Kapılar ─────────────────────────────────────────────────────────────────

test('iki kapı: SK çekmece STREAK → skStreak · Pro rayı STREAK → streakHub KALIR; yol kayıtlı, taban yedeği yerinde', () => {
  const cekmece = [...SOZLESME.cekmece.skFazlasi, ...SOZLESME.cekmece.bolumler.flatMap(b => b.satirlar)].filter(c => c.ad === 'STREAK');
  expect(cekmece.map(c => c.hedef)).toEqual([{ tur: 'yol', yol: 'skStreak' }]);
  const ray = Object.values(SOZLESME.raylar).flat().filter(c => c.ad === 'STREAK');
  expect(ray.map(c => c.hedef)).toEqual([{ tur: 'yol', yol: 'streakHub' }]);
  expect(rnHedefi('skStreak')).toMatchObject({ rota: ILERLEME_ROTALARI.skStreak });
  expect(rnHedefi('streakHub')).toMatchObject({ rota: ILERLEME_ROTALARI.streakHub });
  expect(bosKok('skStreak')).toBeUndefined();
  expect((YOL_TABANI.skStreak as { bos: string }).bos.length).toBeGreaterThan(8);
  expect(kayitDenetimi(skGruplari(), YOL_TABANI)).toEqual([]);
});

// ── Ekran ───────────────────────────────────────────────────────────────────

test('bayraklar kapalı (404): dört kart dürüst "NOT OPEN ON THIS SERVER", gün "—", sayı yok', async () => {
  const r = await kur();
  expect(var_(r, 'sk-streak')).toBe(true);
  expect(metin(r, 'sk-streak-gun')).toBe('—');
  expect(metin(r, 'sk-streak-cumle')).toBe('NOT OPEN ON THIS SERVER');
  for (const id of ['sk-streak-adimlar', 'sk-streak-gold', 'sk-streak-taslar']) {
    expect(metin(r, id)).toContain('NOT OPEN ON THIS SERVER');
  }
  expect(metin(r)).not.toMatch(/Day \d/);
  expect(metin(r, 'sk-streak-bildirim')).toContain('On');
});

test('ağ yok (500): OFFLINE · NOT CONNECTED — kapalı ile karışmaz', async () => {
  mockYanitlar['GET /sk/streak'] = { error: { status: 500, message: 'x' } };
  mockYanitlar['GET /sk/path'] = { error: { status: 503, message: 'x' } };
  const r = await kur();
  expect(metin(r, 'sk-streak-cumle')).toBe('OFFLINE · NOT CONNECTED');
  expect(metin(r, 'sk-streak-adimlar')).toContain('OFFLINE · NOT CONNECTED');
});

test('hazır, bugün sayıldı: Day 3 · "Kept today…16 gold" · yedi kutu · CLAIM 14 GOLD · taşlar', async () => {
  mockYanitlar['GET /sk/streak'] = { data: SERI() };
  mockYanitlar['GET /sk/path'] = { data: YOL_() };
  const r = await kur();
  expect(metin(r, 'sk-streak-gun')).toBe('Day 3');
  expect(metin(r, 'sk-streak-cumle')).toBe("Kept today. Tomorrow's first position pays 16 gold.");
  expect(metin(r, 'sk-streak-council')).toContain("Winning isn't required. The same streak decides the council seats.");
  const kutular = bul(r, 'sk-streak-gold-kutu');
  expect(kutular).toHaveLength(7);
  expect(metin(r, 'sk-streak-gold')).toContain('DAY 3');
  expect(metin(r, 'sk-streak-gold')).toContain('DAY 9');
  expect(metin(r, 'sk-streak-gold-al')).toBe('CLAIM 14 GOLD');
  expect(metin(r, 'sk-streak-gold')).toContain('gold is off-chain');
  expect(metin(r, 'sk-streak-taslar')).toContain('Day 7');
  expect(metin(r, 'sk-streak-taslar')).toContain('4 DAYS TO GO');
  expect(metin(r, 'sk-streak-taslar')).toContain('97 DAYS TO GO');
  expect(metin(r, 'sk-streak-adimlar')).toContain('4 OF 15 DONE');
  expect(metin(r, 'sk-streak-adimlar')).toContain('TRADE WITH TRIAL PARAGON');
  expect(metin(r)).not.toMatch(/LAST 28|FIRST WEEK/);
});

test('üç hâl: koru (geri sayım) · başla · bugün alındı', async () => {
  mockYanitlar['GET /sk/streak'] = { data: SERI({ currentStreak: 2, todayCounted: false }) };
  let r = await kur();
  expect(metin(r, 'sk-streak-cumle')).toMatch(/^Open one position before .+ to keep it: \d\d:\d\d:\d\d left\.$/);
  expect(metin(r, 'sk-streak-gold')).toContain('Play once today, then claim.');
  expect(var_(r, 'sk-streak-gold-al')).toBe(false);
  act(() => r.unmount());

  useSkIlerleme.setState(useSkIlerleme.getInitialState(), true);
  mockYanitlar['GET /sk/streak'] = { data: SERI({ currentStreak: 0, todayCounted: false, milestones: [] }) };
  r = await kur();
  expect(metin(r, 'sk-streak-gun')).toBe('Day 0');
  expect(metin(r, 'sk-streak-cumle')).toBe('Open one position today to start a streak.');
  act(() => r.unmount());

  useSkIlerleme.setState(useSkIlerleme.getInitialState(), true);
  mockYanitlar['GET /sk/streak'] = { data: SERI({ claimedToday: true }) };
  r = await kur();
  expect(metin(r, 'sk-streak-gold')).toContain('CLAIMED TODAY');
  expect(var_(r, 'sk-streak-gold-al')).toBe(false);
});

test('CLAIM: POST {claimDay} → yeniden okuma + cüzdan bayat; 409 ACCOUNT_REQUIRED → ödül duvarı → bağlama sheet', async () => {
  mockYanitlar['GET /sk/streak'] = { data: SERI() };
  mockYanitlar['POST /sk/streak/claim'] = { data: { gold: 14, claimDay: '2026-10-08', currentStreak: 3, milestones: [] } };
  let r = await kur();
  mockCagrilar.length = 0;
  await bas(r, 'sk-streak-gold-al');
  expect(mockCagrilar[0]).toEqual({ m: 'POST', yol: '/sk/streak/claim', govde: { claimDay: '2026-10-08' } });
  expect(mockCagrilar.some(c => c.m === 'GET' && c.yol === '/sk/streak')).toBe(true);
  expect(mockBayat).toHaveBeenCalledWith({ queryKey: ['wallet'] });
  act(() => r.unmount());

  useSkIlerleme.setState(useSkIlerleme.getInitialState(), true);
  mockYanitlar['POST /sk/streak/claim'] = { error: { status: 409, message: 'Hesap gerekli', code: 'ACCOUNT_REQUIRED' } };
  r = await kur();
  await bas(r, 'sk-streak-gold-al');
  expect(var_(r, 'sk-odul-duvari-streak')).toBe(true);
  expect(var_(r, 'hesap-bagla-sheet')).toBe(false);
  await bas(r, 'sk-odul-duvari-streak');
  expect(var_(r, 'hesap-bagla-sheet')).toBe(true);
  act(() => r.unmount());

  useSkIlerleme.setState(useSkIlerleme.getInitialState(), true);
  mockYanitlar['POST /sk/streak/claim'] = { error: { status: 409, message: 'x', code: 'ALREADY_CLAIMED' } };
  r = await kur();
  await bas(r, 'sk-streak-gold-al');
  expect(metin(r, 'sk-streak-gold')).toContain('Already claimed today.');
});

test('ilk adımlar: rota satırı → SK yolu · TRY 5 MIN → POST /sk/trial/replay {tier} · bitti → DAILY QUESTS kapısı', async () => {
  mockYanitlar['GET /sk/streak'] = { data: SERI() };
  mockYanitlar['GET /sk/path'] = { data: YOL_() };
  mockYanitlar['POST /sk/trial/replay'] = { data: { replayDay: '2026-10-08' } };
  let r = await kur();
  expect(bul(r, 'sk-streak-adim')).toHaveLength(3);
  expect(metin(r, 'sk-streak-adim-dene')).toBe('TRY 5 MIN');
  mockCagrilar.length = 0;
  await bas(r, 'sk-streak-adim-dene');
  expect(mockCagrilar[0]).toEqual({ m: 'POST', yol: '/sk/trial/replay', govde: { tier: 'paragon' } });
  await bas(r, 'sk-streak-adim-git-lfa');
  expect(var_(r, 'hedef-lfa')).toBe(true);
  act(() => r.unmount());

  useSkIlerleme.setState(useSkIlerleme.getInitialState(), true);
  mockYanitlar['GET /sk/path'] = { data: YOL_({ steps: [], progress: { done: 15, total: 15 } }) };
  r = await kur();
  expect(metin(r, 'sk-streak-adimlar')).toContain('15 OF 15 DONE');
  expect(metin(r, 'sk-streak-adimlar')).toContain('All done. Your quests keep going from here.');
  await bas(r, 'sk-streak-adimlar-bitti-kapi');
  expect(var_(r, 'hedef-bos-kok')).toBe(true); // görevler okunmamış → dürüst KAPALI kök (A-26 kapısı)
});

test('M0 blok sırası: alev → etiket → gün → cümle → council → adımlar → gold → taşlar → bildirim', async () => {
  mockYanitlar['GET /sk/streak'] = { data: SERI() };
  mockYanitlar['GET /sk/path'] = { data: YOL_() };
  const r = await kur();
  const sira = ['sk-streak-alev', 'sk-streak-etiket', 'sk-streak-gun', 'sk-streak-cumle', 'sk-streak-council',
    'sk-streak-adimlar', 'sk-streak-gold', 'sk-streak-taslar', 'sk-streak-bildirim'];
  const hepsi = r.root.findAll(n => typeof n.type !== 'string' && sira.includes(n.props.testID)).map(n => n.props.testID as string);
  const ilk = sira.map(id => hepsi.indexOf(id));
  expect(ilk.every(i => i >= 0)).toBe(true);
  expect([...ilk].sort((a, b) => a - b)).toEqual(ilk);
  for (const b of ['streak.page', 'trial.path', 'streak.gold', 'streak.milestones']) {
    expect(var_(r, `sk-bilgi-${b}`)).toBe(true);
  }
});

test('TR: Gün 3 · Bugün tutuldu… · İLK ADIMLARIN · GÜNLÜK GOLD · KİLOMETRE TAŞLARI · BİLDİRİMLER', async () => {
  await act(async () => { await i18next.changeLanguage('tr'); });
  mockYanitlar['GET /sk/streak'] = { data: SERI() };
  mockYanitlar['GET /sk/path'] = { data: YOL_() };
  mockIzin = 'reddedildi';
  const r = await kur();
  expect(metin(r, 'sk-streak-etiket')).toContain('DAILY STREAK');
  expect(metin(r, 'sk-streak-gun')).toBe('Gün 3');
  expect(metin(r, 'sk-streak-cumle')).toBe('Bugün tutuldu. Yarının ilk pozisyonu 16 gold öder.');
  expect(metin(r, 'sk-streak-council')).toContain('Kazanmak gerekmez. Aynı Streak Konsey koltuklarını belirler.');
  expect(metin(r, 'sk-streak-adimlar')).toContain('İLK ADIMLARIN');
  expect(metin(r, 'sk-streak-adimlar')).toContain('4 / 15 BİTTİ');
  expect(metin(r, 'sk-streak-adim-dene')).toBe('5 DK DENE');
  expect(metin(r, 'sk-streak-gold')).toContain('GÜNLÜK GOLD');
  expect(metin(r, 'sk-streak-gold-al')).toBe('14 GOLD AL');
  expect(metin(r, 'sk-streak-taslar')).toContain('KİLOMETRE TAŞLARI');
  expect(metin(r, 'sk-streak-taslar')).toContain('4 GÜN KALDI');
  expect(metin(r, 'sk-streak-bildirim')).toContain('BİLDİRİMLER');
  expect(metin(r, 'sk-streak-bildirim')).toContain('Kapalı');
  expect(metin(r).toLocaleLowerCase('tr')).not.toContain('günlük seri');
});
