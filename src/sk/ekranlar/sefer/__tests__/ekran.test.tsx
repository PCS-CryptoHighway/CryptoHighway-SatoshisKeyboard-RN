/**
 * A-22 · ekranlar: gerçek native-stack, ekranlar `rotalar.ts` kaydından
 * (A-13 biçimi) kurulur; veri `apiClient` sahtesinden Server biçiminde gelir.
 * Ölçülen: iOS `SeferView` / `HuntLedgerView`in her bloğu ve hâli, iki dil,
 * üç tema, altın yasası, geri sayım yokluğu, kapıların yolu (`yolYurut`).
 */
import React from 'react';

jest.mock('../../../../services/apiClient', () => ({
  apiClient: { get: jest.fn(), post: jest.fn(), delete: jest.fn() },
}));
jest.mock('i18next', () => ({ language: 'en', exists: () => false, t: (k: string) => k }));
const mockI18n: { language: string } = require('i18next');
jest.mock('../../../kabuk/yol', () => ({ yolYurut: jest.fn(() => true) }));

import ReactTestRenderer, { act } from 'react-test-renderer';
import { StyleSheet } from 'react-native';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { apiClient } from '../../../../services/apiClient';
import { useAuthStore } from '../../../../store/authStore';
import { yolYurut } from '../../../kabuk/yol';
import { SkTemaKapsami, temaKur, type SkTemaAdi } from '../../../tema';
import { rotalar } from '../rotalar';
import { useHuntDurumu, useSeferDurumu } from '../durum';
import { huntDurumuHam, kalibrasyonHam, seferDurumuHam } from '../__ornek__/ornek';

const api = apiClient as unknown as Record<'get' | 'post' | 'delete', jest.Mock>;
const yurut = yolYurut as unknown as jest.Mock;
const Yigin = createNativeStackNavigator();
const Kok = () => null;

let son: ReactTestRenderer.ReactTestRenderer | undefined;
const kur = async (rota: 'sefer' | 'hunt', tema?: SkTemaAdi) => {
  const ref = createNavigationContainerRef<Record<string, undefined>>();
  const agac = (
    <NavigationContainer ref={ref}>
      <Yigin.Navigator initialRouteName="Kok" screenOptions={{ headerShown: false }}>
        <Yigin.Screen name="Kok" component={Kok} />
        {rotalar.ekranlar.map(e => (
          <Yigin.Screen key={e.ad} name={e.ad} component={e.component} options={e.options} />
        ))}
      </Yigin.Navigator>
    </NavigationContainer>
  );
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(tema ? <SkTemaKapsami tema={tema}>{agac}</SkTemaKapsami> : agac);
  });
  // Kaydın KENDİ hedefiyle git (A-13 `yolYurut` bunu yapacak).
  await act(async () => {
    ref.navigate(rotalar.yollar[rota]!.rota as never);
  });
  await act(async () => {
    await new Promise(res => setImmediate(res));
  });
  son = r;
  return { r, ref };
};
afterEach(() => {
  act(() => son?.unmount());
  son = undefined;
});

const metinler = (r: ReactTestRenderer.ReactTestRenderer): string[] =>
  r.root
    .findAll(n => (n.type as unknown) === 'Text')
    .map(n => [n.props.children].flat(5).filter(c => typeof c === 'string' || typeof c === 'number').join(''));
const var_ = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(n => n.props.testID === id).length > 0;
const metin = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  [r.root.find(n => n.props.testID === id && (n.type as unknown) === 'Text').props.children].flat(5).join('');
const bas = async (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  const d = r.root.find(n => n.props.testID === id && typeof n.props.onPress === 'function');
  await act(async () => {
    d.props.onPress();
    await new Promise(res => setImmediate(res));
  });
};

