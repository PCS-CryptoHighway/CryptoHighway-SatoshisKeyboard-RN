/**
 * R-F · küçük parçalar — iOS eşlerine çivili.
 *   F1 ölçek kuralı iOS 543 fikstürüyle (9 oran + 3 boy) · zemin alfası iOS kaynağından
 *   F2 kaydırıcı: iOS `sk_p08_pozisyon_probe.swift` D9 vektörleri (kaynaktan okunur, RN'de koşulur) + render (dokunuş tek karar,
 *      dikey hareket sayfaya kalır, erişim bir adım)
 *   F3 tost süresi iOS `SKBolgeSunum.toastSuresi`; süre dolunca kapanır, yeni kimlik süreyi baştan başlatır
 *   F4 çift dokunuş: süre iOS `birakOnaySuresi`; ilk dokunuş onay sözü, ikincisi yürütür, süre dolunca ilk hâl, meşgulken yok
 *   F5 seçim rolü: segment kilit opaklığı + seçili zemin/kenar iOS kaynağından; uçta adım tuşu kapalı
 *   F6 defter rol → renk tablosu iOS `SKDefterRol.renk` ile birebir
 *   F7 tek ev: parçalar metin yazmaz, sayı biçimlemez, literal renk taşımaz
 */
import React from 'react';
import fs from 'fs';
import path from 'path';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import TestRenderer, { act } from 'react-test-renderer';
import { kardesKaynak, kosullu } from '../../../../../tools/jest/kardesDepo';

jest.mock('i18next', () => ({ language: 'en' }));

import { OLCEK_BOYUTU, OLCEK_ZEMIN_ALFA, esikOrani, olcekOrani } from '../parcalar/SkOlcekCubugu';
import { SkKaydirici, SkAdimSatiri, adimla, adimTuslari, kaydiriciDegeri, kaydiriciOrani, yatayBaskin } from '../parcalar/SkKaydirici';
import { TOAST_SURESI_SN, TrainToast } from '../parcalar/TrainToast';
import { IKI_DOKUNUS_SURESI_SN, SkIkiDokunusTusu, ikiDokunusKarari } from '../parcalar/SkIkiDokunusTusu';
import { KILITLI_OPAKLIK, SkSegmentSecici, segmentHali } from '../parcalar/SkSegmentSecici';
import { SECIM, SkSecimCipi } from '../parcalar/SkSecimCipi';
import { SkSekmeler } from '../parcalar/SkSekmeler';
import { ROL_RENGI } from '../defter/TrainDefter';

