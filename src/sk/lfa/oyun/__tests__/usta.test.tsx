/**
 * X114-D4-4 · LFA ustası ve odası (iOS `ReaderFigure` .kapuson + `ReaderPresence` +
 * `LFAPlayView.focusChamberAura`), A-5 «katman» tekniği.
 * iOS sayıları · ölçü (X107 koniSonuY) · katman kuralı (her karede yol çizimi yok) · çizim sayısı ·
 * koç payı · aura katmanları · vuruş / şok halkası · hareket kapıları.
 */
import React from 'react';
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import { AccessibilityInfo, Animated } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { kosullu, kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import { useLFAStore } from '../../../../store/LFA/LFAStore';
import { useSecimler } from '../../../ekranlar/salon/secimler';
import { HAT_RENGI } from '../../../ekranlar/salon/kimlik';
import { tuketiciVarMi, useEfektAyarlari, __tuketicileriSifirla } from '../../../ekranlar/ayarlar/efekt';
import * as olcu from '../usta/olcu';
import { FAZ_OLCEGI, FAZ_VARLIGI, LENTO_PAYI, USTA_MUREKKEP, kapusonGeometrisi, kapusonOlcu, koniSonuY } from '../usta/olcu';
import { Usta } from '../usta/Usta';
import { AURA_KUTU, CEKIRDEK_R, ETEK_R, GOVDE_R, NEFES, OdaAurasi, SOK_CAP, SOK_SN, VURUS, odaDokunus } from '../oda/OdaAurasi';
import { useOyunYerlesimi, selectLfaFazi } from '../yerlesim';
import { KOC_KUTU_BOYU, kocUstPay } from '../koc/kocPayi';
import { LfaOyunEkrani } from '../LfaOyunEkrani';
// Blok 563: ekranın lento şeridi mod kartını (gezinme kancası) taşır; testte gezinme kabı yok.
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn(), dispatch: jest.fn() }),
  useIsFocused: () => true,
}));


const IOS = kardesKaynak('IOS');
const iosVar = spawnSync('git', ['-C', IOS.kok, 'rev-parse', '--git-dir']).status === 0;
const iosOku = (yol: string) =>
  spawnSync('git', ['-C', IOS.kok, 'show', `${IOS.ref}:CryptoHighway/${yol}`], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  }).stdout;

// ── iOS kaynağı ─────────────────────────────────────────────────────────────

