/**
 * SK › STREAK sayfası (iOS 9a1a34fe `SKStreakKoku` + `SKIlerlemeServisi` + `SKSeriCumlesi`).
 * Sahte olan YALNIZ ağ katmanı (`apiClient`) ve yan kanallar (bildirim izni, bağlama
 * sheet'i, sorgu önbelleği). Gezinme GERÇEK: NavigationContainer + native-stack, hedef
 * ekranlar boş görünüm. Ölçülen: tutma cümlesinin üç hâli + okunmadı, kapalı (404) /
 * offline hâlleri, Day N, 7 gold kutusu (formül iOS `SKSeriGold`), CLAIM akışı ve 409
 * düşüşleri, ilk adımlar penceresi (rota · TRY 5 MIN · bitti), taşlar, M0 blok sırası,
 * EN + TR metinleri.
 * 2. dilim (sk-rn-streak-2; iOS 67889f23): LAST 28 DAYS (`days`, üç hâl, 28 kapısı) ·
 * THE FIRST WEEK (`week`, `done` null → "not counted") · YOUR FIRST STEPS tam liste
 * (`all`, numaralı, ✓) · alan yoksa blok yok · bozuk gün → yanıtın tamamı okunamadı.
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
import { seriDurumuCoz, yolDurumuCoz, talepHatasiSinifla, GUN_SAYISI } from '../../src/services/skIlerleme/skIlerleme.service';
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

/** Sunucu şekli (Server `gunler.rules.ts`): eskiden yeniye, sonuncusu `claimDay`. Test verisi — ekran üretmez. */
const GUNLER = (kept: Array<boolean | null>) =>
  kept.map((k, i) => ({ day: `2026-09-${String(11 + i).padStart(2, '0')}`.replace(/2026-09-(3[1-9]|[4-9]\d)/, (_, g) => `2026-10-${String(Number(g) - 30).padStart(2, '0')}`), kept: k }));
// 10 ölçülmemiş (defter öncesi) · 17 karışık · bugün tutuldu → 12 tutuldu, 6 tutulmadı, 10 ölçülmedi.
const KEPT_28: Array<boolean | null> = [
  ...Array<null>(10).fill(null),
  true, false, true, true, false, true, true, true, false, true, false, true, true, false, true, false, true,
  true,
];
const HAFTA = [
  { day: 1, id: 'week-1', title: 'Open your first position', done: true },
  { day: 2, id: 'week-2', title: 'Reforge a card', done: false },
  { day: 3, id: 'week-3', title: 'Play one Ranked match', done: null },
  { day: 4, id: 'week-4', title: 'Collect a leaderboard reward', done: false },
];
const TAM = Array.from({ length: 15 }, (_, i) =>
  ADIM({ id: `a${i + 1}`, title: `Step ${i + 1}`, body: `Body ${i + 1}`, done: i < 4, current: i === 4 }));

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
const metin_ = (kok: ReactTestRenderer.ReactTestInstance): string =>
  kok
    .findAll(n => (n.type as unknown) === 'Text')
    .map(n => [n.props.children].flat(5).filter(c => typeof c === 'string' || typeof c === 'number').join(''))
    .join(' | ');
/** LAST 28 DAYS kutuları sırayla (`sk-streak-gun-<hâl>[-bugun]`); hâl verilirse yalnız o. */
const gunKutulari = (r: ReactTestRenderer.ReactTestRenderer, hal?: string) =>
  r.root.findAll(n => typeof n.type !== 'string' && typeof n.props.testID === 'string' &&
    /^sk-streak-gun-(tutuldu|tutulmadi|olculmedi)(-bugun)?$/.test(n.props.testID) &&
    (hal === undefined || n.props.testID.startsWith(`sk-streak-gun-${hal}`)));
const haftaSatirlari = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll(n => typeof n.type !== 'string' && /^sk-streak-hafta-(bitti|acik|olculmedi)$/.test(String(n.props.testID)));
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
  for (const id of ['sk-streak-adimlar', 'sk-streak-gold', 'sk-streak-takvim', 'sk-streak-taslar', 'sk-streak-hafta']) {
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
  expect(metin(r, 'sk-streak-adimlar')).toContain('All done. Your quests and your first week keep going from here.');
  await bas(r, 'sk-streak-adimlar-bitti-kapi');
  expect(var_(r, 'hedef-bos-kok')).toBe(true); // görevler okunmamış → dürüst KAPALI kök (A-26 kapısı)
});

