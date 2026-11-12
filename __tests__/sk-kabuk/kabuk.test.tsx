/**
 * A-10 · kabuk ağacı: gerçek `SkNavigator` + gerçek bottom-tabs/native-stack;
 * yalnız ağır CH kökleri ve veri hook'ları yer tutucu. Ölçülen: beş dünya,
 * üst çubuk, ray (pil + ⓘ + D7 süzgeci), bekleyen dünya, sekme geçişi, Pro
 * coin döngüsü, çekmece yalnız ☰'den (iOS nöbet Y5), kabuk anahtarı;
 * sk-kabuk2: dünya içinde açılan boş kök, Legend kökü, Pro piyasa pili,
 * çekmeceden itilen boş kök.
 */
import React from 'react';
import { View } from 'react-native';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));
const bos = (id: string) => () => <View testID={id} />;
jest.mock('../../src/screens/LFAScreen', () => bos('ch-lfa'));
jest.mock('../../src/screens/ProScreen', () => bos('ch-pro'));
// A-9: Fun/Ranked kökü artık gerçek terminal (kendi testleri `src/sk/terminal/__tests__`); burada yer tutucu.
// Blok 519: Train · Lessons kökü kendi süitinde (`src/sk/ekranlar/train/__tests__`) ölçülür.
jest.mock('../../src/sk/ekranlar/train/TrainKoku', () => ({ TrainKoku: bos('sk-train-koku') }));
jest.mock('../../src/sk/terminal/SkTerminalKoku', () => ({ SkTerminalKoku: ({ mod }: { mod: string }) => bos(`sk-terminal-${mod}`)() }));
jest.mock('../../src/screens/TerminalScreen', () => bos('ch-terminal'));
jest.mock('../../src/screens/ActivityScreen', () => bos('ch-activity'));
jest.mock('../../src/navigations/ProfileNavigator', () => bos('ch-profile'));
jest.mock('../../src/screens/LockScreen', () => () => null);
jest.mock('../../src/screens/MineRiftScreen', () => () => null);
jest.mock('../../src/screens/LimitOrderScreen', () => () => null);
jest.mock('../../src/screens/LastTransactionScreen', () => () => null);
jest.mock('../../src/screens/SwapDetailScreen', () => () => null);
jest.mock('../../src/screens/PnlAnalysis', () => () => null);
jest.mock('../../src/screens/LeaderboardScreen', () => () => null);
jest.mock('../../src/screens/MergeFallScreen', () => () => null);
jest.mock('../../src/screens/TerminalProScreen/TradePairDetailScreen', () => () => null);
jest.mock('../../src/screens/CreateOrderScreen', () => () => null);
jest.mock('../../src/screens/LFAMiniScreen', () => () => null);
jest.mock('../../src/screens/LFALaserScreen', () => () => null);
jest.mock('../../src/screens/LfaEquipmentScreen', () => () => null);
jest.mock('../../src/components/GlobalHeader', () => () => null);
jest.mock('../../src/components/UnityGameLayer', () => () => null);
jest.mock('../../src/components/Avatar', () => () => null);
jest.mock('../../src/screens/TerminalScreen/store/terminalStore', () => ({
  useTerminalStore: Object.assign((sel: (s: unknown) => unknown) => sel({ setActiveModule: jest.fn() }), {
    getState: () => ({ setActiveModule: jest.fn() }),
  }),
}));
// sk-rn-sk-streak: SK Streak sayfası ve StreakHub açılışta okur; ağ yok → bayrak kapalı (404) hâli.
jest.mock('../../src/services/apiClient', () => ({
  ApiClient: jest.fn(),
  apiClient: {
    get: () => Promise.resolve({ error: { status: 404, message: 'yok' } }),
    post: () => Promise.resolve({ error: { status: 404, message: 'yok' } }),
  },
}));
jest.mock('../../src/sk/ekranlar/ayarlar/bildirimIzni', () => ({ izinDurumu: () => Promise.resolve('izinli'), sistemAyarlariniAc: jest.fn() }));
const mockTazele = jest.fn();
let mockSeri: number | null = 0;
let mockH2o: string | null = '-';
jest.mock('../../src/sk/kabuk/ustBarOzeti', () => ({
  useUstBarOzeti: () => ({ avatarUrl: '', para: '-', gold: '-', h2o: mockH2o, seri: mockSeri, okunmamis: 3, bagli: false, cevrimici: 0 }),
  useUstBarTazele: () => mockTazele,
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import { NavigationContainer } from '@react-navigation/native';
import SkNavigator from '../../src/navigations/SkNavigator';
import { useSkDurum } from '../../src/sk/kabuk/durum';
import { useFlagsStore } from '../../src/store/flagsStore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ray } from '../../src/sk/kabuk/sozlesme';
import { cipCizilirMi, RAY_GORUNEN, RAY_HEDEF_TASMASI, RAY_YUKSEKLIGI } from '../../src/sk/kabuk/SkRaySatiri';
import { readFileSync } from 'fs';
import { join } from 'path';
import { OLCU } from '../../src/sk/kabuk/tema';
import { SkBakiyeSeridi } from '../../src/sk/kabuk/SkUstBar';
import { bosKok, YOL_TABANI } from '../../src/sk/kabuk/yol';
import { useQuestDurumu } from '../../src/store/questStore';
import { kapsulOrtuPayi } from '../../src/sk/kabuk/SkAltNavigator';
import { camHedefi } from '../../src/sk/kabuk/SkCam';

let son: ReactTestRenderer.ReactTestRenderer | undefined;
const SES_12 = '12 day streak';
const kur = async () => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(
      <NavigationContainer>
        <SkNavigator />
      </NavigationContainer>,
    );
  });
  son = r;
  return r;
};
const bul = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => n.props.testID === id && typeof n.type === 'string');
const var_ = (r: ReactTestRenderer.ReactTestRenderer, id: string) => bul(r, id).length > 0;
const bas = async (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  const n = bul(r, id)[0];
  expect(n).toBeDefined();
  await act(async () => { n.props.onClick ? n.props.onClick() : n.props.onPress?.(); });
};

