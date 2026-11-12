/**
 * Blok 569 (X137) · eşya düşüşü kartının davranışı (iOS `ItemDropPopup` + host `completeDismiss`): açılış zinciri
 * (bayrak anında, 0,18 sn), kademe → kart, karaltı → reveal → ad, set şeridi, köprü (envanter + çekmece), dokunuş /
 * kendiliğinden kapanış, haptik merdiveni, celebrations kapalı yolu, Basic toast. Sayılar `drop.test`te iOS'a çivili.
 */
import React from 'react';
import { AccessibilityInfo } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLFAStore } from '../../../../store/LFA/LFAStore';
import { useAuthStore } from '../../../../store/authStore';
import type { LFAOmegatsuResult } from '../../../../store/LFA/lfaSoket';
import { queryClient } from '../../../../providers/QueryProvider';
import { useSecimler } from '../../../ekranlar/salon/secimler';
import { HAT_RENGI } from '../../../ekranlar/salon/kimlik';
import { useEfektAyarlari, __tuketicileriSifirla } from '../../../ekranlar/ayarlar/efekt';
import { otomatikSessiz } from '../../../ekranlar/gunlukDonus/kapilar';
import { useSkDurum } from '../../../kabuk/durum';
import { HAPTIK, adaptorleriKur, type HisTuru } from '../../../fx/fx';
import { OmegatsuSonucu } from '../kaplama/OmegatsuSonucu';
import { EsyaDususu } from '../kaplama/EsyaDususu';
import { dropPopupBayragi } from '../kaplama/dropBayragi';
import { KART_TURLERI, ZAMAN } from '../kaplama/drop';
import { __sarsintiSifirla } from '../kaplama/sarsinti';
import { isiSayaci } from '../kaplama/sonuc';
import { vurusYayicisi } from '../kaplama/PatlamaKatmani';
import { zirveKaydet } from '../kaplama/zirve';

let mockDil = 'en';
jest.mock('../../../kabuk/dil', () => {
  const gercek = jest.requireActual('../../../kabuk/dil');
  return { ...gercek, skDil: () => mockDil };
});
const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate, dispatch: jest.fn() }),
}));

/** iOS DEBUG `stageProbeResult` + sunucu `drop` biçimi; seviye kademe eşiğinden (iOS `TierConstants` 10 / 1010 / 11010). */
const sonucUret = (drop: LFAOmegatsuResult['drop']): LFAOmegatsuResult => ({
  score: '1000000', displayScore: '1,000,000', peakAPS: '14', dropTier: 'Ancient', drop,
  currentStreak: 12, currentChainCount: 3, dailyP1xReward: '0', isFirstChainOfDay: false, ranked: true,
});
const ANCIENT = { itemName: 'Keyboard', itemCode: 'KEYBOARD', imageUrl: null, level: 1013, tierDisplay: 'Ancient +3' };

const acik: ReactTestRenderer.ReactTestRenderer[] = [];
const ciz = (el: React.ReactElement = <OmegatsuSonucu />) => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => { r = ReactTestRenderer.create(el); });
  acik.push(r);
  return r;
};
const bul = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(n => n.props.testID === id && typeof n.type === 'string');
const metin = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => n.props.testID === id && typeof n.props.children === 'string')[0]?.props.children ?? null;
const metinler = (r: ReactTestRenderer.ReactTestRenderer) => r.root.findAll(n => typeof n.props.children === 'string').map(n => n.props.children as string);
const bekle = async () => { await act(async () => { for (let i = 0; i < 6; i++) await Promise.resolve(); }); };
const ilerle = (ms: number) => act(() => { jest.advanceTimersByTime(ms); });
const bas = (r: ReactTestRenderer.ReactTestRenderer, id: string) => act(() => { r.root.findAll(n => n.props.testID === id && n.props.onPress)[0].props.onPress(); });
const hisler: { t: number; his: HisTuru }[] = [];
let saat = 0;
const kartiAcKapat = async (r: ReactTestRenderer.ReactTestRenderer, drop: LFAOmegatsuResult['drop']) => {
  act(() => { useLFAStore.setState({ omegatsuResult: sonucUret(drop) }); });
  await bekle();
  ilerle(1200);
  hisler.length = 0;
  saat = 0;
  bas(r, 'lfa-sonuc-kart');
};
const ileri = (ms: number) => { saat += ms; ilerle(ms); };