kosullu(iosVar, 'IOS')('usta: iOS ReaderFigure / ReaderPresence sayıları', () => {
  const f = iosOku('NewComponents/Reader/ReaderFigure.swift');
  expect(f).toMatch(/let w = min\(ekran\.width \* 0\.52, ekran\.height \* 0\.48\)\s*return \(w, w \* 1\.077\)/);
  expect(f).toMatch(/static let tepeOrani: CGFloat = 0\.14/);
  expect(f).toMatch(/static let koniSonuOrani: CGFloat = 0\.80/);
  expect(f).toMatch(/ustY \+ \(koniSonuOrani - tepeOrani\) \* kapusonOlcu\(ekran: ekran\)\.h \* olcek/);
  expect(f).toMatch(/1\.0 \+ 0\.02 \* sin\(time \* 2\.0\)/);
  expect(f).toMatch(/sin\(time \* 2\.5\) \* 2\.0/);
  expect(f).toMatch(/0\.55 \+ 0\.45 \* \(0\.5 \+ 0\.5 \* sin\(time \* 1\.3\)\)/);
  // drawKapuson geometrisi
  const k = f.slice(f.indexOf('private func drawKapuson'), f.indexOf('// MARK: - V3'));
  for (const d of [
    /let hoodBot = h \* 0\.54/,
    /x: cx - w \* 0\.21 \* breathe, y: hoodBot\),\s*control: CGPoint\(x: cx - w \* 0\.26, y: h \* 0\.24\)/,
    /control: CGPoint\(x: cx, y: hoodBot \+ h \* 0\.05\)/,
    /readerInk\.opacity\(0\.9\), Color\.black\.opacity\(0\.92\)/,
    /accent\.opacity\(0\.7\)\), lineWidth: 1\.4/,
    /CGPoint\(x: cx, y: h \* 0\.37 \+ bob\)/,
    /x: faceC\.x - w \* 0\.11, y: faceC\.y - h \* 0\.09,\s*width: w \* 0\.22, height: h \* 0\.18/,
    /Color\.black\.opacity\(0\.95\)/,
    /let sTop = hoodBot - h \* 0\.01 \+ bob \* 0\.5, sBot = h \* Self\.koniSonuOrani/,
    /cx - w \* 0\.15, y: sTop/,
    /cx \+ w \* 0\.34, y: sBot/,
    /readerInk\.opacity\(0\.85\), Color\.readerInk\.opacity\(0\.35\)/,
    /accent\.opacity\(0\.4\)\), lineWidth: 1\.1/,
    /let tabanX = ox \+ cx \+ w \* 0\.035/,
    /let haloR = w \* 0\.045/,
    /accent\.opacity\(0\.5 \* gazePulse\)/,
    /x: gozC\.x - w \* 0\.018, y: gozC\.y - w \* 0\.007,\s*width: w \* 0\.036, height: w \* 0\.014/,
    /\.white\.opacity\(0\.9 \* gazePulse\)/,
    /let oy = ustY\.map \{ max\(0, \$0 - h \* Self\.tepeOrani\) \}/,
  ]) expect(k).toMatch(d);

  const p = iosOku('NewComponents/Reader/ReaderPresence.swift');
  expect(p).toMatch(/case \.idle: return 0\.90\s*case \.active: return 1\.00\s*case \.ultimate: return 1\.07\s*case \.omegatsu: return 1\.12/);
  expect(p).toMatch(/case \.idle: return \(0\.30, Self\.olcek\(phase\), 0\)/);
  expect(p).toMatch(/case \.active: return \(0\.55, Self\.olcek\(phase\), -4\)/);
  expect(p).toMatch(/case \.ultimate: return \(0\.75, Self\.olcek\(phase\), -8\)/);
  expect(p).toMatch(/case \.omegatsu: return \(0\.90, Self\.olcek\(phase\), -10\)/);
  expect(p).toMatch(/eyeFree: false/);
  expect(p).toMatch(/let paused = !EffectsSettings\.ambientOn \|\| reduceMotion/);
  expect(p).toMatch(/\.animation\(RDLMotion\.honest\(RDLMotion\.panel\), value: phase\)/);

  const renk = iosOku('Extensions&Enums/Color.swift');
  expect(renk).toMatch(new RegExp(`static let readerInk = Color\\(hex: "${USTA_MUREKKEP.slice(1)}"\\)`));
  // Aksan: kuşanılan hattın rengi, yoksa nötr oda vurgusu
  const oda = iosOku('Components/LFAGame/FocusChamberEnvironment.swift');
  expect(oda).toMatch(/accent: cfg\?\.accent \?\? \.brandCyan/);
  expect(oda).toMatch(/accent: Color\.rdlVurgu, motif: \.chamber/);
});