afterEach(() => { act(() => son?.unmount()); son = undefined; });
beforeEach(async () => {
  // Kabuk açılışta kalıcı pilleri okur (`yukle`): önceki testin seçimi sızmasın.
  await AsyncStorage.clear();
  useSkDurum.setState({
    mod: 'fun', altPil: { train: 'lessons', keyboard: 'workshop', signal: 'signals' }, proCoin: 'BTC', proPiyasa: 'BTC', rayCipi: {}, dunya: 'terminal',
    tekrarBasis: { terminal: 0, train: 0, keyboard: 0, signal: 0, pro: 0 }, tepeye: { terminal: 0, train: 0, keyboard: 0, signal: 0, pro: 0 },
    cekmeceAcik: false, sonDunyaDegisimi: undefined, sonTekrarBasis: {},
  });
  useFlagsStore.setState({ kabuk: 'sk' });
  mockTazele.mockClear();
  mockSeri = 0;
});

test('kök: beş sekme, üst çubuk, ray, Fun terminali (A-9 kökü; sahte ekran yok)', async () => {
  const r = await kur();
  expect(var_(r, 'sk-kok')).toBe(true);
  expect(var_(r, 'sk-alt-navigator')).toBe(true);
  for (const d of ['terminal', 'train', 'keyboard', 'signal', 'pro']) expect(var_(r, `sk-sekme-${d}`)).toBe(true);
  expect(var_(r, 'sk-ust-bar')).toBe(true);
  expect(var_(r, 'sk-ray-terminal')).toBe(true);
  expect(var_(r, 'sk-pil-terminal-fun')).toBe(true);
  expect(var_(r, 'sk-pil-terminal-ranked')).toBe(true);
  expect(var_(r, 'sk-bilgi-craft.mode')).toBe(true);
  expect(var_(r, 'sk-terminal-fun')).toBe(true);
  expect(var_(r, 'sk-bekleyen-terminal-fun')).toBe(false);
  expect(var_(r, 'ch-terminal')).toBe(false);
});

test('X124-r: ray bandı 37 dp tek sabit, dokunma payı bandın altına 7 dp taşar', async () => {
  const r = await kur();
  expect(RAY_GORUNEN).toBe(37);
  expect(RAY_HEDEF_TASMASI).toBe(OLCU.hedef - 37);
  const stil = (n: { props: { style?: unknown } }) => Object.assign({}, ...[n.props.style].flat(5).filter(Boolean));
  const satir = bul(r, 'sk-ray-terminal').find(n => n.props.style);
  expect(stil(satir!).height).toBe(RAY_YUKSEKLIGI);
  const kaydirici = satir!.findAll(n => n.props.horizontal === true && n.props.style)[0];
  expect(stil(kaydirici).height).toBe(OLCU.hedef);
  expect(stil(kaydirici).marginBottom).toBe(-RAY_HEDEF_TASMASI);
  const cip = bul(r, 'sk-cip-TERMINAL')[0];
  const bant = cip.findAll(n => n.props.style && stil(n).height === RAY_GORUNEN);
  expect(bant.length).toBeGreaterThan(0);
  const kabuk = readFileSync(join(__dirname, '../../src/sk/kabuk/SkKabuk.tsx'), 'utf8');
  expect(kabuk).toMatch(/cubukBoyu = insets\.top \+ UST_BAR_YUKSEKLIGI \+ RAY_YUKSEKLIGI/);
  // Emülatör ölçümü: kırpan kap varsa taşan dokunuş Android'de hiç gelmez (pay içi y+10 px geçti, y+30 px geçmedi).
  expect(stil(satir!).overflow).toBe('visible');
  expect(kabuk).toMatch(/cam: \{[^}]*overflow: 'visible'/);
});

// ── Blok 567: SK kabuğu camı + alt pay (emülatör: içerik %64 kararıyordu, ray iOS'tan ~80 dp yukarıda) ──
type Dugum = ReactTestRenderer.ReactTestInstance;
const duz = (n: Dugum, ad = 'style') => Object.assign({}, ...[n.props[ad]].flat(5).filter(Boolean)) as Record<string, unknown>;
/** Düğümün kendisi ve atalarındaki host `paddingBottom` toplamı (kaydırma içeriği hariç). */
const ataPayi = (n: Dugum) => {
  let t = 0;
  for (let p: Dugum | null = n; p; p = p.parent) if (typeof p.type === 'string') t += Number(duz(p).paddingBottom ?? 0);
  return t;
};

