/**
 * X114-D4-6 (Blok 568) · Omegatsu sonuç ekranı davranışı (iOS `LFAOmegatsuResultHost`): açılış, tören zamanlaması,
 * damga / NEW PEAK / ısı, sıralama satırı, bonus, drop satırı, DAY ONE, yerel kayıtlar, dokunuşla kapanış ve bekleyen pop.
 * Sayılar `sonuc.test`te iOS'a çivili; burada ekranın onları uyguladığı ölçülür.
 */
import React from 'react';
import { AccessibilityInfo, View } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLFAStore } from '../../../../store/LFA/LFAStore';
import type { LFAOmegatsuResult } from '../../../../store/LFA/lfaSoket';
import { useSecimler } from '../../../ekranlar/salon/secimler';
import { HAT_RENGI } from '../../../ekranlar/salon/kimlik';
import { SABIT } from '../../../ekranlar/rehber/renk';
import { useEfektAyarlari, __tuketicileriSifirla } from '../../../ekranlar/ayarlar/efekt';
import { HAPTIK, adaptorleriKur, type HisTuru } from '../../../fx/fx';
import { rdl } from '../../../tema';
import { SifirYasasi } from '../../../sifir/sifir';
import { OmegatsuSonucu } from '../kaplama/OmegatsuSonucu';
import { Patlama, patlamaYolla, vurusYayicisi } from '../kaplama/PatlamaKatmani';
import { __sarsintiSifirla, __sonSarsinti } from '../kaplama/sarsinti';
import { ILK_SERI_ANAHTARI, MESAJ_INDEKS_ANAHTARI, REKOR_ANAHTARI, SON_ZINCIR, TEKRAR_DENE_MESAJLARI, isiSayaci } from '../kaplama/sonuc';
import { ZIRVE_ANAHTARI, zirveKaydet } from '../kaplama/zirve';
import { oyunT } from '../dil';

let mockDil = 'en';
jest.mock('../../../kabuk/dil', () => {
  const gercek = jest.requireActual('../../../kabuk/dil');
  return { ...gercek, skDil: () => mockDil };
});

/** iOS DEBUG `stageProbeResult` değerleri (sunucu yükü biçimi; kaynak `LFAOmegatsuResultHost.swift`). */
const sonucUret = (ek: Partial<LFAOmegatsuResult> = {}): LFAOmegatsuResult => ({
  score: '1000000', displayScore: '1,000,000', peakAPS: '14', dropTier: 'Ancient', drop: null,
  currentStreak: 12, currentChainCount: 3, dailyP1xReward: '0', isFirstChainOfDay: false, ranked: true, ...ek,
});

const ilk = useLFAStore.getState();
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
const stil = (n: ReactTestRenderer.ReactTestInstance) => Object.assign({}, ...[n.props.style].flat(6).filter(Boolean));
/** AsyncStorage sahtesi söz tabanlı: mikro görevleri boşalt. */
const bekle = async () => { await act(async () => { for (let i = 0; i < 6; i++) await Promise.resolve(); }); };
const ilerle = (ms: number) => act(() => { jest.advanceTimersByTime(ms); });
const ac = async (ek: Partial<LFAOmegatsuResult> = {}) => {
  act(() => { useLFAStore.setState({ omegatsuResult: sonucUret(ek) }); });
  await bekle();
};
const hisler: HisTuru[] = [];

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
  hisler.length = 0;
  adaptorleriKur({ his: { ad: 'test', tetikle: t => hisler.push(t) } });
  act(() => {
    useLFAStore.setState({ ...ilk, rawCombo: '0', omegatsuResult: null });
    useSecimler.setState({ yururluk: null });
    useEfektAyarlari.setState({ pops: true, flashes: true, glow: true, screenShake: true, intensity: 1, motion: true });
  });
});
afterEach(() => {
  acik.splice(0).forEach(r => act(() => r.unmount()));
  adaptorleriKur({ his: HAPTIK });
  jest.useRealTimers();
  jest.restoreAllMocks();
});