const IOS = kardesKaynak('IOS');
const iosVar = spawnSync('git', ['-C', IOS.kok, 'rev-parse', '--git-dir']).status === 0;
const iosOku = (yol: string): string => {
  const r = spawnSync('git', ['-C', IOS.kok, 'show', `${IOS.ref}:${yol}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`iOS ${IOS.ref}:${yol} okunamadı`);
  return r.stdout;
};
const iosSayi = (yol: string, desen: RegExp): number => {
  const m = desen.exec(iosOku(yol));
  if (!m) throw new Error(`${yol}: ${desen} yok`);
  return Number(m[1]);
};
const cizilen: TestRenderer.ReactTestRenderer[] = [];
const ciz = (el: React.ReactElement) => {
  let r: TestRenderer.ReactTestRenderer | undefined;
  act(() => { r = TestRenderer.create(el); });
  cizilen.push(r as TestRenderer.ReactTestRenderer);
  return r as TestRenderer.ReactTestRenderer;
};
afterEach(() => {
  act(() => { cizilen.splice(0).forEach(r => r.unmount()); });
  jest.useRealTimers();
});
/** testID'li öğelerden istenen işlevi taşıyan ilki (bileşen sarmalayıcısı değil, dokunuşu alan öğe). */
const bul = (r: TestRenderer.ReactTestRenderer, id: string, ozellik: string) =>
  r.root.findAll(n => n.props.testID === id && typeof n.props[ozellik] === 'function')[0];
const yazilar = (r: TestRenderer.ReactTestRenderer) =>
  r.root.findAll(n => (n.type as unknown) === 'Text' && typeof n.props.children === 'string').map(n => n.props.children as string);

describe('F1 ölçek çubuğu', () => {
  kosullu(iosVar, 'IOS')('oran, eşik ve boy iOS 543 fikstürüyle', () => {
    const f = JSON.parse(iosOku('tools/numbers/sk_ortak_roller_543_fikstur.json')) as {
      oran: Array<{ ad: string; girdi: number | string | null; oran: number; esik: number | null }>;
      boyut: Array<{ boyut: 'ince' | 'orta' | 'buyuk'; yukseklik: number; cizgiZemini: boolean }>;
    };
    const girdi = (g: number | string | null) => (g === 'nan' ? NaN : g === 'inf' ? Infinity : (g as number | null));
    expect(f.oran.length).toBeGreaterThanOrEqual(9);
    for (const o of f.oran) expect({ ad: o.ad, oran: olcekOrani(girdi(o.girdi)), esik: esikOrani(girdi(o.girdi)) }).toEqual({ ad: o.ad, oran: o.oran, esik: o.esik });
    expect(f.boyut.length).toBe(3);
    for (const b of f.boyut) expect(OLCEK_BOYUTU[b.boyut]).toEqual({ yukseklik: b.yukseklik, cizgiZemini: b.cizgiZemini });
    expect(iosSayi('CryptoHighway/SK/Bilesen/SKOlcekCubugu.swift', /Color\.rdlCizgi\.opacity\(([\d.]+)\)/)).toBe(OLCEK_ZEMIN_ALFA);
  });
});

describe('F2 kaydırıcı', () => {
  kosullu(iosVar, 'IOS')('iOS P08 probe D9 vektörleri RN kuralında', () => {
    const src = iosOku('tools/numbers/sk_p08_pozisyon_probe.swift');
    const d9 = src.split('\n').filter(l => l.includes('"D9'));
    const sayi = (s: string) => (s === '.nan' ? NaN : Number(s));
    let n = 0;
    for (const l of d9) {
      for (const m of l.matchAll(/kaldiracDegeri\(oran: ([-\d.a-z]+), min: (\d+), max: (\d+), adim: (\d+)\) == (\d+|nil)/g)) {
        const [, o, a, b, c, bek] = m;
        // «D9 orta 25»: iOS iki değeri de kabul eder (25 || 26); RN 26 verir (yarım sıfırdan uzağa, Swift `.rounded()`).
        const bulunan = kaydiriciDegeri(sayi(o), Number(a), Number(b), Number(c));
        if (l.includes('D9 orta 25')) expect([25, 26]).toContain(bulunan);
        else expect({ l: l.trim(), bulunan }).toEqual({ l: l.trim(), bulunan: bek === 'nil' ? null : Number(bek) });
        n++;
      }
      for (const m of l.matchAll(/adimla\((\d+), yon: (-?1), min: (\d+), max: (\d+), adim: (\d+)\) == (\d+)/g)) {
        expect(adimla(Number(m[1]), Number(m[2]) as 1 | -1, Number(m[3]), Number(m[4]), Number(m[5]))).toBe(Number(m[6]));
        n++;
      }
      for (const m of l.matchAll(/(!?)SKP08Saf\.yatayBaskin\(dx: ([-\d.a-z]+), dy: ([-\d.]+)\)/g)) {
        expect(yatayBaskin(sayi(m[2]), sayi(m[3]))).toBe(m[1] !== '!');
        n++;
      }
    }
    expect(n).toBeGreaterThanOrEqual(15);
    expect(kaydiriciOrani(25, 1, 50)).toBeCloseTo(24 / 49);
    expect(kaydiriciOrani(5, 5, 5)).toBe(0);
  });
  it('dokunuş tek karar; dikey hareket kaydırıcıya düşmez; erişim artır bir adım', () => {
    const degisti = jest.fn();
    const birakti = jest.fn();
    const r = ciz(<SkKaydirici testID="k" deger={25} min={1} max={50} adim={1} erisimEtiketi="LEVERAGE" erisimDegeri="25x" degisiyor={degisti} birakildi={birakti} />);
    const v = bul(r, 'k', 'onLayout');
    act(() => v.props.onLayout({ nativeEvent: { layout: { width: 200 } } }));
    const iz = (x: number, y = 0) => ({ touchActive: true, startPageX: 0, startPageY: 0, startTimeStamp: 0, currentPageX: x, currentPageY: y, currentTimeStamp: 1, previousPageX: 0, previousPageY: 0, previousTimeStamp: 0 });
    const ev = (x: number, y = 0) => ({
      nativeEvent: { locationX: x, pageX: x, pageY: y, touches: [], changedTouches: [], identifier: 0, timestamp: 1 },
      touchHistory: { touchBank: [iz(x, y)], numberActiveTouches: 1, indexOfSingleActiveTouch: 0, mostRecentTimeStamp: 1 },
    });
    // dikey baskın hareket kaydırıcıya düşmez (sayfa kaydırmasına kalır); yatay kuralı D9 vektörleri yukarıda sınar
    expect(v.props.onMoveShouldSetResponder(ev(3, 40))).toBe(false);
    expect(v.props.onMoveShouldSetResponder).toBeDefined();
    // dokunuş: değer + bırakma, ikisi aynı değer
    act(() => { v.props.onResponderGrant(ev(200)); v.props.onResponderRelease(ev(200)); });
    expect(degisti).toHaveBeenLastCalledWith(50);
    expect(birakti).toHaveBeenLastCalledWith(50);
    act(() => v.props.onAccessibilityAction({ nativeEvent: { actionName: 'increment' } }));
    expect(birakti).toHaveBeenLastCalledWith(26);
    expect(v.props.accessibilityLabel).toBe('LEVERAGE');
    expect(v.props.accessibilityValue).toEqual({ text: '25x' });
  });
});

describe('F3 tost', () => {
  kosullu(iosVar, 'IOS')('süre iOS `SKBolgeSunum.toastSuresi`', () => {
    expect(iosSayi('CryptoHighway/SK/Train/SKBolgeSunum.swift', /static let toastSuresi: Double = ([\d.]+)/)).toBe(TOAST_SURESI_SN);
  });
  it('süre dolunca kapanır; yeni kimlik süreyi baştan başlatır; dokunuş geçirir', () => {
    jest.useFakeTimers();
    const kapandi = jest.fn();
    const r = ciz(<TrainToast icerik={{ id: 'a', metin: 'Zone 2 tested' }} kapandi={kapandi} />);
    expect(yazilar(r)).toEqual(['Zone 2 tested']);
    expect(r.root.findAll(n => n.props.pointerEvents === 'none').length).toBeGreaterThan(0);
    act(() => { jest.advanceTimersByTime(4000); });
    act(() => r.update(<TrainToast icerik={{ id: 'b', metin: 'Zone 3 tested' }} kapandi={kapandi} />));
    act(() => { jest.advanceTimersByTime(4000); });
    expect(kapandi).not.toHaveBeenCalled();
    act(() => { jest.advanceTimersByTime(2000); });
    expect(kapandi).toHaveBeenCalledWith('b');
  });
});

describe('F4 çift dokunuş', () => {
  kosullu(iosVar, 'IOS')('süre iOS `birakOnaySuresi`', () => {
    expect(iosSayi('CryptoHighway/SK/Train/Kalip/SKKalipZamanaYayma.swift', /static let birakOnaySuresi: TimeInterval = ([\d.]+)/)).toBe(IKI_DOKUNUS_SURESI_SN);
  });
  it('karar tablosu ve görünüm', () => {
    expect([ikiDokunusKarari(false, false), ikiDokunusKarari(true, false), ikiDokunusKarari(true, true), ikiDokunusKarari(false, true)]).toEqual(['onayIste', 'yurut', 'yoksay', 'yoksay']);
    jest.useFakeTimers();
    const yurut = jest.fn();
    const r = ciz(<SkIkiDokunusTusu testID="b" etiket="LEAVE CAMPAIGN" onayEtiketi="TAP AGAIN" yurut={yurut} />);
    const bas = () => act(() => bul(r, 'b', 'onPress').props.onPress());
    bas();
    expect(yazilar(r)).toEqual(['TAP AGAIN']);
    expect(yurut).not.toHaveBeenCalled();
    act(() => { jest.advanceTimersByTime(3000); });
    expect(yazilar(r)).toEqual(['LEAVE CAMPAIGN']);
    bas();
    bas();
    expect(yurut).toHaveBeenCalledTimes(1);
    expect(yazilar(r)).toEqual(['LEAVE CAMPAIGN']);
    act(() => r.update(<SkIkiDokunusTusu testID="b" etiket="LEAVE CAMPAIGN" onayEtiketi="TAP AGAIN" yukleniyor yurut={yurut} />));
    bas();
    expect(yazilar(r)).toEqual(['LEAVE CAMPAIGN']);
  });
});

describe('F5 seçim rolü', () => {
  kosullu(iosVar, 'IOS')('kilit opaklığı, seçili zemin ve kenar iOS kaynağından', () => {
    const p06 = iosOku('CryptoHighway/SK/Train/SKP06Parcalari.swift');
    expect(Number(/static var kilitliOpaklik: Double \{ ([\d.]+) \}/.exec(p06)?.[1])).toBe(KILITLI_OPAKLIK);
    const cip = iosOku('CryptoHighway/SK/Bilesen/SKPiyasaParcalari.swift');
    const govde = cip.slice(cip.indexOf('struct SKSecimCipi'));
    expect(Number(/Color\.rdlVurgu\.opacity\(([\d.]+)\)/.exec(govde)?.[1])).toBe(SECIM.seciliZeminAlfa);
    // X200 (iOS 407f9ae8): `lineWidth: secili ? 2 : siradaki != nil ? 1.5 : 1`; X200 öncesi `secili ? 2 : 1` (iki biçim de okunur).
    const kenar = /lineWidth: secili \? (\d) : (?:siradaki != nil \? ([\d.]+) : )?(\d)/.exec(govde);
    expect([Number(kenar?.[1]), Number(kenar?.[3])]).toEqual([SECIM.seciliKenar, SECIM.kenar]);
    if (kenar?.[2] !== undefined) expect(Number(kenar[2])).toBe(SECIM.siradakiKenar);
  });
  it('segment: kilitli grup ve kapalı öğe 0,55 ve dokunulmaz; seçim çağırana; erişim adı yalnız ad', () => {
    expect(segmentHali(true, false)).toEqual({ dokunur: true, opaklik: 1 });
    expect(segmentHali(false, false)).toEqual({ dokunur: false, opaklik: 0.55 });
    expect(segmentHali(true, true)).toEqual({ dokunur: false, opaklik: 0.55 });
    const sec = jest.fn();
    const r = ciz(<SkSegmentSecici testID="s" ogeler={[{ deger: 'BTC', ad: 'BTC', alt: '$81,108.11' }, { deger: 'ETH', ad: 'ETH' }]} secili="BTC" kapali={['ETH']} sec={sec} />);
    const btc = bul(r, 's-BTC', 'onPress');
    expect(btc.props.accessibilityLabel).toBe('BTC');
    expect(btc.props.accessibilityValue).toEqual({ text: '$81,108.11' });
    expect(bul(r, 's-ETH', 'onPress').props.disabled).toBe(true);
    act(() => btc.props.onPress());
    expect(sec).toHaveBeenCalledWith('BTC');
  });
  it('çip ve sekme yalnız çağıranın sözünü çizer; sekme sessiz', () => {
    const sec = jest.fn();
    const c = ciz(<SkSecimCipi testID="c" metin="2x" secili sec={sec} />);
    expect(yazilar(c)).toEqual(['2x']);
    expect(bul(c, 'c', 'onPress').props.accessibilityState).toEqual({ selected: true });
    const s = ciz(<SkSekmeler testID="t" sekmeler={[{ anahtar: 'BTCUSDT', ust: 'BTC', alt: 'HELD', altRol: 'veri' }]} gosterilen="BTCUSDT" sec={sec} />);
    expect(yazilar(s)).toEqual(['BTC', 'HELD']);
    act(() => bul(s, 't-BTCUSDT', 'onPress').props.onPress());
    expect(sec).toHaveBeenCalledWith('BTCUSDT');
  });
  it('adım satırı: uçta tuş kapalı, değer metni çağırandan', () => {
    expect(adimTuslari(0, 5)).toEqual({ eksi: false, arti: true });
    expect(adimTuslari(4, 5)).toEqual({ eksi: true, arti: false });
    expect(adimTuslari(2, 5, true)).toEqual({ eksi: false, arti: false });
    const sec = jest.fn();
    const r = ciz(<SkAdimSatiri testID="a" etiket="TAKE-PROFIT" degerMetni="1.50x" degerRengi="#000000" sira={0} adet={3} sec={sec} />);
    expect(yazilar(r)).toEqual(['TAKE-PROFIT', '−', '1.50x', '+']);
  });
});

describe('F6 defter rol → renk tablosu', () => {
  kosullu(iosVar, 'IOS')('iOS `SKDefterRol.renk` ile birebir', () => {
    const src = iosOku('CryptoHighway/SK/Train/SKTrainRolGorunumu.swift');
    const govde = /var renk: Color \{([\s\S]*?)\n {4}\}/.exec(src)?.[1] ?? '';
    const ios: Record<string, string> = {};
    for (const m of govde.matchAll(/case ([^:]+): return \.rdl(\w+)/g)) {
      for (const ad of m[1].split(',').map(x => x.trim().replace(/^\./, ''))) ios[ad] = m[2].charAt(0).toLowerCase() + m[2].slice(1);
    }
    expect(Object.keys(ios).length).toBe(7);
    expect(ROL_RENGI).toEqual(ios);
  });
});

describe('F7 tek ev', () => {
  it('parçalar metin yazmaz, sayı biçimlemez, literal renk taşımaz', () => {
    const kok = path.join(__dirname, '..', 'parcalar');
    const dosyalar = fs.readdirSync(kok);
    expect(dosyalar.sort()).toEqual(['SkIkiDokunusTusu.tsx', 'SkKaydirici.tsx', 'SkOlcekCubugu.tsx', 'SkSecimCipi.tsx', 'SkSegmentSecici.tsx', 'SkSekmeler.tsx', 'TrainToast.tsx']);
    for (const d of dosyalar) {
      const src = fs.readFileSync(path.join(kok, d), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect({ d, ihlal: src.match(/\bt\(|\btf\(|cogulTf|sayiMetni|fiyatDolar|p1x\w*\(|#[0-9a-fA-F]{3,8}\b|rgba?\(/g) }).toEqual({ d, ihlal: null });
    }
  });
});