test('Blok 567 A: her BlurView kırpan kapta — Android örtüsü (`drawColor`) yalnız çubuğu/kapsülü örter', async () => {
  const r = await kur();
  const zemin = bul(r, 'sk-cam-zemin')[0];
  expect(duz(zemin)).toMatchObject({ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, overflow: 'hidden' });
  // Cam kabının kendisi taşar (X124-r dokunuşu); kırpan yalnız bulanıklık katmanı.
  let kap = zemin.parent;
  while (kap && (typeof kap.type !== 'string' || kap.props.testID === 'sk-cam-zemin')) kap = kap.parent;
  expect(duz(kap!).overflow).toBe('visible');
  const bulaniklar = r.root.findAll(n => n.type === ('BlurView' as unknown));
  expect(bulaniklar.length).toBe(2); // üst cam + alt kapsül
  // Kırpan, BlurView'ın EN YAKIN host kabı olmalı (üstteki gezgin kapları ekranın tamamıdır).
  for (const b of bulaniklar) {
    let kap = b.parent;
    while (kap && typeof kap.type !== 'string') kap = kap.parent;
    expect(duz(kap!).overflow).toBe('hidden');
  }
});

/** Düğümün host ataları arasında `nativeID`i `ad` olan var mı. */
const atasi = (n: Dugum, ad: string) => {
  for (let p: Dugum | null = n.parent; p; p = p.parent) if (typeof p.type === 'string' && p.props.nativeID === ad) return true;
  return false;
};
const hedefler = (r: ReactTestRenderer.ReactTestRenderer) => r.root.findAll(n => n.type === ('BlurTarget' as unknown));
const camIcinde = (r: ReactTestRenderer.ReactTestRenderer, kapId: string) =>
  bul(r, kapId)[0].findAll(n => n.type === ('BlurView' as unknown));
const ustCam = (r: ReactTestRenderer.ReactTestRenderer) => camIcinde(r, 'sk-cam-zemin');
const kapsulCam = (r: ReactTestRenderer.ReactTestRenderer) => camIcinde(r, 'sk-alt-navigator');

test('Blok 577 A: her cam bir hedefi bulanıklaştırır — hedef var, opak zeminli ve camı İÇERMEZ (Dimezis 3)', async () => {
  const r = await kur();
  const camlar = r.root.findAll(n => n.type === ('BlurView' as unknown));
  expect(camlar.length).toBe(2);
  const adlar = new Map(hedefler(r).map(h => [h.props.nativeID as string, h]));
  for (const c of camlar) {
    const hedef = adlar.get(c.props.blurTarget);
    expect(hedef).toBeDefined();
    // Hedef camı içerirse kendi RenderNode'unu kendine çizer: cam hedefin KARDEŞİ olmalı.
    expect(atasi(c, c.props.blurTarget)).toBe(false);
    // Boş bölge pencere zemini değil, kök zemini bulanıklaşsın (4.4.1 kökü kök zemininden çiziyordu).
    expect(duz(hedef!).backgroundColor).toBe(duz(bul(r, 'sk-kok')[0]).backgroundColor);
  }
});

test('Blok 577 B: üst cam kabuğun içeriğini, kapsül etkin dünyanın sahnesini hedefler; sekme değişince kapsül izler', async () => {
  const r = await kur();
  const dunya = useSkDurum.getState().dunya;
  expect(ustCam(r).map(c => c.props.blurTarget)).toEqual([camHedefi.icerik(dunya)]);
  expect(kapsulCam(r).map(c => c.props.blurTarget)).toEqual([camHedefi.sahne(dunya)]);
  // İçerik hedefi dünya kökünü, sahne hedefi kabuğu taşır (bulanıklanan şey gerçekten arkadaki içerik).
  const kabuk = bul(r, `sk-kabuk-${dunya}`)[0];
  expect(atasi(kabuk, camHedefi.sahne(dunya))).toBe(true);
  expect(atasi(bul(r, `sk-terminal-fun`)[0], camHedefi.icerik(dunya))).toBe(true);
  await bas(r, 'sk-sekme-pro');
  expect(kapsulCam(r).map(c => c.props.blurTarget)).toEqual([camHedefi.sahne('pro')]);
  expect(atasi(bul(r, 'ch-pro')[0], camHedefi.sahne('pro'))).toBe(true);
});

test('Blok 567 B: alt pay BİR KEZ — SK kökü kapsülün arkasına uzanır, payı kaydırma içeriği verir', async () => {
  expect(kapsulOrtuPayi(0)).toBe(8 + 61 + 8);
  expect(kapsulOrtuPayi(34)).toBe(34 - 12 + 61 + 8);
  const pay = kapsulOrtuPayi(0);
  const r = await kur();
  expect(ataPayi(bul(r, 'sk-kabuk-terminal')[0])).toBe(0);
  await bas(r, 'sk-sekme-keyboard');
  await bas(r, 'sk-pil-keyboard-legend');
  const legend = bul(r, 'sk-legend-koku')[0];
  expect(ataPayi(legend)).toBe(0);
  expect(duz(legend, 'contentContainerStyle').paddingBottom).toBe(12 + pay);
});