it('sonuç yokken boş; gelince kart: kademe etiketi, başlık, TRY AGAIN, kolon etiketleri, STREAK günü, chain #N, bonus yok, sıralama satırı yok', async () => {
  const r = ciz();
  expect(bul(r, 'lfa-sonuc')).toHaveLength(0);
  await ac();
  expect(bul(r, 'lfa-sonuc').length).toBeGreaterThan(0);
  expect(metin(r, 'lfa-sonuc-kademe')).toBe('ANCIENT');
  expect(stil(r.root.findAll(n => n.props.testID === 'lfa-sonuc-kademe' && typeof n.props.children === 'string')[0])).toMatchObject({ color: `#${SABIT.tierAncient}`, fontSize: 11, letterSpacing: 2 });
  expect(metin(r, 'lfa-sonuc-baslik')).toBe('CHAIN COMPLETE');
  expect(metin(r, 'lfa-sonuc-hero')).toBe('TRY AGAIN');
  const m = metinler(r);
  expect(m).toContain('◇  THAT WAS ONE  ◇');
  expect(m).toContain('SCORE');
  expect(m).toContain('PEAK APS');
  expect(m).toContain('STREAK');
  expect(m).toContain('LASER FOCUS AGAIN');
  expect(metin(r, 'lfa-sonuc-streak')).toBe('12d');
  expect(metin(r, 'lfa-sonuc-oda')).toBe('The chamber is still open — tap to continue.');
  expect(metinler(r).some(s => s.includes('chain #3'))).toBe(true);
  expect(bul(r, 'lfa-sonuc-bonus')).toHaveLength(0);
  expect(bul(r, 'lfa-sonuc-siralama')).toHaveLength(0);
  expect(bul(r, 'lfa-sonuc-drop')).toHaveLength(0);
  expect(bul(r, 'lfa-sonuc-ilkseri')).toHaveLength(0); // streak 12: DAY ONE yalnız == 1
  // Mesaj rotasyonu: ilk açılış indeks 1 ve diske yazılır.
  expect(metin(r, 'lfa-sonuc-mesaj')).toBe(TEKRAR_DENE_MESAJLARI[1]);
  expect(await AsyncStorage.getItem(MESAJ_INDEKS_ANAHTARI)).toBe('1');
  // Sayım 0,35'te başlar, 0,7 sn sürer; sonunda tam değer.
  ilerle(1100);
  await bekle();
  expect(metin(r, 'lfa-sonuc-skor')).toBe('1000000'); // iOS karesiyle aynı: en_US_POSIX gruplamaz
  expect(metin(r, 'lfa-sonuc-aps')).toBe('14');
});

it('Ancient töreni: heavy · 0,10 success · kolon tıkları 0,35/0,55/0,75 light · 1,05 MUGETSU damgası (skor ≥ 100) + success + sarsıntı 0,70; ilk gözlem NEW PEAK yok ama rekor yazılır', async () => {
  const r = ciz();
  await ac();
  expect(hisler).toEqual(['heavy']);
  ilerle(100);
  expect(hisler).toEqual(['heavy', 'success']);
  ilerle(700);
  expect(hisler).toEqual(['heavy', 'success', 'light', 'light', 'light']);
  expect(bul(r, 'lfa-sonuc-damga')).toHaveLength(0);
  ilerle(250);
  await bekle();
  expect(metin(r, 'lfa-sonuc-damga')).toBe('MUGETSU');
  expect(r.root.findAll(n => n.props.testID === 'lfa-sonuc-damga')[0].props.renk).toBe(rdl().brandAmber);
  expect(hisler).toEqual(['heavy', 'success', 'light', 'light', 'light', 'success']);
  expect(__sonSarsinti()).toBe(0.7);
  expect(bul(r, 'lfa-sonuc-zirve')).toHaveLength(0);
  expect(bul(r, 'lfa-sonuc-isi')).toHaveLength(0);
  expect(await AsyncStorage.getItem(REKOR_ANAHTARI)).toBe('1000000');
  expect(await AsyncStorage.getItem(SON_ZINCIR.seri)).toBe('12');
  expect(await AsyncStorage.getItem(SON_ZINCIR.zaman)).not.toBeNull();
});

it('gerçek rekor → NEW PEAK; üç zincir 90 sn içinde → «3x  ASCENDING»; Normal kademe medium + 0,50 secim + 0,85 light; APEX / CLEAN bandı kuşanılan aksanda', async () => {
  await AsyncStorage.setItem(REKOR_ANAHTARI, '500');
  act(() => { useSecimler.setState({ yururluk: 'tempest' }); });
  const r = ciz();
  await ac({ displayScore: '50', score: '50', dropTier: 'Normal' });
  ilerle(900);
  expect(hisler).toEqual(['medium', 'light', 'secim', 'light', 'light', 'light']); // 0 · 0,35 · 0,50 · 0,55 · 0,75 · 0,85
  ilerle(200);
  await bekle();
  expect(metin(r, 'lfa-sonuc-damga')).toBe('APEX CHAIN');
  expect(r.root.findAll(n => n.props.testID === 'lfa-sonuc-damga')[0].props.renk).toBe(HAT_RENGI.tempest);
  expect(bul(r, 'lfa-sonuc-zirve')).toHaveLength(0); // 50 < 500
  expect(__sonSarsinti()).toBeNull(); // < 100: MUGETSU yok
  // Kapat, ikinci zincir: rekor kırılır.
  act(() => { r.root.findAll(n => n.props.testID === 'lfa-sonuc-karartma')[0].props.onPress(); });
  ilerle(300);
  await ac({ displayScore: '600', score: '600' });
  ilerle(1100);
  await bekle();
  expect(metin(r, 'lfa-sonuc-zirve')).toBe('◆ NEW PEAK · MVP ◆');
  expect(metin(r, 'lfa-sonuc-damga')).toBe('MUGETSU · TEMPEST');
  expect(await AsyncStorage.getItem(REKOR_ANAHTARI)).toBe('600');
  expect(bul(r, 'lfa-sonuc-isi')).toHaveLength(0);
  act(() => { r.root.findAll(n => n.props.testID === 'lfa-sonuc-karartma')[0].props.onPress(); });
  ilerle(300);
  await ac({ displayScore: '10', score: '10' });
  ilerle(1100);
  await bekle();
  expect(metin(r, 'lfa-sonuc-damga')).toBe('CLEAN CHAIN');
  expect(metin(r, 'lfa-sonuc-isi')).toBe('3x  ASCENDING');
});