/** Kalibrasyon kartının host ağacı: tip · testID · metin · renk · boyut (kapalı hâl eşitliği için). */
const kartOzeti = (r: ReactTestRenderer.ReactTestRenderer): string[] => {
  const kart = r.root.find(n => n.props.testID === 'sefer-kalibrasyon' && typeof n.type === 'string');
  const satirlar: string[] = [];
  const gez = (n: ReactTestRenderer.ReactTestInstance, d: number) => {
    if (typeof n.type === 'string') {
      const st = (StyleSheet.flatten(n.props.style) ?? {}) as { color?: string; fontSize?: number; fontWeight?: string };
      const yazi = (n.type as string) === 'Text' ? [n.props.children].flat(5).filter(c => typeof c === 'string' || typeof c === 'number').join('') : '';
      satirlar.push([d, n.type, n.props.testID ?? '', yazi, st.color ?? '', st.fontSize ?? '', st.fontWeight ?? '', n.props.onPress ? 'dokunur' : ''].join('|'));
      d += 1;
    }
    for (const c of n.children) if (typeof c !== 'string') gez(c, d);
  };
  gez(kart, 0);
  return satirlar;
};
const KAPALI_KART: string[] = [
  '0|View|sefer-kalibrasyon|||||',
  '1|Text||CALIBRATION|rgba(255,255,255,0.72)|10|900|',
  '1|View|sefer-basamak-0-ulasildi|||||',
  '2|View||||||',
  '3|View||||||',
  '4|Text||✓|#FFD700|8|700|',
  '4|Text||UNCALIBRATED|#FFFFFF|10|900|',
  '3|Text||$2,500.00/h|#94A3B8|10|400|',
  '2|Text||The road is open. Nothing has been tuned yet.|#94A3B8|10||',
  '1|View|sefer-basamak-1-ulasildi|||||',
  '2|View||||||',
  '3|View||||||',
  '4|Text||✓|#FFD700|8|700|',
  '4|Text||THE FIRST THRESHOLD|#FFFFFF|10|900|',
  '3|Text||$3,200.00/h|#94A3B8|10|400|',
  '2|Text||Fifty chains and the money you already earned. Gold buys none of it.|#94A3B8|10||',
  '2|View||||||',
  '3|Text||PUT IN $250,000.00|#94A3B8|9|900|',
  '3|Text||50|#94A3B8|9|400|',
  '1|View|sefer-basamak-2-acik|||||',
  '2|View||||||',
  '3|View||||||',
  '4|Text||THE MIDDLE OF THE LOOP|#94A3B8|10|900|',
  '3|Text||$4,000.00/h|#94A3B8|10|400|',
  '2|Text||The middle is where the counter stops moving on its own.|#94A3B8|10||',
  '2|View||||||',
  '3|Text||PUT IN $1,200,000.00|#94A3B8|9|900|',
  '3|Text||150|#94A3B8|9|400|',
  '1|View|sefer-basamak-3-acik|||||',
  '2|View||||||',
  '3|View||||||',
  '4|Text||THE LONG PATIENCE|#94A3B8|10|900|',
  '3|Text||$5,000.00/h|#94A3B8|10|400|',
  '2|Text||Four hundred chains. The rate stops here; the proof does not.|#94A3B8|10||',
  '2|View||||||',
  '3|Text||PUT IN $5,000,000.00|#94A3B8|9|900|',
  '3|Text||400|#94A3B8|9|400|',
  '1|Text||GOLD DOES NOT MOVE THIS COUNTER. CHAINS DO.|rgba(255,255,255,0.58)|9|900|',
  '1|Text||The counter does not answer to gold. It answers to chains.|rgba(255,255,255,0.6)|10||',
];

beforeEach(() => {
  jest.clearAllMocks();
  mockI18n.language = 'en';
  useAuthStore.setState({ user: { uid: 'u1' } as never });
  useSeferDurumu.setState({ durum: null, hataMesaji: null, sonOkuma: null, okunanUid: null, toplanan: null, yollanan: null, sonDonen: null, kalibrasyonIsleniyor: false, kalibrasyonHatasi: null, yukselenBasamak: null });
  useHuntDurumu.setState({ durum: null, hataMesaji: null, sonOkuma: null, okunanUid: null, yazilan: null });
});