test('Blok 567 B: Classic kökü (Dōjō, Signals, Pro) ve itilen ekran payı kaptan bir kez alır', async () => {
  const pay = kapsulOrtuPayi(0);
  const r = await kur();
  await bas(r, 'sk-sekme-train');
  await bas(r, 'sk-pil-train-dojo');
  expect(ataPayi(bul(r, 'ch-lfa')[0])).toBe(pay);
  await bas(r, 'sk-sekme-signal');
  expect(ataPayi(bul(r, 'ch-terminal')[0])).toBe(pay);
  await bas(r, 'sk-sekme-pro');
  expect(ataPayi(bul(r, 'ch-pro')[0])).toBe(pay);
  await bas(r, 'sk-sekme-terminal');
  await bas(r, 'sk-cekmece-ac');
  await bas(r, 'sk-cekmece-LFK');
  await act(async () => { await new Promise(res => setTimeout(res, 250)); });
  expect(ataPayi(bul(r, 'sk-bos-kok-lfk')[0])).toBe(pay);
});

test('X82 R1+R7: ray yüksekliği çizimle aynı, pil · çip · üst bar hedefi 44 dp', async () => {
  const r = await kur();
  // R1: sabit, satırı belirleyen hedeften türer; 30 kalsaydı cam içeriğin 23 dp'sini örterdi.
  // X124-r: görünen bant 37 (iOS RDLOlcu.rayYuksekligi), satır = bant + çizgi; dokunma yine 44.
  expect(RAY_YUKSEKLIGI).toBe(37 + 1);
  const boy = (id: string) => {
    const stil = [bul(r, id)[0].props.style].flat(5).filter(Boolean);
    return Object.assign({}, ...stil) as { height?: number; minWidth?: number };
  };
  for (const id of ['sk-pil-terminal-fun', 'sk-cip-TERMINAL', 'sk-rehber-cipi', 'sk-ust-bar-seri']) {
    expect(boy(id).height).toBe(OLCU.hedef);
    expect(boy(id).minWidth).toBe(OLCU.hedef);
  }
});

test('üst çubuk seri 0: EN "DAY ONE" · TR "İLK GÜN" — durum sözü ekranın dilinde (R-durum, iOS ZeroLaw.dayOne)', async () => {
  const yazilar = (r: ReactTestRenderer.ReactTestRenderer) =>
    bul(r, 'sk-ust-bar')[0]
      .findAll(n => (n.type as unknown) === 'Text')
      .map(n => [n.props.children].flat(5).filter(c => typeof c === 'string').join(''));
  expect(yazilar(await kur())).toContain('DAY ONE');
  const i18n = jest.requireMock('i18next') as { language: string };
  i18n.language = 'tr';
  try {
    const r = await kur();
    expect(yazilar(r)).toContain('İLK GÜN');
    expect(yazilar(r)).not.toContain('DAY ONE');
  } finally {
    i18n.language = 'en';
  }
});

test('üst çubuk seri sesi: iOS `ZeroLaw.daysVoice` (SKUstBar.swift:346) — ham sayı/söz değil, ekranın dilinde (RN-tr-bicim)', async () => {
  const ses = (r: ReactTestRenderer.ReactTestRenderer) =>
    r.root.findAll(n => n.props.testID === 'sk-ust-bar-seri' && n.props.accessibilityLabel !== undefined)[0]?.props.accessibilityLabel;
  expect(ses(await kur())).toBe('No day streak yet, day one');
  const i18n = jest.requireMock('i18next') as { language: string };
  i18n.language = 'tr';
  try {
    // AD ≠ ÖLÇÜ (iOS `ZeroLaw.daysVoice`, KARAR 60 + 64 a; Blok 138 ← iOS 61efb4c0): sayısız cümlede
    // adın kendisi ("Daily Streak"), sayıyla ölçü ("12 günlük Streak").
    expect(ses(await kur())).toBe('Henüz Daily Streak yok, ilk gün');
    mockSeri = 12;
    expect(ses(await kur())).toBe('12 günlük Streak');
  } finally {
    i18n.language = 'en';
  }
});

test('üst çubuk seri > 0: iOS §9 D7 "🔥 12" — "Day" sözcüğü düşer, sesi `daysVoice` söyler (sk-rn-ustbar-seri)', async () => {
  mockSeri = 12;
  const r = await kur();
  const dugme = r.root.findAll(n => n.props.testID === 'sk-ust-bar-seri' && n.props.accessibilityLabel !== undefined)[0];
  const yazilar = dugme
    .findAll(n => (n.type as unknown) === 'Text')
    .map(n => [n.props.children].flat(5).filter(c => typeof c === 'string').join(''));
  expect(yazilar).toContain('12');
  expect(yazilar).not.toContain('Day');
  expect(yazilar).not.toContain('DAY ONE');
  expect(dugme.props.accessibilityLabel).toBe(SES_12);
});