kosullu(iosVar, 'IOS')('oda: iOS focusChamberAura sayıları + lento payı + faz aksanı', () => {
  const s = iosOku('View/Main/Game/LFAPlayView.swift');
  const a = s.slice(s.indexOf('private var focusChamberAura'), s.indexOf('// MARK: - Mind Coach'));
  for (const d of [
    /accent\.opacity\(0\.06 \+ breath \* 0\.55\), accent\.opacity\(0\.02\), \.clear/,
    /endRadius: normalize\(240\)/,
    /accent\.opacity\(0\.10 \+ breath \+ flash \* 0\.30\), accent\.opacity\(0\.04 \+ flash \* 0\.10\), \.clear/,
    /endRadius: normalize\(160\) \+ flash \* normalize\(28\)/,
    /Color\.white\.opacity\(0\.10 \+ flash \* 0\.42\), accent\.opacity\(0\.14 \+ flash \* 0\.30\), \.clear/,
    /endRadius: normalize\(80\) \+ flash \* normalize\(22\)/,
    /\.stroke\(accent\.opacity\(\(1 - tierRing\) \* 0\.5\), lineWidth: normalize\(2\)\)/,
    /\.scaleEffect\(0\.6 \+ tierRing \* 0\.9\)/,
    /\.frame\(width: normalize\(180\), height: normalize\(180\)\)/,
    /\.frame\(width: normalize\(500\), height: normalize\(500\)\)/,
    /if ambient \{\s*RadialGradient/,
  ]) expect(a).toMatch(d);
  expect(s).toMatch(/@State private var glowBreath: Double = 0\.10/);
  expect(s).toMatch(/withAnimation\(\.easeInOut\(duration: 2\.6\)\.repeatForever\(autoreverses: true\)\) \{\s*glowBreath = 0\.22/);
  expect(s).toMatch(/withAnimation\(\.easeOut\(duration: 0\.16\)\) \{\s*chamberFlash = 1\.0/);
  expect(s).toMatch(/now\(\) \+ 0\.12\) \{\s*withAnimation\(RDLMotion\.honest\(RDLMotion\.arrive\)\) \{\s*chamberFlash = 0\.0/);
  expect(s).toMatch(/withAnimation\(\.easeOut\(duration: 0\.55\)\) \{ tierRing = 1 \}/);
  expect(s).toMatch(/if newTier\.rawValue > oldTier\.rawValue, !reduceMotion \{/);
  expect(s).toMatch(/readerUstY: lentoAltY\.map \{ \$0 \+ normalizeHeight\(12\) \}/);
  expect(s).toMatch(/if lfaStore\.canOmegatsu \{ return Color\.brandPurple \}\s*\/\/[^\n]*\n\s*if lfaStore\.canUltimate \{ return Color\.brandAmber \}/);
  expect(s).toMatch(/ReaderFigure\.koniSonuY\(ustY: lento \+ normalizeHeight\(12\) - oda\.minY, ekran: oda\.size,\s*olcek: ReaderPresence\.olcek\(lfaPhase\)\)/);
  // RN sabitleri aynı sayılar
  expect([ETEK_R, GOVDE_R, CEKIRDEK_R, SOK_CAP, AURA_KUTU, SOK_SN, LENTO_PAYI]).toEqual([240, 160, 80, 180, 500, 0.55, 12]);
  expect([NEFES.taban, NEFES.tepe, NEFES.yarimSn, VURUS.girisSn, VURUS.bekleSn]).toEqual([0.1, 0.22, 2.6, 0.16, 0.12]);
});

// ── Ölçü ────────────────────────────────────────────────────────────────────

describe('ölçü (X107 tek kaynak)', () => {
  it('figür alanı: genişlik 0,52 W (en çok 0,48 H), boy 1,077 katı', () => {
    expect(kapusonOlcu({ w: 400, h: 800 })).toEqual({ w: 208, h: 208 * 1.077 });
    expect(kapusonOlcu({ w: 1000, h: 800 }).w).toBe(384);
  });
  it('koni sonu = ustY + (0,80 − 0,14) · h · ölçek; faz ölçekleri ve varlık', () => {
    const h = 208 * 1.077;
    expect(koniSonuY(12, { w: 400, h: 800 }, 1)).toBeCloseTo(12 + 0.66 * h, 6);
    expect(koniSonuY(12, { w: 400, h: 800 }, FAZ_OLCEGI.omegatsu)).toBeCloseTo(12 + 0.66 * h * 1.12, 6);
    expect(FAZ_OLCEGI).toEqual({ idle: 0.9, active: 1, ultimate: 1.07, omegatsu: 1.12 });
    expect(Object.values(FAZ_VARLIGI).map(v => [v.opaklik, v.kalkis])).toEqual([[0.3, 0], [0.55, -4], [0.75, -8], [0.9, -10]]);
  });
  it('geometri: tepe ustY\'ye oturur, koni sonu omuz tabanıdır, göz kuyu içinde', () => {
    const g = kapusonGeometrisi({ w: 400, h: 800 }, LENTO_PAYI);
    expect(g.tepeY).toBeCloseTo(LENTO_PAYI, 6);
    expect(g.omuzAlt).toBeCloseTo(koniSonuY(LENTO_PAYI, { w: 400, h: 800 }, 1), 6);
    expect(g.cx).toBe(200);
    expect(Math.abs(g.goz.cx - g.yuz.cx)).toBeLessThan(g.yuz.rx);
    // RN odası lentoda başlar: figür alanının boş üst payı tuvalin üstüne taşar, tepe yine ustY'de
    // (iOS `max(0, …)` kırpması iOS odasında tetiklenmez; RN'de tetiklenseydi koni sonu ayrışırdı).
    expect(g.oy).toBeLessThan(0);
    expect(g.tepeY).toBeGreaterThan(0);
  });
});

// ── A-5 katman kuralı (iOS sicak_yol eşi) ───────────────────────────────────

describe('A-5 katman kuralı: her karede yol çizimi yok', () => {
  const kok = join(__dirname, '..');
  const kaynaklar = ['usta', 'oda'].flatMap(d =>
    readdirSync(join(kok, d)).filter(f => /\.tsx?$/.test(f)).map(f => [`${d}/${f}`, readFileSync(join(kok, d, f), 'utf8')] as const),
  );
  it('usta/ ve oda/ kaynakları bulundu', () => {
    expect(kaynaklar.map(k => k[0]).sort()).toEqual([
      'oda/Amblem.tsx',
      'oda/OdaAurasi.tsx',
      'oda/OdaDunyasi.tsx',
      'oda/dunya.ts',
      'usta/Usta.tsx',
      'usta/olcu.ts',
    ]);
  });
  it.each(kaynaklar)('%s: animatedProps / kare geri çağrısı / JS saati / durum yok', (_ad, src) => {
    const kod = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    expect(kod).not.toMatch(/animatedProps|useAnimatedProps|useFrameCallback|requestAnimationFrame|setInterval|setTimeout|useState\(/);
    expect(kod).not.toMatch(/useNativeDriver:\s*false/);
    // Her Animated.timing / spring yerel sürücüde.
    const anim = [...kod.matchAll(/Animated\.(timing|spring)\(/g)].length;
    const yerel = [...kod.matchAll(/useNativeDriver:\s*true/g)].length;
    expect(yerel).toBeGreaterThanOrEqual(anim);
  });
  it('ek donanım dokusu YOK (emülatörde ölçüldü: usta + aura dokulu p50 48 ms / yavaş UI 154, dokusuz 23 ms / 0)', () => {
    for (const [, src] of kaynaklar) expect(src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')).not.toMatch(/renderToHardwareTextureAndroid|shouldRasterizeIOS/);
  });
});

// ── Ekran ───────────────────────────────────────────────────────────────────

const gonder = { sendNormal: jest.fn(), sendDash: jest.fn(), sendUltimate: jest.fn(), sendOnegetsu: jest.fn(), sendOmegatsu: jest.fn() };
const ilk = useLFAStore.getState();
const ODA = { w: 400, h: 800 };

const bul = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => n.props.testID === id && typeof n.type === 'string');
const stil = (n: ReactTestRenderer.ReactTestInstance) => Object.assign({}, ...[n.props.style].flat(5).filter(Boolean));
const ciz = (el: React.ReactElement) => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => { r = ReactTestRenderer.create(el); });
  return r;
};
const durakRenkleri = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll(n => n.props.stopColor !== undefined && typeof n.type !== 'string').map(n => n.props.stopColor as string);

describe('usta ve oda ekranda', () => {
  let azHareket = false;
  beforeEach(() => {
    jest.useFakeTimers();
    azHareket = false;
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockImplementation(() => Promise.resolve(azHareket));
    __tuketicileriSifirla();
    act(() => {
      useLFAStore.setState({ ...ilk, ...gonder, rawCombo: '0', canUltimate: false, canOmegatsu: false, isOmegatsuActive: false });
      useOyunYerlesimi.setState({ oda: null, komboUstY: null });
      useSecimler.setState({ yururluk: null });
      useEfektAyarlari.setState({ ambient: true, motion: true });
    });
  });
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('oda ölçülmeden usta çizilmez; ölçülünce iki katman, dokunuşa ve a11y\'ye görünmez', () => {
    const r = ciz(<Usta />);
    expect(bul(r, 'lfa-usta')).toHaveLength(0);
    act(() => useOyunYerlesimi.getState().odaOlc(ODA));
    const kap = bul(r, 'lfa-usta')[0];
    expect(kap.props.pointerEvents).toBe('none');
    expect(kap.props.importantForAccessibility).toBe('no-hide-descendants');
    expect(bul(r, 'lfa-usta-govde')).toHaveLength(1);
    expect(bul(r, 'lfa-usta-goz')).toHaveLength(1);
    // Boşta: opaklık 0,30, ölçek 0,90 tepeden (öteleme dayanağı = lento payı − tuval ortası).
    const g = stil(bul(r, 'lfa-usta-govde')[0]);
    expect(g.opacity).toBeCloseTo(0.3, 6);
    const dy = LENTO_PAYI - ODA.h / 2;
    expect(g.transform.slice(0, 4)).toEqual([{ translateY: 0 }, { translateY: dy }, { scale: 0.9 }, { translateY: -dy }]);
    act(() => r.unmount());
  });

  it('kombo saydıkça ve faz değişince yollar YENİDEN ÇİZİLMEZ; yalnız aksan değişince çizilir', () => {
    act(() => useOyunYerlesimi.getState().odaOlc(ODA));
    const casus = jest.spyOn(olcu, 'kapusonGeometrisi');
    const r = ciz(<Usta />);
    const ilkCizim = casus.mock.calls.length;
    expect(ilkCizim).toBe(2); // gövde + göz
    act(() => { for (let i = 1; i <= 40; i++) useLFAStore.setState({ rawCombo: String(i) }); });
    act(() => useLFAStore.setState({ canUltimate: true }));
    act(() => useLFAStore.setState({ canOmegatsu: true }));
    expect(casus.mock.calls.length).toBe(ilkCizim);
    expect(bul(r, 'lfa-usta-govde')).toHaveLength(1);
    const katmanOnce = bul(r, 'lfa-usta-govde')[0];
    // Kuşanılan hat → aksan değişir → bir kez yeniden çizim, donanım katmanı yeniden kurulur.
    act(() => useSecimler.setState({ yururluk: 'tempest' }));
    expect(bul(r, 'lfa-usta-govde')[0]).not.toBe(katmanOnce);
    expect(casus.mock.calls.length).toBe(ilkCizim + 2);
    expect(durakRenkleri(r)).toContain(HAT_RENGI.tempest);
    act(() => r.unmount());
  });

  it('faz seçicisi iOS lfaPhase önceliğiyle', () => {
    const s = { isOmegatsuActive: false, canOmegatsu: false, canUltimate: false, rawCombo: '0' };
    expect(selectLfaFazi(s)).toBe('idle');
    expect(selectLfaFazi({ ...s, rawCombo: '3' })).toBe('active');
    expect(selectLfaFazi({ ...s, rawCombo: '3', canUltimate: true })).toBe('ultimate');
    expect(selectLfaFazi({ ...s, canUltimate: true, isOmegatsuActive: true })).toBe('omegatsu');
  });

  it('ortam açık: nefes/salınım/göz döngüleri yerel sürücüde; ambient kapalı → döngü yok, kanal okunur', () => {
    act(() => useOyunYerlesimi.getState().odaOlc(ODA));
    const dongu = jest.spyOn(Animated, 'loop');
    const r = ciz(<Usta />);
    act(() => { jest.advanceTimersByTime(0); });
    expect(dongu).toHaveBeenCalledTimes(3);
    expect(tuketiciVarMi('ambient')).toBe(true);
    expect(tuketiciVarMi('motion')).toBe(true);
    dongu.mockClear();
    act(() => useEfektAyarlari.setState({ ambient: false }));
    expect(dongu).not.toHaveBeenCalled();
    act(() => r.unmount());
  });

  it('Reduce Motion: usta döngüsüz, şok halkası atmaz', async () => {
    azHareket = true;
    act(() => useOyunYerlesimi.getState().odaOlc(ODA));
    const dongu = jest.spyOn(Animated, 'loop');
    const r = ciz(<><Usta /><OdaAurasi /></>);
    await act(async () => { await Promise.resolve(); });
    dongu.mockClear();
    const zaman = jest.spyOn(Animated, 'timing');
    act(() => useLFAStore.setState({ rawCombo: '1' })); // idle → SPARK: kademe yukarı
    expect(zaman.mock.calls.filter(c => c[1].duration === SOK_SN * 1000)).toHaveLength(0);
    expect(dongu).not.toHaveBeenCalled();
    act(() => r.unmount());
  });

  it('koç payı ustanın koni sonundan (fazın ölçeğiyle), sayı bloğunu geçmez', () => {
    act(() => {
      useOyunYerlesimi.getState().odaOlc(ODA);
      useOyunYerlesimi.getState().komboOlc(500);
    });
    const r = ciz(<LfaOyunEkrani />);
    const k = r.root.findAll(n => n.props.testID === 'lfa-koc' && typeof n.type === 'string')[0];
    const bek = koniSonuY(LENTO_PAYI, ODA, FAZ_OLCEGI.idle) + 4;
    expect(stil(k).transform[0].translateY).toBeCloseTo(bek, 6);
    expect(kocUstPay({ koniSonuY: koniSonuY(LENTO_PAYI, ODA, 0.9), oyunUstY: 0, komboUstY: 100 })).toBe(100 - KOC_KUTU_BOYU);
    act(() => r.unmount());
  });

  it('oda: üç radyal + şok halkası; aksan fazdan (vurgu → kehribar → menekşe); sayı yerine konumlu', () => {
    const r = ciz(<OdaAurasi />);
    expect(bul(r, 'lfa-oda-aura')).toHaveLength(0); // yerleşim ölçülmeden çizilmez
    act(() => {
      useOyunYerlesimi.getState().odaOlc(ODA);
      useOyunYerlesimi.getState().komboOlc(500);
    });
    const kutu = bul(r, 'lfa-oda-aura')[0];
    expect(kutu.props.pointerEvents).toBe('none');
    // Merkez = sayı yerinin ortası (komboUstY + 86/2), yatayda oda ortası.
    expect(stil(kutu)).toMatchObject({ position: 'absolute', width: AURA_KUTU, height: AURA_KUTU, left: ODA.w / 2 - 250, top: 500 + 43 - 250 });
    for (const id of ['lfa-oda-etek', 'lfa-oda-govde', 'lfa-oda-govde-nefes', 'lfa-oda-cekirdek', 'lfa-oda-vurus', 'lfa-oda-sok']) {
      expect(bul(r, id)).toHaveLength(1);
    }
    const once = new Set(durakRenkleri(r));
    // Android donanım dokusu içindeki SVG değişince tazelenmiyor (emülatörde ölçüldü): aksan değişince
    // katmanlar YENİDEN KURULUR (yeni örnek); kombo saydıkça kurulmaz.
    const govdeOnce = bul(r, 'lfa-oda-govde')[0];
    act(() => useLFAStore.setState({ rawCombo: '3' }));
    expect(bul(r, 'lfa-oda-govde')[0]).toBe(govdeOnce);
    act(() => useLFAStore.setState({ canUltimate: true }));
    expect(bul(r, 'lfa-oda-govde')[0]).not.toBe(govdeOnce);
    const ulti = new Set(durakRenkleri(r));
    act(() => useLFAStore.setState({ canOmegatsu: true }));
    const omeg = new Set(durakRenkleri(r));
    expect([...ulti].some(x => !once.has(x))).toBe(true);
    expect([...omeg].some(x => !ulti.has(x))).toBe(true);
    // Ambient kapalı: etek ve nefes payı çizilmez; taban ve vuruş kalır (iOS V23(a)).
    act(() => useEfektAyarlari.setState({ ambient: false }));
    expect(bul(r, 'lfa-oda-etek')).toHaveLength(0);
    expect(bul(r, 'lfa-oda-govde-nefes')).toHaveLength(0);
    expect(bul(r, 'lfa-oda-cekirdek')).toHaveLength(1);
    expect(bul(r, 'lfa-oda-vurus')).toHaveLength(1);
    act(() => r.unmount());
  });

  it('vuruş: dokunuş tek yerel dizi başlatır (0,12 sn → 0,907, sonra 0,45 sn → 0); şok yalnız kademe yukarı', async () => {
    act(() => {
      useOyunYerlesimi.getState().odaOlc(ODA);
      useOyunYerlesimi.getState().komboOlc(500);
    });
    const r = ciz(<OdaAurasi />);
    await act(async () => { await Promise.resolve(); });
    const zaman = jest.spyOn(Animated, 'timing');
    const dizi = jest.spyOn(Animated, 'sequence');
    act(() => odaDokunus());
    // Dönüş önce kurulur (kapıya göre), dizi giriş → dönüş sırasıyla koşar.
    const v = zaman.mock.calls.map(c => [c[1].toValue, c[1].duration, c[1].useNativeDriver]);
    expect(v).toEqual([[0, 450, true], [VURUS.kesilen, 120, true]]);
    expect(dizi).toHaveBeenCalledTimes(1);
    expect(dizi.mock.calls[0][0]).toEqual([zaman.mock.results[1].value, zaman.mock.results[0].value]);
    zaman.mockClear();
    act(() => useLFAStore.setState({ rawCombo: '5' })); // 0 → SPARK
    expect(zaman.mock.calls.filter(c => c[1].duration === 550)).toHaveLength(1);
    zaman.mockClear();
    act(() => useLFAStore.setState({ rawCombo: '6' })); // aynı kademe
    act(() => useLFAStore.setState({ rawCombo: '0' })); // aşağı
    expect(zaman.mock.calls.filter(c => c[1].duration === 550)).toHaveLength(0);
    act(() => r.unmount());
    // Ekran yoksa tetik iş yapmaz.
    zaman.mockClear();
    odaDokunus();
    expect(zaman).not.toHaveBeenCalled();
  });

  it('ekranda: usta ve aura yüzeyin ALTINDA (kökte); dokunuş ustayı, aurayı ve kökü yeniden çizmez', () => {
    act(() => {
      useOyunYerlesimi.getState().odaOlc(ODA);
      useOyunYerlesimi.getState().komboOlc(500);
    });
    const casus = jest.spyOn(olcu, 'kapusonGeometrisi');
    const r = ciz(<LfaOyunEkrani />);
    const kok = r.root.findAll(n => n.props.testID === 'lfa-oyun-ekrani' && typeof n.type === 'string')[0];
    const sira = (kok.children as ReactTestRenderer.ReactTestInstance[]).map(c =>
      c.findAll(n => typeof n.props.testID === 'string', { deep: true })[0]?.props.testID,
    );
    expect(sira.indexOf('lfa-usta')).toBeGreaterThanOrEqual(0);
    expect(sira.indexOf('lfa-usta')).toBeLessThan(sira.indexOf('lfa-oda-aura'));
    expect(sira.indexOf('lfa-oda-aura')).toBeLessThan(sira.indexOf('lfa-oyun-yuzey'));
    // Aura sayı kutusunun İÇİNDE değil (orada her nefes karesi sayıyı yeniden kaydettiriyordu, ölçüldü).
    expect(bul(r, 'lfa-oyun-kombo')[0].findAll(n => n.props.testID === 'lfa-oda-aura')).toHaveLength(0);
    const ilkCizim = casus.mock.calls.length;
    const kokOnce = kok.props;
    const yuzey = bul(r, 'lfa-oyun-yuzey')[0];
    const zaman = jest.spyOn(Animated, 'timing');
    // Aura ve usta gövdesi render'da interpolasyon kurar: dokunuşta hiç kurulmuyorsa çizilmediler.
    const ara = jest.spyOn(Animated.Value.prototype, 'interpolate');
    // Sayı gerçekten artsın: sayı bloğu (auranın ebeveyni) her dokunuşta çizilir.
    const art = () => useLFAStore.setState(s => ({ rawCombo: String(Number(s.rawCombo) + 1) }));
    gonder.sendNormal.mockImplementation(art);
    gonder.sendDash.mockImplementation(art);
    act(() => {
      for (let i = 0; i < 10; i++) {
        const t = { identifier: i, pageX: 100, pageY: 300 };
        yuzey.props.onTouchStart({ nativeEvent: { changedTouches: [t] } });
        yuzey.props.onTouchEnd({ nativeEvent: { changedTouches: [i === 9 ? { ...t, pageX: 160 } : t] } }); // sonuncusu Dash
      }
    });
    expect(gonder.sendNormal).toHaveBeenCalledTimes(9);
    expect(gonder.sendDash).toHaveBeenCalledTimes(1);
    expect(useLFAStore.getState().rawCombo).toBe('10');
    expect(zaman.mock.calls.filter(c => c[1].toValue === VURUS.kesilen)).toHaveLength(10); // dokunuş + kaydırma: oda cevabı
    expect(casus.mock.calls.length).toBe(ilkCizim);
    // Aura render'ı şok halkası ölçeğini (0,6 → 1,5) her çizimde kurar; dokunuşta (kademe değişse de,
    // yerleşim aynıysa) hiç kurulmadı. (Koç satırı kendi solmasında çizilir — bu dilimin dışı, süzülür.)
    const auraCizimi = () => ara.mock.calls.filter(c => JSON.stringify(c[0].outputRange) === '[0.6,1.5]');
    expect(auraCizimi()).toHaveLength(0);
    expect(r.root.findAll(n => n.props.testID === 'lfa-oyun-ekrani' && typeof n.type === 'string')[0].props).toBe(kokOnce);
    // Kök yeniden çizilse de (alt pay değişti) usta ve aura memo: yeniden çizilmez.
    act(() => r.update(<LfaOyunEkrani altPay={30} />));
    expect(auraCizimi()).toHaveLength(0);
    expect(casus.mock.calls.length).toBe(ilkCizim);
    act(() => r.unmount());
  });
});