beforeEach(async () => {
  mockDil = 'en';
  jest.useFakeTimers();
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockImplementation(() => Promise.resolve(false));
  await AsyncStorage.clear();
  __tuketicileriSifirla();
  __sarsintiSifirla();
  isiSayaci.__sifirla();
  vurusYayicisi.__sifirla();
  zirveKaydet(null);
  queryClient.clear();
  mockNavigate.mockClear();
  dropPopupBayragi.sondur();
  hisler.length = 0;
  saat = 0;
  adaptorleriKur({ his: { ad: 'test', tetikle: t => hisler.push({ t: saat, his: t }) } });
  act(() => {
    useLFAStore.setState({ rawCombo: '0', omegatsuResult: null });
    useSecimler.setState({ yururluk: null });
    useEfektAyarlari.setState({ pops: true, flashes: true, glow: true, screenShake: true, intensity: 1, motion: true, celebrations: true });
    useAuthStore.setState({ user: { uid: 'u1' } as never });
    useSkDurum.setState({ cekmeceAcik: false });
  });
});
afterEach(() => {
  acik.splice(0).forEach(r => act(() => r.unmount()));
  adaptorleriKur({ his: HAPTIK });
  jest.useRealTimers();
  jest.restoreAllMocks();
});

it('host: drop yoksa kart açılmaz; drop varsa bayrak kapanış ANINDA, kart 0,18 sn sonra `secim` vuruşuyla', async () => {
  const r = ciz();
  await kartiAcKapat(r, null);
  ilerle(1000);
  expect(bul(r, 'lfa-drop')).toHaveLength(0);
  expect(dropPopupBayragi.aktif()).toBe(false);

  await kartiAcKapat(r, ANCIENT);
  expect(dropPopupBayragi.aktif()).toBe(true);
  expect(otomatikSessiz()).toBe(false); // otomatik sahneler kartın altına açılmaz
  ileri(179);
  expect(bul(r, 'lfa-drop')).toHaveLength(0);
  ileri(1);
  expect(bul(r, 'lfa-drop').length).toBeGreaterThan(0);
  expect(hisler.find(h => h.his === 'secim' && h.t === 180)).toBeDefined();
  expect(metin(r, 'lfa-drop-kademe')).toBe('ANCIENT');
});

it('Ancient: karaltı → dikiş basamakları → reveal → ad (+0,20) → köşe taşı; haptik merdiveni; kendiliğinden kapanış 4,0 + 0,65', async () => {
  const r = ciz();
  await kartiAcKapat(r, ANCIENT);
  ileri(180);
  const a = KART_TURLERI.ancient.beklentiSn;
  // Işın ve hale bu kademede var; ad henüz yok (karaltıda isim spoiler olmasın).
  expect(bul(r, 'lfa-drop-isin').length).toBeGreaterThan(0);
  expect(bul(r, 'lfa-drop-hale').length).toBeGreaterThan(0);
  expect(bul(r, 'lfa-drop-karalti').length).toBeGreaterThan(0);
  expect(bul(r, 'lfa-drop-ad')).toHaveLength(0);
  ileri(550 + a * 1000);
  expect(bul(r, 'lfa-drop-parcacik')).toHaveLength(8);
  expect(bul(r, 'lfa-drop-ad')).toHaveLength(0);
  ileri(ZAMAN.metinGecikmeSn * 1000);
  expect(metin(r, 'lfa-drop-ad')).toBe('Keyboard');
  expect(metinler(r)).toContain('YOURS · SEE IT IN INVENTORY');
  expect(bul(r, 'lfa-drop-set')).toHaveLength(0); // KEYBOARD kimlik parçası değil
  // Omegatsu kartının kapanış `light`ı · host `secim` (0,18) · kart açılışı heavy · dikiş 0,55 light · 0,81 secim ·
  // 1,0375 medium · 1,2 success (reveal vuruşu).
  expect(hisler.map(h => h.his)).toEqual(['light', 'secim', 'heavy', 'light', 'secim', 'medium', 'success']);
  hisler.length = 0;
  saat = 180 + 550 + a * 1000 + ZAMAN.metinGecikmeSn * 1000 - 180;
  // Kendiliğinden kapanış: 4,0 + 0,65 → `light`; 0,28 sn sonra host `light` ve bayrak söner.
  ileri((KART_TURLERI.ancient.kapanisSn + a) * 1000 - saat - 1);
  expect(hisler).toHaveLength(0);
  ileri(1);
  expect(hisler.map(h => h.his)).toEqual(['light']);
  expect(dropPopupBayragi.aktif()).toBe(true);
  ileri(ZAMAN.kapat.sonraSn * 1000);
  expect(bul(r, 'lfa-drop')).toHaveLength(0);
  expect(hisler.map(h => h.his)).toEqual(['light', 'light']);
  expect(dropPopupBayragi.aktif()).toBe(false);
});