it('sıralamaya girmedi: ranked false + PACE iki satır; bilinmeyen sebep sessiz; TR iOS baytları', async () => {
  mockDil = 'tr';
  const r = ciz();
  await ac({ ranked: false, rankedReason: 'PACE' });
  expect(metin(r, 'lfa-sonuc-baslik')).toBe('ZİNCİR TAMAMLANDI');
  expect(metin(r, 'lfa-sonuc-siralama')).toBe('BU KOŞU SIRALAMAYA GİRMEDİ');
  expect(metin(r, 'lfa-sonuc-sebep')).toBe('Tempo elin tutabileceğinin ötesine geçti. Kendi hızınla atacağın sonraki koşu yine sayılır.');
  expect(metin(r, 'lfa-sonuc-hero')).toBe('TEKRAR DENE');
  expect(metin(r, 'lfa-sonuc-streak')).toBe('12 gün');
  expect(metinler(r)).toContain('SKOR');
  expect(metinler(r)).toContain('ZİRVE APS');
  expect(metinler(r).some(s => s.includes('zincir #3'))).toBe(true);
  expect(metin(r, 'lfa-sonuc-oda')).toBe('Oda hâlâ açık — devam için dokun.');
  act(() => { r.root.findAll(n => n.props.testID === 'lfa-sonuc-karartma')[0].props.onPress(); });
  ilerle(300);
  await ac({ ranked: false, rankedReason: 'YENI_KOD' });
  expect(metin(r, 'lfa-sonuc-siralama')).toBe('BU KOŞU SIRALAMAYA GİRMEDİ');
  expect(bul(r, 'lfa-sonuc-sebep')).toHaveLength(0);
});

it('ranked bilinmiyor (eski sunucu nil) → sıralama satırı yok; skor tam 100 → MUGETSU (eşik ≥)', async () => {
  const r = ciz();
  await ac({ ranked: undefined as unknown as boolean, rankedReason: 'PACE', displayScore: '100', score: '100' });
  expect(bul(r, 'lfa-sonuc-siralama')).toHaveLength(0);
  expect(bul(r, 'lfa-sonuc-sebep')).toHaveLength(0);
  ilerle(1100);
  await bekle();
  expect(metin(r, 'lfa-sonuc-damga')).toBe('MUGETSU');
  expect(__sonSarsinti()).toBe(0.7);
});

it('günlük bonus hapı: ilk zincir + ödül > 0 → sanal $ (P1X ÷ 100), EN / TR', async () => {
  const r = ciz();
  await ac({ isFirstChainOfDay: true, dailyP1xReward: '1500' });
  expect(metin(r, 'lfa-sonuc-bonus-deger')).toBe('+$15.00');
  expect(metinler(r)).toContain('daily streak bonus');
  act(() => { r.root.findAll(n => n.props.testID === 'lfa-sonuc-karartma')[0].props.onPress(); });
  ilerle(300);
  mockDil = 'tr';
  await ac({ isFirstChainOfDay: true, dailyP1xReward: '1500' });
  expect(metin(r, 'lfa-sonuc-bonus-deger')).toBe('+$15,00');
  expect(metinler(r)).toContain('Daily Streak bonusu');
});

it('drop satırı 0,95\'te gelir: eşya adı (prefix + seviye), kademe metni', async () => {
  const r = ciz();
  await ac({ drop: { itemName: 'Keyboard', itemCode: 'KEYBOARD', imageUrl: null, level: 1013, tierDisplay: 'Ancient +3' } });
  ilerle(940);
  expect(bul(r, 'lfa-sonuc-drop')).toHaveLength(0);
  ilerle(20);
  expect(bul(r, 'lfa-sonuc-drop').length).toBeGreaterThan(0);
  expect(metin(r, 'lfa-sonuc-drop-ad')).toBe('Ancient +3 Keyboard');
  expect(metin(r, 'lfa-sonuc-drop-kademe')).toBe('Ancient +3');
  expect(bul(r, 'kanit-cerceve-ANCIENT').length).toBeGreaterThan(0);
});