test('M0 blok sırası: alev → etiket → gün → cümle → council → adımlar → gold → 28 gün → taşlar → ilk hafta → bildirim', async () => {
  mockYanitlar['GET /sk/streak'] = { data: SERI({ days: GUNLER(KEPT_28), daysSince: '2026-09-21' }) };
  mockYanitlar['GET /sk/path'] = { data: YOL_({ all: TAM, week: HAFTA }) };
  const r = await kur();
  const sira = ['sk-streak-alev', 'sk-streak-etiket', 'sk-streak-gun', 'sk-streak-cumle', 'sk-streak-council',
    'sk-streak-adimlar', 'sk-streak-gold', 'sk-streak-takvim', 'sk-streak-taslar', 'sk-streak-hafta', 'sk-streak-bildirim'];
  const hepsi = r.root.findAll(n => typeof n.type !== 'string' && sira.includes(n.props.testID)).map(n => n.props.testID as string);
  const ilk = sira.map(id => hepsi.indexOf(id));
  expect(ilk.every(i => i >= 0)).toBe(true);
  expect([...ilk].sort((a, b) => a - b)).toEqual(ilk);
  for (const b of ['streak.page', 'trial.path', 'streak.gold', 'streak.milestones', 'week.page']) {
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

// ── 2. dilim: LAST 28 DAYS · THE FIRST WEEK · tam adım listesi (yalnız sunucu alanı) ──

test('çözümleyici: days/daysSince/all/week opsiyonel; kept/done null korunur; bozuk gün → yanıtın tamamı okunamadı', () => {
  expect(GUN_SAYISI).toBe(28);
  const eski = seriDurumuCoz(SERI());
  expect(eski).toBeDefined();
  expect(eski?.days).toBeUndefined();
  expect(eski?.daysSince).toBeUndefined();
  const yeni = seriDurumuCoz(SERI({ days: GUNLER(KEPT_28), daysSince: '2026-09-21' }));
  expect(yeni?.days).toHaveLength(28);
  expect(yeni?.days?.[0]).toEqual({ day: '2026-09-11', kept: null });
  expect(yeni?.days?.[27]).toEqual({ day: '2026-10-08', kept: true });
  expect(yeni?.days?.filter(g => g.kept === false)).toHaveLength(6);
  expect(seriDurumuCoz(SERI({ days: GUNLER(KEPT_28), daysSince: null }))?.daysSince).toBeNull();
  expect(seriDurumuCoz(SERI({ days: [{ day: '2026-10-08', kept: 'yes' }] }))).toBeUndefined();
  expect(seriDurumuCoz(SERI({ days: [{ kept: true }] }))).toBeUndefined();
  expect(seriDurumuCoz(SERI({ days: 'x' }))).toBeUndefined();
  expect(seriDurumuCoz(SERI({ daysSince: 7 }))).toBeUndefined();
  const yol = yolDurumuCoz(YOL_({ all: TAM, week: HAFTA }));
  expect(yol?.all).toHaveLength(15);
  expect(yol?.week?.map(w => w.done)).toEqual([true, false, null, false]);
  expect(yolDurumuCoz(YOL_())?.all).toBeUndefined();
  expect(yolDurumuCoz(YOL_())?.week).toBeUndefined();
  expect(yolDurumuCoz(YOL_({ week: [{ day: 1, id: 'week-1', title: 'x', done: 'no' }] }))).toBeUndefined();
  expect(yolDurumuCoz(YOL_({ all: [{ id: 'x' }] }))).toBeUndefined();
});

test('LAST 28 DAYS: 7×4 kutu, üç hâl ayrı (true yanık · false sönük · null "—"), bugün çerçevesi, kapsam satırı', async () => {
  mockYanitlar['GET /sk/streak'] = { data: SERI({ days: GUNLER(KEPT_28), daysSince: '2026-09-21' }) };
  mockYanitlar['GET /sk/path'] = { data: YOL_() };
  const r = await kur();
  expect(metin(r, 'sk-streak-takvim')).toContain('LAST 28 DAYS');
  expect(gunKutulari(r)).toHaveLength(28);
  expect(gunKutulari(r, 'tutuldu')).toHaveLength(12);
  expect(gunKutulari(r, 'tutulmadi')).toHaveLength(6);
  const olculmeyen = gunKutulari(r, 'olculmedi');
  expect(olculmeyen).toHaveLength(10);
  expect(olculmeyen.every(k => metin_(k) === '—')).toBe(true);
  expect(gunKutulari(r, 'tutuldu').concat(gunKutulari(r, 'tutulmadi')).every(k => metin_(k) === '')).toBe(true);
  const bugun = gunKutulari(r).filter(k => String(k.props.testID).endsWith('-bugun'));
  expect(bugun).toHaveLength(1);
  expect(gunKutulari(r)[27]).toBe(bugun[0]);
  expect(bul(r, 'sk-streak-takvim-izgara')[0].props.accessibilityValue).toEqual({ text: '12 kept, 6 not kept, 10 not measured' });
  expect(metin(r, 'sk-streak-takvim')).toContain('The game server counts days from 2026-09-21; earlier ones show —.');
});

test('LAST 28 DAYS: hepsi ölçülmüşse kapsam satırı yok; alan yoksa / 28 değilse blok yok; kapalıysa dürüst satır', async () => {
  const hepsi = KEPT_28.map(k => (k === null ? false : k));
  mockYanitlar['GET /sk/streak'] = { data: SERI({ days: GUNLER(hepsi), daysSince: '2026-09-01' }) };
  mockYanitlar['GET /sk/path'] = { data: YOL_() };
  let r = await kur();
  expect(gunKutulari(r)).toHaveLength(28);
  expect(gunKutulari(r, 'olculmedi')).toHaveLength(0);
  expect(metin(r, 'sk-streak-takvim')).not.toContain('counts days from');
  act(() => r.unmount());

  useSkIlerleme.setState(useSkIlerleme.getInitialState(), true);
  mockYanitlar['GET /sk/streak'] = { data: SERI({ days: GUNLER(KEPT_28.slice(1)), daysSince: null }) };
  r = await kur();
  expect(metin(r, 'sk-streak-gun')).toBe('Day 3'); // yanıtın gerisi okunur
  expect(var_(r, 'sk-streak-takvim')).toBe(false);
  expect(gunKutulari(r)).toHaveLength(0);
  act(() => r.unmount());

  useSkIlerleme.setState(useSkIlerleme.getInitialState(), true);
  mockYanitlar['GET /sk/streak'] = { data: SERI() };
  r = await kur();
  expect(var_(r, 'sk-streak-takvim')).toBe(false);
});

test('THE FIRST WEEK: DAY N rozeti + sunucu başlığı; true ✓ · false sönük · null "not counted"; alan yoksa blok yok', async () => {
  mockYanitlar['GET /sk/streak'] = { data: SERI() };
  mockYanitlar['GET /sk/path'] = { data: YOL_({ week: HAFTA }) };
  let r = await kur();
  expect(metin(r, 'sk-streak-hafta')).toContain('THE FIRST WEEK');
  const satirlar = haftaSatirlari(r);
  expect(satirlar).toHaveLength(4);
  expect(metin_(satirlar[0])).toContain('DAY 1');
  expect(metin_(satirlar[0])).toContain('✓');
  expect(metin_(satirlar[0])).toContain('Open your first position');
  expect(metin_(satirlar[1])).not.toContain('✓');
  expect(metin_(satirlar[1])).not.toContain('NOT COUNTED');
  expect(metin_(satirlar[2])).toContain('Play one Ranked match');
  // `.satir` rolü iOS'ta da büyük harf (`RDLYazi.kasa`); değer iOS anahtarıyla birebir.
  expect(metin_(satirlar[2])).toContain('NOT COUNTED ON THE GAME SERVER YET');
  expect(metin_(satirlar[2])).not.toContain('✓');
  expect(satirlar.map(s => s.props.testID)).toEqual(['sk-streak-hafta-bitti', 'sk-streak-hafta-acik', 'sk-streak-hafta-olculmedi', 'sk-streak-hafta-acik']);
  act(() => r.unmount());

  useSkIlerleme.setState(useSkIlerleme.getInitialState(), true);
  mockYanitlar['GET /sk/path'] = { data: YOL_() };
  r = await kur();
  expect(var_(r, 'sk-streak-hafta')).toBe(false);
});

test('YOUR FIRST STEPS tam liste: `all` 15 satır, numaralı, biten ✓; `all` yoksa pencere; hepsi bittiyse liste + kapı; yol yoksa dürüst satır', async () => {
  mockYanitlar['GET /sk/streak'] = { data: SERI() };
  mockYanitlar['GET /sk/path'] = { data: YOL_({ all: TAM }) };
  let r = await kur();
  const satirlar = bul(r, 'sk-streak-adim');
  expect(satirlar).toHaveLength(15);
  expect(metin_(satirlar[0])).toContain('1.');
  expect(metin_(satirlar[0])).toContain('✓');
  expect(metin_(satirlar[14])).toContain('15.');
  expect(metin_(satirlar[14])).not.toContain('✓');
  expect(satirlar.filter(s => metin_(s).includes('✓'))).toHaveLength(4);
  expect(metin(r, 'sk-streak-adimlar')).toContain('4 OF 15 DONE');
  expect(var_(r, 'sk-streak-adimlar-bitti-kapi')).toBe(false);
  act(() => r.unmount());

  useSkIlerleme.setState(useSkIlerleme.getInitialState(), true);
  const bitmis = TAM.map(a => ({ ...a, done: true, current: false }));
  mockYanitlar['GET /sk/path'] = { data: YOL_({ steps: [], all: bitmis, progress: { done: 15, total: 15 } }) };
  r = await kur();
  expect(bul(r, 'sk-streak-adim')).toHaveLength(15);
  expect(metin(r, 'sk-streak-adimlar')).toContain('All done. Your quests and your first week keep going from here.');
  expect(var_(r, 'sk-streak-adimlar-bitti-kapi')).toBe(true);
  act(() => r.unmount());

  useSkIlerleme.setState(useSkIlerleme.getInitialState(), true);
  mockYanitlar['GET /sk/path'] = { data: YOL_({ steps: [], all: [], progress: { done: 0, total: 0 } }) };
  r = await kur();
  expect(metin(r, 'sk-streak-adimlar')).toContain('No step of the path is open on this server yet.');
  expect(var_(r, 'sk-streak-adimlar-bitti-kapi')).toBe(false);
});

test('TR: SON 28 GÜN · İLK HAFTA · GÜN 1 · sayılmıyor · kapsam cümlesi · ilk adımlar sayacı', async () => {
  await act(async () => { await i18next.changeLanguage('tr'); });
  mockYanitlar['GET /sk/streak'] = { data: SERI({ days: GUNLER(KEPT_28), daysSince: '2026-09-21' }) };
  mockYanitlar['GET /sk/path'] = { data: YOL_({ all: TAM, week: HAFTA }) };
  const r = await kur();
  expect(metin(r, 'sk-streak-takvim')).toContain('SON 28 GÜN');
  expect(metin(r, 'sk-streak-takvim')).toContain('Oyun sunucusu günleri 2026-09-21 tarihinden beri sayıyor; öncekiler — gösterir.');
  expect(bul(r, 'sk-streak-takvim-izgara')[0].props.accessibilityValue).toEqual({ text: '12 tutuldu, 6 tutulmadı, 10 ölçülmedi' });
  expect(metin(r, 'sk-streak-hafta')).toContain('İLK HAFTA');
  expect(metin(r, 'sk-streak-hafta')).toContain('GÜN 1');
  expect(metin(r, 'sk-streak-hafta')).toContain('OYUN SUNUCUSUNDA HENÜZ SAYILMIYOR');
  expect(metin(r, 'sk-streak-adimlar')).toContain('4 / 15 BİTTİ');
});