test('üst çubuk seri okunamadı (null): sayı da DAY ONE da yok, ses "CONNECTING…" (iOS `seri: nil`)', async () => {
  mockSeri = null;
  const r = await kur();
  const dugme = r.root.findAll(n => n.props.testID === 'sk-ust-bar-seri' && n.props.accessibilityLabel !== undefined)[0];
  const yazilar = dugme
    .findAll(n => (n.type as unknown) === 'Text')
    .map(n => [n.props.children].flat(5).filter(c => typeof c === 'string').join(''))
    .filter(Boolean);
  expect(yazilar.some(y => /\d|DAY ONE/.test(y))).toBe(false);
  expect(dugme.props.accessibilityLabel).toBe('CONNECTING…');
});

test('D7 (sk-kabuk2): her `yol` çipi çizilir — ekranı yoksa boş köke; yalnız `henuzYok` düşer', async () => {
  const r = await kur();
  expect(var_(r, 'sk-cip-TERMINAL')).toBe(true);
  expect(var_(r, 'sk-cip-ARCADE')).toBe(true);        // M3: Android'de boş kök
  await bas(r, 'sk-sekme-pro');
  expect(useSkDurum.getState().dunya).toBe('pro');
  expect(var_(r, 'ch-pro')).toBe(true);
  expect(var_(r, 'sk-cip-ACTIVITY')).toBe(true);      // RN'de ekran var
  expect(var_(r, 'sk-cip-ACHIEVEMENTS')).toBe(true);  // RN'de ekran yok → boş kök (eksiltme yok)
  expect(var_(r, 'sk-cip-BTC FALL')).toBe(true);      // M4: boş kök
  expect(var_(r, 'sk-cip-TRUE MIND')).toBe(true);     // TME → TRUE MIND (M1-E · E-2)
  expect(var_(r, 'sk-cip-TME')).toBe(false);
  await bas(r, 'sk-sekme-signal');
  // I4-K2 (iOS a8bb2aa0): SIGNAL BOARD · ALERTS artık kendi yollarına gider → Android'de boş kök, çizilir.
  expect(var_(r, 'sk-cip-SIGNAL BOARD')).toBe(true);
  expect(var_(r, 'sk-cip-ALERTS')).toBe(true);
  // K6 Train (iOS birlesim-6): PATHS artık yol (`trainYollar`) → RN'de boş kök, çizilir.
  // `henuzYok` kuralı saf çiple sınanır (bugün rayda `henuzYok` çip 0).
  const paths = ray('train', 'lessons').find(c => c.ad === 'PATHS')!;
  expect(paths.hedef).toEqual({ tur: 'yol', yol: 'trainYollar' });
  expect(cipCizilirMi(paths)).toBe(true);
  expect(cipCizilirMi({ ad: 'X', hedef: { tur: 'henuzYok', tas: 'content line' } })).toBe(false);
});

test('ray çipi DÜNYA İÇİNDE açılır: ARCADE boş kökü (başlık + ⓘ + OFFLINE), ray yerinde, çip seçili', async () => {
  const r = await kur();
  // A-9 birleşimi: Fun kökü artık gerçek terminal (`sk-terminal-fun`, yukarıdaki sahte); SEALED yer tutucusu yok.
  expect(var_(r, 'sk-terminal-fun')).toBe(true);
  await bas(r, 'sk-cip-ARCADE');
  expect(useSkDurum.getState().rayCipi.terminal).toBe('ARCADE');
  expect(var_(r, 'sk-bos-kok-arcade')).toBe(true);
  expect(var_(r, 'sk-terminal-fun')).toBe(false);
  expect(var_(r, 'sk-ray-terminal')).toBe(true);
  expect(var_(r, 'sk-bilgi-arcade.page')).toBe(true);
  expect(bul(r, 'sk-bos-kok-durum')[0].props.children).toBe('OFFLINE · NOT CONNECTED');
  expect(bul(r, 'sk-cip-ARCADE')[0].props.accessibilityState).toEqual({ selected: true });
  // Kök çipi köke döner; pil değişimi de açık çipi düşürür.
  await bas(r, 'sk-cip-TERMINAL');
  expect(var_(r, 'sk-bos-kok-arcade')).toBe(false);
  expect(var_(r, 'sk-terminal-fun')).toBe(true);
  await bas(r, 'sk-cip-EVENTS');
  expect(var_(r, 'sk-bos-kok-events')).toBe(true);
  await bas(r, 'sk-pil-terminal-ranked');
  expect(var_(r, 'sk-bos-kok-events')).toBe(false);
  await bas(r, 'sk-cip-PVP');
  expect(var_(r, 'sk-bos-kok-arenaDuel')).toBe(true);
  expect(var_(r, 'sk-bilgi-arena.duel')).toBe(true);
});

test('Legend kökü: M3 boş kökü (iOS SKLegendKoku) — sahte ekran yok, ⓘ legend.page', async () => {
  const r = await kur();
  await bas(r, 'sk-sekme-keyboard');
  await bas(r, 'sk-pil-keyboard-legend');
  expect(var_(r, 'sk-legend-koku')).toBe(true);
  expect(var_(r, 'sk-bilgi-legend.page')).toBe(true);
  expect(var_(r, 'sk-cip-COUNCIL')).toBe(true);
  await bas(r, 'sk-cip-COUNCIL');
  expect(var_(r, 'sk-bos-kok-council')).toBe(true);
});