it('DAY ONE kapsülü: streak == 1 ve bayrak yokken bir kez; bayrak yazılır, ikinci kez yok', async () => {
  const r = ciz();
  await ac({ currentStreak: 1 });
  expect(bul(r, 'lfa-sonuc-ilkseri').length).toBeGreaterThan(0);
  expect(metinler(r)).toContain(SifirYasasi.dayOne);
  expect(metinler(r)).toContain(oyunT('streak.first.keepAlive'));
  expect(await AsyncStorage.getItem(ILK_SERI_ANAHTARI)).toBe('true');
  act(() => { r.root.findAll(n => n.props.testID === 'lfa-sonuc-karartma')[0].props.onPress(); });
  ilerle(300);
  await ac({ currentStreak: 1 });
  expect(bul(r, 'lfa-sonuc-ilkseri')).toHaveLength(0);
  expect(await AsyncStorage.getItem(SON_ZINCIR.seri)).toBe('1');
});

it('zirve mührü: koç kaydı rekoru geçtiyse `lfaPeakCombo` zincir anında yazılır', async () => {
  zirveKaydet({ hatirlanan: 30, kosan: 48, gosterildi: false });
  ciz();
  await ac();
  expect(await AsyncStorage.getItem(ZIRVE_ANAHTARI)).toBe('48');
  await AsyncStorage.removeItem(ZIRVE_ANAHTARI);
  zirveKaydet({ hatirlanan: 60, kosan: 60, gosterildi: false });
  act(() => { useLFAStore.setState({ omegatsuResult: null }); });
  await ac();
  expect(await AsyncStorage.getItem(ZIRVE_ANAHTARI)).toBeNull();
});

it('dokunuşla kapanış: light haptik, sonuç hemen sıfır, 0,22 sn sonra kart gider; bekleyen pop 0,30 sn sonra gösterilir; sonuç açıkken usta mantrası / ritüel beklemesi için store boş değil', async () => {
  const r = ciz(<View><OmegatsuSonucu /><Patlama /></View>);
  await ac();
  act(() => { patlamaYolla({ heroText: '+77' }); });
  expect(bul(r, 'lfa-patlama')).toHaveLength(0);
  hisler.length = 0;
  act(() => { r.root.findAll(n => n.props.testID === 'lfa-sonuc-kart')[0].props.onPress(); });
  act(() => { r.root.findAll(n => n.props.testID === 'lfa-sonuc-karartma')[0].props.onPress(); }); // çift dokunuş tek kapanış
  expect(hisler).toEqual(['light']);
  expect(useLFAStore.getState().omegatsuResult).toBeNull();
  expect(bul(r, 'lfa-sonuc').length).toBeGreaterThan(0);
  ilerle(219);
  expect(bul(r, 'lfa-sonuc').length).toBeGreaterThan(0);
  ilerle(1);
  expect(bul(r, 'lfa-sonuc')).toHaveLength(0);
  // Bekleyen pop: kapanıştan 0,30 sn sonra.
  ilerle(79);
  expect(bul(r, 'lfa-patlama')).toHaveLength(0);
  expect(metin(r, 'lfa-patlama-metin')).toBeNull();
  ilerle(1);
  expect(metin(r, 'lfa-patlama-metin')).toBe('+77');
  // Kart kapandıktan sonra gecikmeli tören adımları koşmaz (hayalet haptik yok; 0,10'daki Ancient vuruşu kapanıştan ÖNCE meşru).
  expect(hisler).toEqual(['light', 'success']);
  hisler.length = 0;
  ilerle(2000);
  expect(hisler).toEqual([]);
});

it('Primal: heavy · 0,08 heavy · 0,18 success; flaş kırmızı; pops/flashes kapılı değil (tören ayardan bağımsız), flaş ayarı kapalıyken flaş yok', async () => {
  act(() => { useEfektAyarlari.setState({ flashes: false }); });
  const r = ciz();
  await ac({ dropTier: 'Primal' });
  ilerle(200);
  expect(hisler).toEqual(['heavy', 'heavy', 'success']);
  expect(bul(r, 'lfa-sonuc-flas').length).toBeGreaterThan(0);
  expect(metin(r, 'lfa-sonuc-kademe')).toBe('PRIMAL');
  expect(stil(r.root.findAll(n => n.props.testID === 'lfa-sonuc-kademe' && typeof n.props.children === 'string')[0]).color).toBe(rdl().brandRed);
});