describe('SEFER', () => {
  test('her blok iOS sırasıyla: başlık · doktrin · bedel · kartlar · slotlar · yollar · kalibrasyon', async () => {
    api.get.mockResolvedValue({ data: seferDurumuHam() });
    const { r } = await kur('sefer');
    expect(api.get).toHaveBeenCalledWith('/sefer/durum');
    const m = metinler(r);
    const sira = ['THE OUTBOUND', 'It only pays while it is gone.', 'WHAT YOU GIVE UP', 'RETURNED', 'OUT', 'FIRST SLOT', 'NEAR ROAD', 'CALIBRATION'];
    const yerler = sira.map(s => m.findIndex(x => x === s));
    expect(yerler.every(i => i >= 0)).toBe(true);
    expect([...yerler].sort((a, b) => a - b)).toEqual(yerler);
    expect(metin(r, 'sefer-taban-oran')).toBe('BASE RATE  $3,200.00/h'); // 320.000 P1X ÷100 (h.34)
  });

  test('kartlar: dönen topla düğmesi taşır, yoldaki taşımaz; kırılım çarpanla (iOS %0 hatası yok); toplam para çipi', async () => {
    api.get.mockResolvedValue({ data: seferDurumuHam() });
    const { r } = await kur('sefer');
    expect(var_(r, 'sefer-topla-sf-1')).toBe(true);
    expect(var_(r, 'sefer-topla-sf-2')).toBe(false);
    const m = metinler(r);
    expect(m).toContain('PARAGON');
    expect(m).toContain('1.70x'); // KARAR 62 c: sonda x
    expect(m).toContain('1.50x');
    expect(m.some(x => /^%\d/.test(x))).toBe(false);
    expect(metin(r, 'sefer-toplam-sf-1')).toBe('$51,000.00'); // 5.100.000 P1X
    expect(m).toContain('4 hours without it. This is what the absence paid.');
    expect(metin(r, 'sefer-donus-sf-1')).toMatch(/^BACK AT {2}\S/);
    expect(r.root.findAll(n => typeof n.type === 'string' && n.props.testID === 'sefer-muhur' && n.props.accessibilityLabel === 'PROVEN')).toHaveLength(2);
  });

  // RN Blok 179 ← iOS 178 `SeferMetin.cogul("sefer.returned.body", saat, saat)`: tek saatte "hour".
  test('dönüş gövdesi çoğulu saatten: 1 → "1 hour", 4 → "4 hours"', async () => {
    const ham = seferDurumuHam();
    ham.acik[0] = { ...ham.acik[0], saat: 1, kirilim: { ...ham.acik[0].kirilim, saat: 1 } };
    api.get.mockResolvedValue({ data: ham });
    const { r } = await kur('sefer');
    const m = metinler(r);
    expect(m).toContain('1 hour without it. This is what the absence paid.');
    expect(m).not.toContain('1 hours without it. This is what the absence paid.');
  });

  test('tutarsız kırılım basılmaz: yalnız toplam (iOS çekirdek kuralı)', async () => {
    const ham = seferDurumuHam();
    ham.acik[0].kirilim = { ...ham.acik[0].kirilim, toplamP1x: 5_100_001 };
    api.get.mockResolvedValue({ data: ham });
    const { r } = await kur('sefer');
    const kirilim = r.root.find(n => n.props.testID === 'sefer-kirilim-sf-1');
    const ic = kirilim.findAll(n => (n.type as unknown) === 'Text').map(n => [n.props.children].flat(5).join(''));
    expect(ic).toEqual(['$51,000.01']); // 5.100.001 P1X: kuruşu kaybolmaz
  });

  test('slotlar, yollar, kalibrasyon: kapalı olan GİZLENMEZ, şartı yazılı; sayaç satırı BASILMAZ', async () => {
    api.get.mockResolvedValue({ data: seferDurumuHam() });
    const { r } = await kur('sefer');
    for (const id of ['sefer-slot-1-acik', 'sefer-slot-2-acik', 'sefer-slot-3-kapali', 'sefer-yol-4-acik', 'sefer-yol-8-acik',
      'sefer-yol-12-kapali', 'sefer-basamak-0-ulasildi', 'sefer-basamak-1-ulasildi', 'sefer-basamak-2-acik', 'sefer-basamak-3-acik']) {
      expect([id, var_(r, id)]).toEqual([id, true]);
    }
    const m = metinler(r);
    expect(m).toContain('Open at the middle of the loop.');
    expect(m).toContain('Opens on day 7 of your streak.');
    expect(m.filter(x => x.startsWith('Opens on day'))).toHaveLength(1);
    expect(m).toContain('PUT IN $250,000.00'); // iOS 7a022985: `PUT IN %@`, 25.000.000 P1X ÷100
    expect(m).toContain('400');
    expect(m).toContain('GOLD DOES NOT MOVE THIS COUNTER. CHAINS DO.');
    expect(m.some(x => / chains$/.test(x))).toBe(false); // `sefer.calibration.counter` yok
  });

  // RN 433-R: bayrak kapalı (alan yok) → kalibrasyon kartı 433-R ÖNCESİ ağacın AYNISI
  // (tip · testID · metin · renk · boyut; 7904a779 kodundan çıkarıldı, elle yazılmadı).
  test('KARAR 128 bayrak kapalı: kalibrasyon kartı bugünkü ağaçla birebir; düğme/sayaç/rungUp yok', async () => {
    api.get.mockResolvedValue({ data: seferDurumuHam() });
    const { r } = await kur('sefer');
    expect(kartOzeti(r)).toEqual(KAPALI_KART);
    expect(var_(r, 'sefer-kalibrasyon-yatir')).toBe(false);
    expect(var_(r, 'sefer-kalibrasyon-sayac')).toBe(false);
    expect(var_(r, 'sefer-kalibrasyon-yukseldi')).toBe(false);
    // `kalibrasyon: null` da aynı (Server alanı göndermez; null gelirse de bugünkü gibi).
    act(() => son?.unmount());
    api.get.mockResolvedValue({ data: seferDurumuHam({ kalibrasyon: null }) });
    useSeferDurumu.setState({ durum: null, sonOkuma: null, okunanUid: null });
    const { r: r2 } = await kur('sefer');
    expect(kartOzeti(r2)).toEqual(KAPALI_KART);
  });

  test('KARAR 128 pencere yok: düğme YALNIZ sunucunun basamak+1 satırında; öteki basamaklar düz metin', async () => {
    api.get.mockResolvedValue({ data: seferDurumuHam({ kalibrasyon: kalibrasyonHam(1) }) });
    api.post.mockResolvedValue({ error: { status: 409, code: 'SEFER_KALIBRASYON_PENCERE_ACIK', message: 'x' } });
    const { r } = await kur('sefer');
    const dugme = (k: ReactTestRenderer.ReactTestInstance) =>
      k.findAll(n => n.props.testID === 'sefer-kalibrasyon-yatir' && typeof n.type === 'string');
    expect(dugme(r.root)).toHaveLength(1);
    const satir2 = r.root.find(n => n.props.testID === 'sefer-basamak-2-acik' && typeof n.type === 'string');
    expect(dugme(satir2)).toHaveLength(1);
    expect(metinler(r)).toContain('PUT IN $1,200,000.00'); // basamak 2 bedeli, düğmenin yazısı
    expect(metinler(r)).toContain('PUT IN $5,000,000.00'); // basamak 3: düz metin
    expect(var_(r, 'sefer-kalibrasyon-sayac')).toBe(false);
    // Basınca POST gider, ret merdivenin içinde yazılır (listenin başında değil).
    await bas(r, 'sefer-kalibrasyon-yatir');
    expect(api.post).toHaveBeenCalledWith('/sefer/kalibrasyon');
    const kart = r.root.find(n => n.props.testID === 'sefer-kalibrasyon' && typeof n.type === 'string');
    expect(kart.findAll(n => n.props.testID === 'sefer-kalibrasyon-hata').length).toBeGreaterThan(0);
    expect(metinler(r)).toContain('A calibration window is already open. Only chains move it now.');
    expect(var_(r, 'sefer-hata')).toBe(false);
  });

  test('KARAR 128 tavanda düğme yok (basamak+1 katalogda yok)', async () => {
    api.get.mockResolvedValue({ data: seferDurumuHam({ kalibrasyon: kalibrasyonHam(3) }) });
    const { r } = await kur('sefer');
    expect(var_(r, 'sefer-kalibrasyon-yatir')).toBe(false);
  });

  test('KARAR 128 açık pencere: hedef basamakta CANLI SAYAÇ (çoğul, sunucunun sayıları); düğme yok', async () => {
    api.get.mockResolvedValue({ data: seferDurumuHam({ kalibrasyon: kalibrasyonHam(1, { hedefBasamak: 2, atilan: 12, hedef: 150 }) }) });
    const { r } = await kur('sefer');
    expect(var_(r, 'sefer-kalibrasyon-yatir')).toBe(false);
    const satir2 = r.root.find(n => n.props.testID === 'sefer-basamak-2-acik' && typeof n.type === 'string');
    const sayac = satir2.find(n => n.props.testID === 'sefer-kalibrasyon-sayac' && (n.type as unknown) === 'Text');
    expect([sayac.props.children].flat(5).join('')).toBe('12 / 150 chains');
    expect(StyleSheet.flatten(sayac.props.style).color).toBe(temaKur('default').renk.brandCyan);
    expect(metinler(r)).not.toContain('PUT IN $1,200,000.00');
    act(() => son?.unmount());
    api.get.mockResolvedValue({ data: seferDurumuHam({ kalibrasyon: kalibrasyonHam(0, { hedefBasamak: 1, atilan: 0, hedef: 1 }) }) });
    useSeferDurumu.setState({ durum: null, sonOkuma: null, okunanUid: null });
    const { r: r2 } = await kur('sefer');
    expect(metin(r2, 'sefer-kalibrasyon-sayac')).toBe('0 / 1 chain');
  });

  test('KARAR 128 mühür: sunucu basamağı ilerletince yeni oran söylenir (rungUp)', async () => {
    api.get.mockResolvedValueOnce({ data: seferDurumuHam({ kalibrasyon: kalibrasyonHam(1, { hedefBasamak: 2, atilan: 150, hedef: 150 }) }) });
    const { r } = await kur('sefer');
    expect(var_(r, 'sefer-kalibrasyon-yukseldi')).toBe(false);
    api.get.mockResolvedValueOnce({ data: seferDurumuHam({ kalibrasyon: kalibrasyonHam(2) }) });
    await act(async () => {
      await useSeferDurumu.getState().oku();
    });
    expect(metin(r, 'sefer-kalibrasyon-yukseldi')).toBe('THE RATE STANDS AT $4,000.00 PER HOUR NOW.'); // rol satır (iOS `.rdlYazi(.satir)`)
  });

  test('KARAR 128 TR: düğme, sayaç ve hata sözleri tablodan', async () => {
    const dugme2 = (k: ReactTestRenderer.ReactTestRenderer) =>
      k.root.findAll(n => n.props.testID === 'sefer-kalibrasyon-yatir' && typeof n.type === 'string');
    mockI18n.language = 'tr';
    api.get.mockResolvedValue({ data: seferDurumuHam({ kalibrasyon: kalibrasyonHam(1, { hedefBasamak: 2, atilan: 12, hedef: 150 }) }) });
    const { r } = await kur('sefer');
    expect(metin(r, 'sefer-kalibrasyon-sayac')).toBe('12 / 150 zincir');
    act(() => son?.unmount());
    api.get.mockResolvedValue({ data: seferDurumuHam({ kalibrasyon: kalibrasyonHam(1) }) });
    api.post.mockResolvedValue({ error: { status: 409, code: 'SEFER_KALIBRASYON_TAVAN', message: 'x' } });
    useSeferDurumu.setState({ durum: null, sonOkuma: null, okunanUid: null });
    const { r: r2 } = await kur('sefer');
    expect(dugme2(r2)).toHaveLength(1);
    await bas(r2, 'sefer-kalibrasyon-yatir');
    expect(metinler(r2)).toContain('Kalibrasyon en üst basamakta.');
  });

  test('altın yasası: altın YALNIZ PROVEN mührü ve ulaşılmış basamak glifinde', async () => {
    api.get.mockResolvedValue({ data: seferDurumuHam() });
    const { r } = await kur('sefer');
    const altin = temaKur('default').renk.brandGold;
    const altinli = r.root.findAll(n => {
      if (typeof n.type !== 'string') return false;
      const s = StyleSheet.flatten(n.props.style) ?? {};
      return s.color === altin || s.backgroundColor === altin;
    });
    // 2 kart mührü (zemin) + 2 ulaşılmış basamak glifi (yazı).
    expect(altinli).toHaveLength(4);
  });

  test('topla: POST /sefer/topla, sonra sunucudan yeniden okunur', async () => {
    api.get.mockResolvedValue({ data: seferDurumuHam() });
    api.post.mockResolvedValue({ data: { seferId: 'sf-1', toplandi: true, tekrar: false, odenenP1x: 5_100_000 } });
    const { r } = await kur('sefer');
    await bas(r, 'sefer-topla-sf-1');
    expect(api.post).toHaveBeenCalledWith('/sefer/topla', { seferId: 'sf-1' });
    expect(api.get).toHaveBeenCalledTimes(2);
  });

  test('boş durum: "elin boş, yol açık" — kapı LFA\'ya (mağazaya değil)', async () => {
    api.get.mockResolvedValue({ data: seferDurumuHam({ acik: [] }) });
    const { r } = await kur('sefer');
    expect(var_(r, 'sefer-bos')).toBe(true);
    await bas(r, 'sefer-bos-lfa');
    expect(yurut).toHaveBeenCalledWith('lfaPlay', expect.anything());
  });

  test('okunamadı ≠ boş: hata kartı yazılır, boş durum ve katalog uydurulmaz', async () => {
    api.get.mockResolvedValue({ error: { message: 'Network request failed' } });
    const { r } = await kur('sefer');
    expect(var_(r, 'sefer-hata')).toBe(true);
    expect(var_(r, 'sefer-bos')).toBe(false);
    expect(var_(r, 'sefer-slotlar')).toBe(false);
  });

  test('Türkçe: iOS TR tablosu; [K] doktrin damgası EN kalır', async () => {
    mockI18n.language = 'tr';
    api.get.mockResolvedValue({ data: seferDurumuHam() });
    const { r } = await kur('sefer');
    const m = metinler(r);
    expect(m).toContain('SEFER');
    expect(m).toContain('SEFERDEN DÖNDÜ');
    expect(m).toContain('ÖDEDİĞİNİ AL');
    expect(m).toContain('It only pays while it is gone.');
    expect(metin(r, 'sefer-taban-oran')).toBe('TABAN ORAN  $3.200,00/sa'); // TR ayraçları (KARAR 52) + `sefer.rate.perHour` TR `%@/sa`
    expect(m).toContain('1,70x'); // KARAR 52 i + 62 c: çarpan TR virgülle, sonda x
    expect(m).not.toContain('×1.70');
  });
});