test('Workshop kökü: SK INVENTORY dürüst iskeleti (iOS SKEnvanterKoku, I4-K2) — ⓘ inventory.nft', async () => {
  const r = await kur();
  await bas(r, 'sk-sekme-keyboard');
  await bas(r, 'sk-pil-keyboard-workshop');
  expect(var_(r, 'sk-envanter-koku')).toBe(true);
  expect(var_(r, 'sk-bekleyen-keyboard-workshop')).toBe(false);
  expect(var_(r, 'sk-bilgi-inventory.nft')).toBe(true);
  // X114 D3 (iOS X97 #11): rayda başlık çipin adı KEYBOARD (`sk.cip.keyboard`), SK INVENTORY değil.
  const kok = bul(r, 'sk-envanter-koku')[0];
  const baslik = kok.findAll(n => n.props.testID === 'sk-bos-kok-baslik' && typeof n.props.children === 'string');
  expect([...new Set(baslik.map(n => n.props.children))]).toEqual(['KEYBOARD']);
});

test('X114 D1: okunmamış H2O üst çubukta düğme çizmez; okununca düğme gelir (iOS X97 #17)', async () => {
  mockH2o = null;
  try {
    const r = await kur();
    expect(var_(r, 'sk-ust-bar-h2o')).toBe(false);
  } finally {
    mockH2o = '-';
  }
  mockH2o = '40';
  try {
    const r = await kur();
    expect(var_(r, 'sk-ust-bar-h2o')).toBe(true);
  } finally {
    mockH2o = '-';
  }
});

test('X114 D1: bakiye şeridi (çekmece) okunmamış H2O\'yu da çizmez (iOS SKBakiyeSeridi)', () => {
  const ozet = { avatarUrl: '', para: '$1', gold: '2', seri: 0, okunmamis: 0, bagli: false, cevrimici: 0 };
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => { r = ReactTestRenderer.create(<SkBakiyeSeridi ozet={{ ...ozet, h2o: null }} renk="#fff" />); });
  expect(r.root.findAll(n => n.props.testID === 'sk-bakiye-h2o').length).toBe(0);
  expect(JSON.stringify(r.toJSON())).not.toContain('H2O');
  act(() => { r.update(<SkBakiyeSeridi ozet={{ ...ozet, h2o: '40' }} renk="#fff" />); });
  expect(r.root.findAll(n => n.props.testID === 'sk-bakiye-h2o').length).toBeGreaterThan(0);
});

test('Pro piyasa pili: BTC\'de tek piyasa; coin dönünce ETH · PAXG; pil piyasayı seçer, kök değişmez', async () => {
  const r = await kur();
  const simdi = jest.spyOn(Date, 'now').mockReturnValue(1_000);
  await bas(r, 'sk-sekme-pro');
  expect(var_(r, 'sk-pil-pro-BTC')).toBe(true);
  expect(var_(r, 'sk-pil-pro-ETH')).toBe(false);
  simdi.mockReturnValue(10_000);
  await bas(r, 'sk-sekme-pro');
  expect(var_(r, 'sk-pil-pro-ETH')).toBe(true);
  expect(var_(r, 'sk-pil-pro-PAXG')).toBe(true);
  await bas(r, 'sk-pil-pro-PAXG');
  expect(useSkDurum.getState().pilDegeri('pro')).toBe('PAXG');
  expect(useSkDurum.getState().proCoin).toBe('ETH');
  expect(var_(r, 'ch-pro')).toBe(true);
  simdi.mockRestore();
});

test('pil: Ranked seçilince ray değişir, sohbet susar (M0 chat kuralı)', async () => {
  const r = await kur();
  expect(var_(r, 'sk-sohbet')).toBe(true);
  await bas(r, 'sk-pil-terminal-ranked');
  expect(useSkDurum.getState().mod).toBe('ranked');
  expect(var_(r, 'sk-terminal-ranked')).toBe(true);
  expect(var_(r, 'sk-sohbet')).toBe(false);
});

test('kendi tuşu: Pro\'da tekrar basış coin döndürür; öteki dünyada tepedeyken yenile + fren', async () => {
  const r = await kur();
  const simdi = jest.spyOn(Date, 'now').mockReturnValue(1_000);
  await bas(r, 'sk-sekme-pro');
  simdi.mockReturnValue(10_000); // çift dokunuş penceresi dışına
  await bas(r, 'sk-sekme-pro');
  expect(useSkDurum.getState().proCoin).toBe('ETH');
  await bas(r, 'sk-sekme-signal');
  simdi.mockReturnValue(20_000);
  await bas(r, 'sk-sekme-signal');
  expect(mockTazele).toHaveBeenCalledTimes(1);
  simdi.mockReturnValue(20_100);
  await bas(r, 'sk-sekme-signal'); // fren: 0,5 sn içinde
  expect(mockTazele).toHaveBeenCalledTimes(1);
  simdi.mockRestore();
});