it('dokunuş kapatır, tek sefer (çifte onDismiss yok); reveal sonrası vuruşları susar', async () => {
  const r = ciz();
  await kartiAcKapat(r, ANCIENT);
  ileri(180);
  ileri(300);
  hisler.length = 0;
  bas(r, 'lfa-drop-karartma');
  bas(r, 'lfa-drop-kart');
  expect(hisler.map(h => h.his)).toEqual(['light']);
  ileri(ZAMAN.kapat.sonraSn * 1000);
  expect(bul(r, 'lfa-drop')).toHaveLength(0);
  expect(hisler.map(h => h.his)).toEqual(['light', 'light']);
  ileri(10000);
  expect(hisler.map(h => h.his)).toEqual(['light', 'light']);
});

it('köprü: önce kapanış, sonra envanter (SKYol.inventory → Profile › Inventory); çekmece açıksa önce o kapanır, 0,32 sn sonra', async () => {
  const r = ciz();
  await kartiAcKapat(r, ANCIENT);
  ileri(180);
  ileri(2000);
  bas(r, 'lfa-drop-kopru');
  expect(mockNavigate).toHaveBeenCalledWith('Profile', { screen: 'Inventory' });
  ileri(ZAMAN.kapat.sonraSn * 1000);
  expect(bul(r, 'lfa-drop')).toHaveLength(0);

  mockNavigate.mockClear();
  await kartiAcKapat(r, ANCIENT);
  ileri(180);
  ileri(2000);
  act(() => { useSkDurum.setState({ cekmeceAcik: true }); });
  bas(r, 'lfa-drop-kopru');
  expect(useSkDurum.getState().cekmeceAcik).toBe(false);
  expect(mockNavigate).not.toHaveBeenCalled();
  ileri(320);
  expect(mockNavigate).toHaveBeenCalledWith('Profile', { screen: 'Inventory' });
});

it('set şeridi: kimlik parçası + okunmuş liste → sahip / toplam (alt sınır); liste okunmadıysa şerit yok', async () => {
  const tetsu = { itemName: 'Chain', itemCode: 'TETSU_CHAIN', imageUrl: null, level: 1500, tierDisplay: 'Ancient +490' };
  let r = ciz();
  await kartiAcKapat(r, tetsu);
  ileri(180);
  ileri(2000);
  expect(bul(r, 'lfa-drop-set')).toHaveLength(0);
  act(() => r.unmount());
  acik.splice(0);

  queryClient.setQueryData(['user-items', 'u1', 'salon'], [
    { itemCode: 'TETSU_ANVIL', quantity: 1 }, { itemCode: 'TETSU_HAMMER', quantity: 0 }, { itemCode: 'BUSHIDO_ENSO_BRUSH', quantity: 2 },
  ]);
  r = ciz();
  await kartiAcKapat(r, tetsu);
  ileri(180);
  ileri(2000);
  expect(bul(r, 'lfa-drop-set').length).toBeGreaterThan(0);
  expect(bul(r, 'lfa-drop-set-dolu')).toHaveLength(1);
  expect(bul(r, 'lfa-drop-set-bos')).toHaveLength(4);
  expect(metin(r, 'lfa-drop-set-sayi')).toBe('1/5');
  const dolu = bul(r, 'lfa-drop-set-dolu')[0];
  expect(Object.assign({}, ...[dolu.props.style].flat())).toMatchObject({ backgroundColor: HAT_RENGI.tetsu });
});

it('kademe → kart: level 6 (iOS DEBUG `dropnow` değeri) NORMAL, ışın/hale/taş yok; Primal hero + 12→8 parçacık + 5,5 sn', async () => {
  let r = ciz();
  await kartiAcKapat(r, { itemName: 'Keyboard', itemCode: 'KEYBOARD', imageUrl: '', level: 6, tierDisplay: 'Ancient' });
  ileri(180);
  expect(metin(r, 'lfa-drop-kademe')).toBe('NORMAL');
  expect(bul(r, 'lfa-drop-isin')).toHaveLength(0);
  expect(bul(r, 'lfa-drop-hale')).toHaveLength(0);
  expect(bul(r, 'lfa-drop-taslar')).toHaveLength(0);
  expect(bul(r, 'lfa-drop-glif-sparkle').length).toBeGreaterThan(0);
  act(() => r.unmount());
  acik.splice(0);

  r = ciz();
  await kartiAcKapat(r, { itemName: 'Crown', itemCode: 'X', imageUrl: null, level: 11010, tierDisplay: 'Primal Ancient' });
  ileri(180);
  expect(metin(r, 'lfa-drop-kademe')).toBe('PRIMAL');
  expect(bul(r, 'kanit-cerceve-tac').length).toBeGreaterThan(0);
  expect(bul(r, 'lfa-drop-glif-flame').length).toBeGreaterThan(0);
  ileri(550 + 850);
  expect(bul(r, 'lfa-drop-parcacik')).toHaveLength(8);
  ileri((5.5 + 0.85) * 1000 - 1400 - 1);
  expect(bul(r, 'lfa-drop').length).toBeGreaterThan(0);
  ileri(1 + 280);
  expect(bul(r, 'lfa-drop')).toHaveLength(0);
});