describe('HUNT', () => {
  test('başlık + doktrin; hak HAZIR; üç slot: dolu · ilk boş (yönerge) · kapalı (şart, rozetsiz)', async () => {
    api.get.mockResolvedValue({ data: huntDurumuHam() });
    const { r } = await kur('hunt');
    expect(api.get).toHaveBeenCalledWith('/hunt/durum');
    const m = metinler(r);
    expect(m).toEqual(expect.arrayContaining(['HUNT LEDGER', 'One mark at a time.', 'A mark is not a wish. A wish waits. A mark trains.']));
    expect(var_(r, 'hunt-hak-hunt.right.ready')).toBe(true);
    expect(var_(r, 'hunt-hak-lfa')).toBe(false);
    expect(var_(r, 'hunt-slot-1-dolu')).toBe(true);
    expect(var_(r, 'hunt-slot-2-bos')).toBe(true);
    expect(var_(r, 'hunt-slot-3-kapali')).toBe(true);
    expect(metin(r, 'hunt-hedef-1')).toBe('OMEGA_AXE');
    expect(m).toContain('$90,071,992,547,409.93'); // 2^53+1 P1X yuvarlanmadı (dize ÷100)
    expect(metin(r, 'hunt-rozet-1')).toBe('OPEN');
    expect(metin(r, 'hunt-rozet-2')).toBe('EARNED');
    expect(var_(r, 'hunt-rozet-3')).toBe(false);
    expect(metin(r, 'hunt-sart-3')).toBe('Opens by finishing a month inside the top 25 of the monthly board.');
    expect(var_(r, 'hunt-yonerge-2')).toBe(true);
    expect(m).toEqual(expect.arrayContaining(['BOARD LEAN', 'NOTHING HERE IS FOR SALE — NOT THE MARK, NOT THE SLOT, NOT THE LEAN.']));
  });

  test('iki boş slot: yönerge ve koleksiyon kapısı YALNIZ ilkinde (iOS kare dersi)', async () => {
    api.get.mockResolvedValue({ data: huntDurumuHam({ slotlar: [], slotTavani: 3 }) });
    const { r } = await kur('hunt');
    expect(r.root.findAll(n => typeof n.props.testID === 'string' && n.props.testID.startsWith('hunt-yonerge-') && (n.type as unknown) === 'Text')).toHaveLength(1);
    expect(metinler(r).filter(x => x === 'NO MARK YET.')).toHaveLength(3);
    await bas(r, 'hunt-koleksiyon-1');
    expect(yurut).toHaveBeenCalledWith('inventory', expect.anything());
  });

  test('hak YOK: cümle + LFA kapısı; hak HARCANDI: cümle, kapı yok', async () => {
    api.get.mockResolvedValue({ data: huntDurumuHam({ bugunZincirVar: false }) });
    let { r } = await kur('hunt');
    expect(metinler(r)).toContain('Not opened. The first Omegatsu chain of the day opens it.');
    await bas(r, 'hunt-hak-lfa');
    expect(yurut).toHaveBeenCalledWith('lfaPlay', expect.anything());
    act(() => r.unmount());

    useHuntDurumu.setState({ sonOkuma: null });
    api.get.mockResolvedValue({ data: huntDurumuHam({ bugunHarcandi: true }) });
    ({ r } = await kur('hunt'));
    expect(metinler(r)).toContain('Used today. The next first chain opens it again.');
    expect(var_(r, 'hunt-hak-lfa')).toBe(false);
  });

  test('bırak: DELETE /hunt/1 ve yeniden okuma', async () => {
    api.get.mockResolvedValue({ data: huntDurumuHam() });
    api.delete.mockResolvedValue({ data: { slot: 1 } });
    const { r } = await kur('hunt');
    await bas(r, 'hunt-birak-1');
    expect(api.delete).toHaveBeenCalledWith('/hunt/1');
    expect(api.get).toHaveBeenCalledTimes(2);
  });

  test('mağaza değil: ekranda fiyat/satın alma dili yok', async () => {
    api.get.mockResolvedValue({ data: huntDurumuHam() });
    const { r } = await kur('hunt');
    // Mesafe satırı sanal $ yazar (h.34: P1X adı görünmez, KARAR 52) — o bir
    // fiyat değil, iki oyuncu arasındaki servet farkıdır. Yasak olan mağaza
    // dili: satır DIŞINDA `$` yok, satırda da alım/fiyat sözcüğü yok.
    const satir = r.root.findAll(n => typeof n.type === 'string' && /^hunt-mesafe-/.test(String(n.props.testID ?? '')));
    expect(satir.length).toBeGreaterThan(0);
    const satirMetni = satir.flatMap(n => n.findAll(x => (x.type as unknown) === 'Text').map(x => [x.props.children].flat(5).join('')));
    const disari = [...metinler(r)];
    for (const m of satirMetni) {
      const i = disari.indexOf(m);
      expect(i).toBeGreaterThanOrEqual(0); // aynı ağaç: satır metni listede olmalı
      disari.splice(i, 1);
    }
    expect(satirMetni.join(' | ')).toContain('$90,071,992,547,409.93');
    expect(disari.join(' | ')).not.toMatch(/\$|BUY|PURCHASE|GOLD/);
    expect(satirMetni.join(' | ')).not.toMatch(/BUY|PURCHASE|GOLD|PRICE/);
  });

  test('Türkçe tablo', async () => {
    mockI18n.language = 'tr';
    api.get.mockResolvedValue({ data: huntDurumuHam() });
    const { r } = await kur('hunt');
    expect(metinler(r)).toEqual(expect.arrayContaining(['AV DEFTERİ', 'Hazır — günün ilk zinciri açtı.']));
  });
});

describe('tema (yalnız useTema)', () => {
  test.each(['default', 'simple', 'pro'] as SkTemaAdi[])('%s: başlık temanın metin rengini, zemin temanın zeminini taşır', async ad => {
    api.get.mockResolvedValue({ data: seferDurumuHam() });
    const { r } = await kur('sefer', ad);
    const t = temaKur(ad);
    const ekran = r.root.find(n => n.props.testID === 'sefer-ekrani' && typeof n.type === 'string');
    expect(StyleSheet.flatten(ekran.props.style).backgroundColor).toBe(t.renk.zemin);
    const baslik = r.root.find(n => (n.type as unknown) === 'Text' && n.props.children === 'THE OUTBOUND');
    expect(StyleSheet.flatten(baslik.props.style).color).toBe(t.renk.metin);
  });
});