test('Y5: çekmece yalnız ☰ ile açılır; kapsül tuşları açmaz; tepesinde kabuk anahtarı', async () => {
  const r = await kur();
  expect(var_(r, 'sk-cekmece')).toBe(false);
  for (const d of ['train', 'keyboard', 'signal', 'pro', 'terminal', 'terminal']) await bas(r, `sk-sekme-${d}`);
  expect(var_(r, 'sk-cekmece')).toBe(false);
  await bas(r, 'sk-cekmece-ac');
  expect(var_(r, 'sk-cekmece')).toBe(true);
  expect(var_(r, 'sk-kabuk-anahtari')).toBe(true);
  expect(var_(r, 'sk-cekmece-PROFILE')).toBe(true);      // RN'de var
  expect(var_(r, 'sk-cekmece-LFK')).toBe(true);           // M4: boş kök (eksiltme yok)
  expect(var_(r, 'sk-cekmece-WORLD CHAT')).toBe(true);    // RN'de ekran yok → boş kök
});

test('çekmece satırı İTİLİR: LFK → boş kök ekranı (geri tuşu + başlık + ⓘ lfa.page + OFFLINE)', async () => {
  const r = await kur();
  await bas(r, 'sk-cekmece-ac');
  await bas(r, 'sk-cekmece-LFK');
  await act(async () => { await new Promise(res => setTimeout(res, 250)); });
  expect(var_(r, 'sk-cekmece')).toBe(false);
  expect(var_(r, 'sk-bos-kok-lfk')).toBe(true);
  expect(var_(r, 'sk-bos-kok-geri')).toBe(true);
  expect(var_(r, 'sk-bilgi-lfa.page')).toBe(true);
  await bas(r, 'sk-bos-kok-geri');
  expect(var_(r, 'sk-bos-kok-lfk')).toBe(false);
});

// ── D-a (iOS 58be9bb5, KARAR 60 a · 65 c): çekmece "STREAK & QUESTS" ikiye ──────
test('D-a çekmece: STREAK + DAILY QUESTS iki ayrı satır; eski tek satır yok; sıra iOS skFazlasi', async () => {
  const r = await kur();
  await bas(r, 'sk-cekmece-ac');
  expect(var_(r, 'sk-cekmece-STREAK')).toBe(true);
  expect(var_(r, 'sk-cekmece-DAILY QUESTS')).toBe(true);
  expect(var_(r, 'sk-cekmece-STREAK & QUESTS')).toBe(false);
  // MORE · SK bölümünde STREAK'ten hemen sonra DAILY QUESTS (iOS `SKCekmeceIcerigi.skFazlasi:59-60`).
  const satirlar = bul(r, 'sk-cekmece')[0]
    .findAll(n => typeof n.props.testID === 'string' && n.props.testID.startsWith('sk-cekmece-') && n.props.accessibilityRole === 'button')
    .map(n => (n.props.testID as string).slice('sk-cekmece-'.length))
    // Aynı testID iki ARDIŞIK düğümde (Pressable + host görünüm) → ardışık tekrarı at;
    // Pro rayı + MORE · SK'nin ikişer "STREAK"i ayrı yerlerde, ikisi de kalır.
    .filter((ad, k, dizi) => k === 0 || dizi[k - 1] !== ad);
  // "STREAK" çekmecede iki kez: Pro rayının çipi (PRO · CRYPTOHIGHWAY) ve MORE · SK satırı;
  // BOARDS yalnız MORE · SK'de → çıpa o. Sıra: BOARDS · STREAK · DAILY QUESTS · INVITE & GIFT.
  const b = satirlar.indexOf('BOARDS');
  expect(b).toBeGreaterThan(-1);
  expect(satirlar.slice(b, b + 4)).toEqual(['BOARDS', 'STREAK', 'DAILY QUESTS', 'INVITE & GIFT']);
  expect(satirlar.filter(ad => ad === 'DAILY QUESTS')).toHaveLength(1);
});

test('D-a çekmece metni: EN STREAK · DAILY QUESTS — TR STREAK · GÜNLÜK GÖREVLER (KARAR 60 a, 65 c; "operasyon" bu rolde 0)', async () => {
  const metin = (r: ReactTestRenderer.ReactTestRenderer, ad: string) =>
    bul(r, `sk-cekmece-${ad}`)[0]
      .findAll(n => (n.type as unknown) === 'Text')
      .map(n => [n.props.children].flat(5).filter(c => typeof c === 'string').join(''))
      .join('');
  let r = await kur();
  await bas(r, 'sk-cekmece-ac');
  expect(metin(r, 'STREAK')).toContain('STREAK');
  expect(metin(r, 'DAILY QUESTS')).toContain('DAILY QUESTS');
  const i18n = jest.requireMock('i18next') as { language: string };
  i18n.language = 'tr';
  try {
    r = await kur();
    await bas(r, 'sk-cekmece-ac');
    expect(metin(r, 'STREAK')).toContain('STREAK');
    const gorevler = metin(r, 'DAILY QUESTS');
    expect(gorevler).toContain('GÜNLÜK GÖREVLER');
    expect(gorevler.toLocaleLowerCase('tr')).not.toContain('operasyon');
    expect(gorevler).not.toContain('DAILY QUESTS');
  } finally {
    i18n.language = 'en';
  }
});