it('celebrations kapalı: karaltı ve dikiş yok, parçacık ikonla (0,55), ad 0,75\'te, kapanış tablo süresinde', async () => {
  act(() => { useEfektAyarlari.setState({ celebrations: false }); });
  const r = ciz();
  await kartiAcKapat(r, ANCIENT);
  ileri(180);
  ileri(550);
  expect(bul(r, 'lfa-drop-parcacik')).toHaveLength(8);
  expect(hisler.map(h => h.his)).toEqual(['light', 'secim', 'heavy']); // dikiş vuruşları yok
  ileri(199);
  expect(bul(r, 'lfa-drop-ad')).toHaveLength(0);
  ileri(1);
  expect(metin(r, 'lfa-drop-ad')).toBe('Keyboard');
  ileri(1200 - 750);
  expect(hisler.map(h => h.his)).toEqual(['light', 'secim', 'heavy', 'success']);
  ileri(4000 - 1200 - 1);
  expect(hisler).toHaveLength(4);
  ileri(1);
  expect(hisler.map(h => h.his)).toEqual(['light', 'secim', 'heavy', 'success', 'light']);
});

it('TR: köprü satırı iOS baytı', async () => {
  mockDil = 'tr';
  const r = ciz();
  await kartiAcKapat(r, ANCIENT);
  ileri(180);
  ileri(2000);
  expect(metinler(r)).toContain('SENİN · ENVANTERDE GÖR');
});

it('köprü kapısı yoksa düz yazı (iOS `onOpenInventory == nil`)', () => {
  const r = ciz(<EsyaDususu tur="normal" ad="Keyboard" kademe="STANDARD" sahip={null} kapandi={() => {}} envanterKapisi={false} />);
  ilerle(2000);
  expect(bul(r, 'lfa-drop-kopru')).toHaveLength(0);
  expect(metin(r, 'lfa-drop-kopru-yazi')).toBe('YOURS · SEE IT IN INVENTORY');
});

it('Basic toast: «ad + earned», `secim`; 2,2 sn sonra gizlenir, 0,3 sn sonra kapanır; karartma yok', () => {
  const kapandi = jest.fn();
  mockDil = 'tr';
  const r = ciz(<EsyaDususu tur="basic" ad="Keyboard" kademe="STANDARD" sahip={null} kapandi={kapandi} />);
  expect(hisler.map(h => h.his)).toEqual(['secim']);
  expect(bul(r, 'lfa-drop-karartma')).toHaveLength(0);
  expect(metinler(r)).toEqual(expect.arrayContaining(['Keyboard', 'kazanıldı']));
  ilerle(2200 + 299);
  expect(kapandi).not.toHaveBeenCalled();
  ilerle(1);
  expect(kapandi).toHaveBeenCalledTimes(1);
  expect(hisler.map(h => h.his)).toEqual(['secim']); // kendiliğinden kapanışta vuruş yok
});

it('host «celebrations» ve «intensity» kanallarını okur (Ayarlar satırı kilitsiz, A-15)', () => {
  const { tuketiciVarMi } = jest.requireActual('../../../ekranlar/ayarlar/efekt');
  ciz();
  expect(tuketiciVarMi('celebrations')).toBe(true);
  expect(tuketiciVarMi('intensity')).toBe(true);
});

it('durust (iOS `RDLMotion.honest(_, travel:)`): Reduce Motion yol alan animasyonu 0,12 sn geçişe indirir, `travel: false` asılda kalır; motion kapalı → anında', () => {
  const { Animated } = jest.requireActual('react-native');
  const { durust } = jest.requireActual('../hareket');
  const asil = { start: jest.fn(), stop: jest.fn(), reset: jest.fn() };
  const v = new Animated.Value(0);
  expect(durust(v, 1, { az: true, hareket: true }, () => asil, false)).toBe(asil);
  expect(durust(v, 1, { az: true, hareket: true }, () => asil)).not.toBe(asil);
  expect(durust(v, 1, { az: false, hareket: true }, () => asil)).toBe(asil);
  expect(durust(v, 0.5, { az: false, hareket: false }, () => asil, false)).toBeNull();
  expect((v as unknown as { __getValue: () => number }).__getValue()).toBe(0.5);
});