test('D-a çekmece varışı: DAILY QUESTS → sunucu kapısı (iOS 9c31896f, KARAR 61): okunmamış/kapalı → satır KAPALI, basılmaz · açık → Activity "quests" çıpası; STREAK → gerçek Streak Hub', async () => {
  // Kuyruk a8: RN Activity'de görev şeridi doğdu (`ekranlar/gorev/rotalar.ts`); eski "dürüst boş kök"
  // (görev şeridi yok) hükmü bilerek değişti. Taban kaydı yerinde (eksiltme yok).
  // RN-cekmece-kapi (iOS `SKCekmece.satirDugmesi` `.disabled(!acik)`): kapalı satır artık basılınca
  // KAPALI köke İNMEZ — iOS gibi hiç tetiklenmez, çekmece açık kalır. Rota kapısı (KAPALI kök) başka
  // girişler için yerinde (`__tests__/quest-serit` ölçer); kapalı satır rolü `__tests__/cekmece-kapi`de.
  // `sonOkuma` taze: çekmece açılışındaki `fetchIfStale` bu testte ağa gitmez.
  useQuestDurumu.setState({ home: undefined, sonOkuma: Date.now() });
  let r = await kur();
  await bas(r, 'sk-cekmece-ac');
  const kapaliSatir = bul(r, 'sk-cekmece-DAILY QUESTS').find(n => n.props.accessibilityState !== undefined);
  expect(kapaliSatir?.props.accessibilityState).toEqual({ disabled: true });
  await act(async () => { await new Promise(res => setTimeout(res, 250)); });
  expect(var_(r, 'sk-cekmece')).toBe(true);
  expect(var_(r, 'sk-bos-kok-dailyQuests')).toBe(false);

  act(() => useQuestDurumu.setState({ home: { available: true, serverNow: '2026-10-08T10:00:00.000Z', quests: [] }, sonOkuma: Date.now() }));
  r = await kur();
  await bas(r, 'sk-cekmece-ac');
  await bas(r, 'sk-cekmece-DAILY QUESTS');
  await act(async () => { await new Promise(res => setTimeout(res, 250)); });
  expect(var_(r, 'sk-bos-kok-dailyQuests')).toBe(false);
  expect(var_(r, 'ch-activity')).toBe(true);
  act(() => useQuestDurumu.setState({ home: undefined, sonOkuma: undefined }));

  // Pro rayı STREAK: A-18 ilerleme grubu `streakHub`u gerçek ekrana çevirdi → boş kök DEĞİL.
  // Çekmece MORE · SK STREAK artık `skStreak` (sk-rn-sk-streak; aşağıdaki iki kapı testi).
  expect(bosKok('streakHub')).toBeUndefined();
  // DAILY QUESTS artık kayıtlı (gorev grubu); taban boş kökü yerinde: grup geri alınırsa yol oraya döner.
  expect(bosKok('dailyQuests')).toBeUndefined();
  expect((YOL_TABANI.dailyQuests as { bos: string }).bos).toContain('DAILY QUESTS');
});

// ── sk-rn-sk-streak (iOS 9a1a34fe, plan K1): iki streak ekranı, iki kapı ─────
test('SK 🔥 ve çekmece MORE · SK STREAK → SK Streak sayfası; Pro rayı STREAK → CH Streak Hub KALIR', async () => {
  useQuestDurumu.setState({ home: undefined, sonOkuma: Date.now() });
  let r = await kur();
  await bas(r, 'sk-ust-bar-seri');
  await act(async () => { await new Promise(res => setTimeout(res, 250)); });
  expect(var_(r, 'sk-streak')).toBe(true);
  expect(var_(r, 'streak-hub')).toBe(false);
  await bas(r, 'sk-streak-geri');
  expect(var_(r, 'sk-streak')).toBe(false);
  act(() => r.unmount());

  r = await kur();
  await bas(r, 'sk-cekmece-ac');
  // "STREAK" çekmecede iki kez: Pro rayı çipi (PRO · CRYPTOHIGHWAY) önce, MORE · SK satırı sonra.
  const satirlar = () => bul(r, 'sk-cekmece-STREAK').filter(n => n.props.accessibilityRole === 'button');
  expect(satirlar()).toHaveLength(2);
  await act(async () => { satirlar()[1].props.onClick ? satirlar()[1].props.onClick() : satirlar()[1].props.onPress?.(); });
  await act(async () => { await new Promise(res => setTimeout(res, 250)); });
  expect(var_(r, 'sk-streak')).toBe(true);
  act(() => r.unmount());

  r = await kur();
  await bas(r, 'sk-cekmece-ac');
  await act(async () => { satirlar()[0].props.onClick ? satirlar()[0].props.onClick() : satirlar()[0].props.onPress?.(); });
  await act(async () => { await new Promise(res => setTimeout(res, 250)); });
  expect(var_(r, 'streak-hub')).toBe(true);
  expect(var_(r, 'sk-streak')).toBe(false);
});
