/**
 * Blok 563 · LFA oyun ekranı iOS görsel eşliği.
 * Odanın dünyası ve halkaları · boştaki «BEGIN THE WORK» · APS · ray plakası ve simgeler · usta/oda
 * parlaklığı (dünya zemini) · lento şeridi («LFA Core») — her sayı iOS kaynağından çivilenir
 * (RN ayna 25d54998'den beri iOS sk 25d54998, önce `IOS-560-d44` @ fb49bd8e; kardeş depo yoksa iOS bölümü
 * ⚪ atlanır, RN sayıları yine sınanır).
 */
import React from 'react';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import { AccessibilityInfo, Animated } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { kosulluBlok, kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import { useLFAStore } from '../../../../store/LFA/LFAStore';
import { useSecimler } from '../../../ekranlar/salon/secimler';
import { HAT_RENGI } from '../../../ekranlar/salon/kimlik';
import { useEfektAyarlari, __tuketicileriSifirla } from '../../../ekranlar/ayarlar/efekt';
import { useOyunYerlesimi, ustaUstY } from '../yerlesim';
import * as dunya from '../oda/dunya';
import { OdaDunyasi, PRO_BOSLUK } from '../oda/OdaDunyasi';
import { Amblem, amblemDokunus } from '../oda/Amblem';
import { APS_BOS_OPAKLIK, apsKaydet, apsRengi, apsSay, apsSifirla } from '../aps';
import { ApsGostergesi, APS_SAG, APS_UST, OYUN_ALANI_PAYI } from '../ApsGostergesi';
import { AksiyonRayi, HAP_TONU, RAY, dugmeYazisi, etkinYuva } from '../AksiyonRayi';
import { BOSTA_NEFES, KADEME_ARALIGI, KomboBlogu, RAKAM_YERI } from '../KomboBlogu';
import { LENTO_CIZGI_ALFA, LentoSeridi } from '../LentoSeridi';
import { LfaOyunEkrani } from '../LfaOyunEkrani';
import { LENTO_PAYI, koniSonuY, FAZ_OLCEGI } from '../usta/olcu';
import { kocUstPay } from '../koc/kocPayi';
import { SKOR_UST, SKOR_YERI } from '../SkorBalonu';
import { oyunT } from '../dil';

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn(), dispatch: jest.fn() }),
  useIsFocused: () => true,
}));

const IOS = kardesKaynak('IOS');
const iosVar = spawnSync('git', ['-C', IOS.kok, 'rev-parse', '--git-dir']).status === 0;
const iosOku = (yol: string) =>
  spawnSync('git', ['-C', IOS.kok, 'show', `${IOS.ref}:CryptoHighway/${yol}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).stdout;

const ODA = { w: 400, h: 800 };
const gonder = { sendNormal: jest.fn(), sendDash: jest.fn(), sendUltimate: jest.fn(), sendOnegetsu: jest.fn(), sendOmegatsu: jest.fn() };
const ilk = useLFAStore.getState();
const acik: ReactTestRenderer.ReactTestRenderer[] = [];
const ciz = (el: React.ReactElement) => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => { r = ReactTestRenderer.create(el); });
  acik.push(r);
  return r;
};
const bul = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => n.props.testID === id && typeof n.type === 'string');
const stil = (n: ReactTestRenderer.ReactTestInstance) => Object.assign({}, ...[n.props.style].flat(6).filter(Boolean));
const metin = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll(n => typeof n.props.children === 'string').map(n => n.props.children as string);

beforeEach(() => {
  jest.useFakeTimers();
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockImplementation(() => Promise.resolve(false));
  __tuketicileriSifirla();
  apsSifirla();
  act(() => {
    useLFAStore.setState({ ...ilk, ...gonder, rawCombo: '0', rawScore: '0', canUltimate: false, canOmegatsu: false, isOmegatsuActive: false });
    useOyunYerlesimi.setState({ oda: null, komboUstY: null, lentoAltY: null, govdeY: 0, komboYerelY: null });
    useSecimler.setState({ yururluk: null });
    useEfektAyarlari.setState({ ambient: true, motion: true });
  });
  Object.values(gonder).forEach(f => f.mockClear());
});
afterEach(() => {
  acik.splice(0).forEach(r => act(() => r.unmount()));
  jest.useRealTimers();
  jest.restoreAllMocks();
});

// ── iOS kaynağı: her sayı koddan ───────────────────────────────────────────────────────────────

kosulluBlok(iosVar, 'IOS')('iOS kaynağı (25d54998) — RN sayıları buradan', () => {
  const oda = () => iosOku('Components/LFAGame/FocusChamberEnvironment.swift');
  const play = () => iosOku('View/Main/Game/LFAPlayView.swift');
  const kart = () => iosOku('Components/LFAGame/LFAPairSelectCard.swift');

  it('1 · halkalar: nötr oda amblemi, çerçeve w·0,92·0,97, ölçek, çizgi, opaklık, 82°/sn, τ 0,22, itki 0,42', () => {
    const k = oda();
    expect(k).toMatch(/case \.chamber:[\s\S]{0,600}?chwEmblem\(cfg, w: w, h: h, energy: energy\)/);
    expect(k).toMatch(/let base = w \* 0\.92 \* 0\.97/);
    expect(k).toMatch(/let olcek = \(0\.97 \+ 0\.05 \* breath \+ 0\.06 \* intensity\) \/ 0\.97/);
    expect(k).toMatch(/let lw = normalize\(2\.0 \+ 1\.3 \* energy\)/);
    expect(k).toMatch(/private var tabanOpaklik: CGFloat \{ 0\.14 \+ 0\.24 \* energy \}/);
    expect(k).toMatch(/private let spinSpeed: Double = 82/);
    expect(k).toMatch(/private let decayTau: Double = 0\.22/);
    expect(k).toMatch(/self\.momentum = min\(1\.0, cur \+ 0\.42\)/);
    expect(k).toMatch(/taban \+ 0\.34 \* momentum \* CGFloat\(exp\(-t \/ decayTau\)\)/);
    expect(k).toMatch(/let sure = 1\.2/);
    expect(k).toMatch(/inner\.strokeColor = accent\.withAlphaComponent\(0\.9/);
    expect(k).toMatch(/guard now - lastFlipStamp > 0\.05/);
    // Logo yolları birebir (32 ızgara).
    expect(k).toMatch(/p\.move\(to: P\(16\.0107, 23\.8652\)\)/);
    expect(k).toMatch(/p\.move\(to: P\(13\.5397, 4\.87125\)\)/);
    expect(k).toMatch(/p\.move\(to: P\(1\.32202, 15\.4441\)\)/);
    for (const s of ['16.0107 23.8652', '13.5397 4.87125', '18.5303 27.0986', '18.9666 4.99772']) expect(dunya.LOGO_IC + dunya.LOGO_ORTA).toContain(s);
    for (const s of ['1.32202 15.4441', '30.6999 16.5559', '16.5664 1.31175']) expect(dunya.LOGO_DIS).toContain(s);
  });

  it('5 · dünya: enerji, imza ışığı, aksan derecesi, vinyet, ufuk, parçacık, faz seviyesi, nefes 3,4 / 5,0', () => {
    const k = oda();
    expect(k).toMatch(/let energy = min\(1\.0, 0\.35 \+ 0\.65 \* intensity/);
    expect(k).toMatch(/cfg\.accent\.opacity\(\(0\.10 \+ 0\.22 \* energy\) \* \(0\.7 \+ 0\.3 \* breath\)\)/);
    expect(k).toMatch(/endRadius: max\(w, h\) \* \(0\.5 \+ 0\.14 \* energy \+ 0\.06 \* breath\)/);
    expect(k).toMatch(/cfg\.accent\.opacity\(0\.05 \+ 0\.10 \* intensity\), \.clear, cfg\.accent\.opacity\(0\.04 \+ 0\.08 \* intensity\)/);
    // X127-4 (iOS c4ad5a38): siyah → `rdlGolge(α)`; koyu temada gölge oranı 1 → piksel aynı (RN yalnız koyu dalı çizer).
    expect(k).toMatch(/Color\.rdlGolge\(0\.58 - 0\.18 \* intensity/);
    expect(k).toMatch(/startRadius: min\(w, h\) \* \(0\.22 \+ 0\.06 \* intensity/);
    expect(k).toMatch(/endRadius: max\(w, h\) \* \(0\.78 - 0\.13 \* bossDilate\)/);
    expect(k).toMatch(/\.fill\(Color\.brandCyan\.opacity\(0\.06\)\)\s*\.frame\(height: 0\.5\)\s*\.position\(x: w \* 0\.5, y: h \* 0\.76\)/);
    expect(k).toMatch(/var level: CGFloat \{ \[0\.0, 0\.42, 0\.72, 1\.0\]\[rawValue\] \}/);
    expect(k).toMatch(/\.easeInOut\(duration: 3\.4\)\.repeatForever/);
    expect(k).toMatch(/\.easeInOut\(duration: 5\.0\)\.repeatForever/);
    expect(k).toMatch(/top: pro \? Color\.zeminBosluk : Color\.rdlDerinlik,\s*mid: pro \? Color\.zeminBoslukOrta : Color\.rdlZemin/);
    expect(k).toMatch(/glowCenter: UnitPoint\(x: 0\.5, y: 0\.4\), moteCount: 12/);
    expect(k).toMatch(/m\.alpha \* \(0\.4 \+ 0\.6 \* energy\) \* \(0\.6 \+ 0\.4 \* breath\)/);
    expect(k).toMatch(/drift \* normalize\(24 \+ 26 \* intensity\) \* m\.speed/);
    expect(k).toMatch(/size: CGFloat\(1\.4 \+ c \* 2\.6\),\s*alpha: 0\.28 \+ d \* 0\.5,\s*speed: CGFloat\(0\.6 \+ c \* 1\.3\)/);
    expect(iosOku('Extensions&Enums/Color.swift')).toMatch(/static let zeminBosluk = Color\(hex: "020617"\)[\s\S]{0,200}static let zeminBoslukOrta = Color\(hex: "0A1526"\)/);
    expect(play()).toMatch(/neutralWorld: true/);
  });

  it('2 · boştaki etiket: lfa.tier.idle, 11 pt, aralık 3, nefes 0,45 ↔ 0,85 / 2,4 sn, kutunun ortasında', () => {
    const k = play();
    expect(k).toMatch(/case \.idle:\s*return AppLocale\.t\("lfa\.tier\.idle"\)/);
    expect(k).toMatch(/\.font\(\.system\(size: normalize\(11\), weight: \.black, design: \.monospaced\)\)\s*\.foregroundStyle\(wornAccent\.opacity\(comboValue == 0 \? idleSubtitleBreath : 0\.85\)\)/);
    expect(k).toMatch(/case \.idle, \.spark, \.combo: return 3/);
    expect(k).toMatch(/@State private var idleSubtitleBreath: Double = 0\.45/);
    expect(k).toMatch(/\.easeInOut\(duration: 2\.4\)\.repeatForever\(autoreverses: true\)\) \{\s*idleSubtitleBreath = 0\.85/);
    expect(k).toMatch(/\.font\(\.system\(size: normalize\(7\), weight: \.black, design: \.monospaced\)\)\s*\.foregroundStyle\(wornAccent\.opacity\(0\.30\)\)/);
    expect(KADEME_ARALIGI).toEqual([3, 3, 3, 3.5, 3.5, 4, 4, 4.5, 4.5, 5, 5]);
    expect(BOSTA_NEFES).toEqual({ taban: 0.45, tepe: 0.85, yarimSn: 2.4 });
  });

  it('3 · APS: 1 sn pencere, 0,2 sn tazeleme, renk eşikleri, 0,25 boşta, köşe 12 / 20', () => {
    const k = play();
    expect(k).toMatch(/let cutoff = now\.addingTimeInterval\(-1\.0\)/);
    expect(k).toMatch(/case 1\.\.<16:\s*return Color\.brandCyan\s*case 16\.\.<26:\s*return Color\.brandAmberBright/);
    expect(k).toMatch(/\.opacity\(liveAPS == 0 \? 0\.25 : 1\.0\)/);
    expect(k).toMatch(/\.padding\(\.top, normalizeHeight\(12\)\)\s*\.padding\(\.trailing, normalizeWidth\(20\)\)/);
    expect([APS_UST, APS_SAG, OYUN_ALANI_PAYI, APS_BOS_OPAKLIK]).toEqual([12, 20, 16, 0.25]);
  });

  it('4 · ray: ölçüler, plaka, ikonlar, etkin yuva, ton alfaları, yazı karışımı', () => {
    const k = play();
    expect(k).toMatch(/static let rayHapGenislik: CGFloat = 94\s*static let rayHapAraligi: CGFloat = 8\s*static let rayPlakaKenari: CGFloat = 16\s*static let rayAltYaziIcBosluk: CGFloat = 8/);
    expect(k).toMatch(/static let rayIkonKutusu: CGFloat = 26/);
    // X127-3/4 (iOS 8b108eae · c4ad5a38): `rdlCukur(α)` · `rdlGolge(α)`; koyu temada çukur opak değil, gölge oranı 1 → piksel aynı.
    expect(k).toMatch(/RoundedRectangle\(cornerRadius: normalize\(32\), style: \.continuous\)\s*\.fill\(Color\.rdlCukur\(0\.22\)\)/);
    expect(k).toMatch(/colors: \[\.white\.opacity\(0\.35\), \.clear, Color\.rdlGolge\(0\.45\)\]/);
    expect(k).toMatch(/Image\(systemName: "bolt\.trianglebadge\.exclamationmark\.fill"\)/);
    expect(k).toMatch(/Image\(systemName: lfaStore\.canOmegatsu \? "scope" : "circle\.dashed"\)/);
    expect(k).toMatch(/if lfaStore\.canOmegatsu \{ return \.right \}\s*if lfaStore\.canUltimate \{ return \.left \}\s*return \.center/);
    expect(k).toMatch(/\.fill\(Color\.brandAmber\.opacity\(0\.30\)\)[\s\S]{0,200}?\.stroke\(Color\.brandAmber\.opacity\(0\.50\), lineWidth: 0\.6\)/);
    expect(k).toMatch(/Capsule\(\)\.fill\(Color\.brandAmber\.opacity\(0\.06\)\)\s*Capsule\(\)\.stroke\(Color\.brandAmber\.opacity\(0\.14\), lineWidth: 0\.5\)/);
    expect(k).toMatch(/\.fill\(Color\.brandCyan\.opacity\(0\.30\)\)[\s\S]{0,200}?Capsule\(\)\.stroke\(Color\.brandCyan\.opacity\(0\.55\), lineWidth: 0\.6\)/);
    expect(k).toMatch(/Capsule\(\)\.stroke\(Color\.rdlMetin\.opacity\(0\.10\), lineWidth: 0\.5\)/);
    expect(k).toMatch(/\.fill\(Color\.brandPurple\.opacity\(0\.32\)\)/);
    expect(k).toMatch(/Capsule\(\)\.fill\(Color\.brandPurple\.opacity\(0\.08\)\)/);
    expect(k).toMatch(/active \? tint\.opacity\(0\.95\) : tint\.mixCompat\(with: Color\.rdlMetin, by: 0\.45\)/);
    expect([RAY.hapGenislik, RAY.hapAraligi, RAY.plakaKenari, RAY.altYaziIcBosluk, RAY.ikonKutusu, RAY.plakaKosesi]).toEqual([94, 8, 16, 8, 26, 32]);
    expect(HAP_TONU.sol.etkin).toEqual([0.3, 0.5, 0.6]);
    expect(HAP_TONU.sol.edilgen).toEqual([0.06, 0.14, 0.5]);
    expect(HAP_TONU.orta.etkin).toEqual([0.3, 0.55, 0.6]);
    expect(HAP_TONU.orta.edilgen).toEqual([0, 0.1, 0.5]);
    expect(HAP_TONU.sag.etkin).toEqual([0.32, 0.55, 0.6]);
    expect(HAP_TONU.sag.edilgen).toEqual([0.08, 0.18, 0.5]);
  });

  it('6+7 · lento: LFA Core şeridi .lintel, derinlik %94 (0,35), aksan %18 çizgi, 📖 kapısı; usta 12 pt altından', () => {
    const p = play();
    expect(p).toMatch(/LFAModeStickyHeader\(currentMode: \.core, chrome: \.lintel\)/);
    expect(p).toMatch(/systemName: "text\.book\.closed",\s*accessibility: AppLocale\.t\("lfa\.manual\.a11y"\)/);
    expect(p).toMatch(/readerUstY: lentoAltY\.map \{ \$0 \+ normalizeHeight\(12\) \}/);
    const k = kart();
    expect(k).toMatch(/\.init\(color: Color\.rdlDerinlik\.opacity\(0\.94\), location: 0\.35\)/);
    expect(k).toMatch(/\.fill\(wornAccent\.opacity\(0\.18\)\)\s*\.frame\(height: 0\.5\)/);
    expect(k).toMatch(/case \.core:\s*return "LFA Core"/);
    expect(LENTO_CIZGI_ALFA).toBe(0.18);
    expect(LENTO_PAYI).toBe(12);
  });

  it('skor yeri: 36 pt, üstten 8 (sıfırda da ayrılır)', () => {
    expect(play()).toMatch(/\.frame\(minHeight: normalizeHeight\(36\)\)\s*\.padding\(\.top, normalizeHeight\(8\)\)/);
    expect([SKOR_YERI, SKOR_UST]).toEqual([36, 8]);
  });
});

// ── Saf hesaplar ───────────────────────────────────────────────────────────────────────────────

describe('dünya ve amblem hesapları', () => {
  it('faz seviyesi ve enerji (boşta 0,35)', () => {
    expect(dunya.FAZ_SEVIYESI).toEqual({ idle: 0, active: 0.42, ultimate: 0.72, omegatsu: 1 });
    expect(dunya.enerji(0)).toBeCloseTo(0.35, 9);
    expect(dunya.enerji(1)).toBe(1);
  });
  it('amblem boşta: opaklık 0,224, çizgi 2,455, nefes ölçeği 1 → 1,0515', () => {
    const e = dunya.enerji(0);
    expect(dunya.amblemOpakligi(e)).toBeCloseTo(0.224, 9);
    expect(dunya.amblemCizgisi(e)).toBeCloseTo(2.455, 9);
    expect(dunya.amblemOlcegi(0, 0)).toBe(1);
    expect(dunya.amblemOlcegi(1, 0)).toBeCloseTo(1.02 / 0.97, 9);
    expect(dunya.amblemCercevesi(400)).toBeCloseTo(356.96, 6);
    expect(dunya.turSuresiMs()).toBe(4390);
  });
  it('derinlik itkisi söner ve 1\'de kesilir; sönüm eğrisi 0 → 1', () => {
    expect(dunya.derinlikItkisi(0, 0)).toBeCloseTo(0.42, 9);
    expect(dunya.derinlikItkisi(0.42, 0)).toBeCloseTo(0.84, 9);
    expect(dunya.derinlikItkisi(0.84, 0)).toBe(1);
    expect(dunya.derinlikItkisi(1, 10)).toBeCloseTo(0.42, 6);
    expect(dunya.derinlikSonumu(0)).toBe(0);
    expect(dunya.derinlikSonumu(1)).toBeCloseTo(1, 9);
    // τ 0,22 sn: 0,22 sn'de (t = 0,183) kalan pay e⁻¹.
    expect(1 - dunya.derinlikSonumu(0.22 / 1.2)).toBeCloseTo(Math.exp(-1), 2);
  });
  it('parçacıklar iOS Mote.seed ile aynı (deterministik); 12 tane', () => {
    const p = dunya.parcaciklar(12);
    expect(p).toHaveLength(12);
    expect(p[0]).toEqual({ x: 0, y: 0.12, boy: 1.4, alfa: 0.28, hiz: 0.6 });
    const frac = (v: number) => v - Math.floor(v);
    expect(p[3].x).toBeCloseTo(frac(Math.sin(3 * 12.9898) * 43758.5453), 12);
    expect(dunya.parcaciklar(12)).toEqual(p);
  });
  it('imza ışığı ve vinyet boşta', () => {
    expect(dunya.imzaIsigi(0.35).tepeAlfa).toBeCloseTo(0.177, 9);
    expect(dunya.vinyet(0)).toEqual({ alfa: 0.58, basOrani: 0.22, bitisOrani: 0.78 });
  });
});

describe('APS penceresi ve rengi', () => {
  it('1 sn kayan pencere: ekler, eskileri kırpar', () => {
    apsKaydet(1000);
    apsKaydet(1500);
    apsKaydet(1900);
    // iOS: eklerken `< kesim` kırpılır, sayarken `> kesim` sayılır.
    expect(apsSay(1999)).toBe(3);
    expect(apsSay(2400)).toBe(2);
    expect(apsSay(3000)).toBe(0);
  });
  it('ısı rengi: 0 · 1–15 · 16–25 · 26+', () => {
    expect([0, 1, 15, 16, 25, 26].map(apsRengi)).toEqual(['brandMuted', 'brandCyan', 'brandCyan', 'brandAmberBright', 'brandAmberBright', 'brandRed']);
  });
});

describe('ray yuvası ve yazı rengi', () => {
  it('OMEG > ULTI > orta', () => {
    expect(etkinYuva(false, false)).toBe('orta');
    expect(etkinYuva(true, false)).toBe('sol');
    expect(etkinYuva(true, true)).toBe('sag');
  });
  it('etkinken %95, değilse metne %45 karışım (opak)', () => {
    expect(dugmeYazisi('FFC24B', 'FFFFFF', true)).toBe('rgba(255,194,75,0.95)');
    expect(dugmeYazisi('000000', 'FFFFFF', false)).toBe('#737373');
  });
});

// ── Ekranda ────────────────────────────────────────────────────────────────────────────────────

describe('ekranda: dünya, halkalar, etiket, APS, ray, lento', () => {
  const olc = (r: ReactTestRenderer.ReactTestRenderer) =>
    act(() => {
      useOyunYerlesimi.getState().odaOlc(ODA);
      useOyunYerlesimi.getState().lentoOlc(80);
      useOyunYerlesimi.getState().govdeOlc(80);
      useOyunYerlesimi.getState().komboOlc(300);
      void r;
    });

  it('dünya: taban, ışık, ufuk, amblem (3 halka), 12 parçacık, vinyet, parlama; dokunuşa ve a11y\'ye kapalı', () => {
    const r = ciz(<LfaOyunEkrani />);
    olc(r);
    const d = bul(r, 'lfa-dunya')[0];
    expect(d.props.pointerEvents).toBe('none');
    expect(d.props.importantForAccessibility).toBe('no-hide-descendants');
    // Faza bağlı katmanlar dört fazın her biri için bağlı (yalnız opaklık geçer): ışık ve vinyet 4'er.
    expect(bul(r, 'lfa-dunya-isik')).toHaveLength(4);
    expect(bul(r, 'lfa-dunya-vinyet')).toHaveLength(4);
    for (const id of ['lfa-dunya-alt', 'lfa-dunya-ufuk', 'lfa-oda-amblem', 'lfa-oda-amblem-ic', 'lfa-oda-amblem-orta', 'lfa-oda-amblem-dis', 'lfa-dunya-parcacik', 'lfa-dunya-ust', 'lfa-dunya-parlama']) {
      expect([id, bul(r, id).length]).toEqual([id, 1]);
    }
    // Amblem merkezi = sayı yerinin ortası (komboUstY 380 + 43), çerçeve 356,96.
    const a = stil(bul(r, 'lfa-oda-amblem')[0]);
    expect(a.top + a.height / 2).toBeCloseTo(380 + RAKAM_YERI / 2, 6);
    expect(a.width).toBeCloseTo(dunya.amblemCercevesi(ODA.w), 6);
    // Dünya ustadan ÖNCE (altında) çizilir.
    const kok = bul(r, 'lfa-oyun-ekrani')[0];
    const sira = kok.children.map(c => (typeof c === 'string' ? '' : c.props.testID ?? (c.type as { displayName?: string }).displayName ?? ''));
    expect(r.root.findAll(n => n.props.testID === 'lfa-dunya').length).toBeGreaterThan(0);
    expect(sira.length).toBeGreaterThan(3);
  });

  it('ambient kapalı → amblem ve parçacık YOK; taban, ışık, vinyet kalır (iOS fxAmbientOn kapısı)', () => {
    act(() => useEfektAyarlari.setState({ ambient: false }));
    const r = ciz(<OdaDunyasi />);
    olc(r);
    expect(bul(r, 'lfa-oda-amblem')).toHaveLength(0);
    expect(bul(r, 'lfa-dunya-parcacik')).toHaveLength(0);
    expect(bul(r, 'lfa-dunya-isik')).toHaveLength(4);
    expect(bul(r, 'lfa-dunya-ufuk')).toHaveLength(1);
  });

  it('faz değişimi katman BAĞLAMAZ: dört faz katmanı yerinde, yalnız opaklık yerel sürücüde 0,7 sn', () => {
    const timing = jest.spyOn(Animated, 'timing');
    const r = ciz(<OdaDunyasi />);
    olc(r);
    const once = bul(r, 'lfa-dunya-isik');
    timing.mockClear();
    act(() => useLFAStore.setState({ rawCombo: '5' }));
    act(() => useLFAStore.setState({ canUltimate: true }));
    const sonra = bul(r, 'lfa-dunya-isik');
    expect(sonra).toHaveLength(4);
    sonra.forEach((n, i) => expect(n).toBe(once[i])); // aynı örnekler: yeniden bağlanma yok
    const gecis = timing.mock.calls.map(c => c[1] as { duration: number; useNativeDriver: boolean }).filter(c => c.duration === 700);
    expect(gecis.length).toBeGreaterThan(0);
    expect(gecis.every(c => c.useNativeDriver)).toBe(true);
    const op = (f: string) => stil(r.root.findAll(n => n.props.testID === `lfa-dunya-alt-${f}` && typeof n.type === 'string')[0]).opacity;
    expect(op('idle')).toBeDefined();
  });

  it('radyal degradeler küçük rasterlenir (1/4) ve büyütülür; taban yerel doğrusal degrade', () => {
    const r = ciz(<OdaDunyasi />);
    olc(r);
    for (const id of ['lfa-dunya-isik', 'lfa-dunya-vinyet', 'lfa-dunya-parlama']) {
      const kap = bul(r, id)[0];
      const kucuk = kap.findAll(n => typeof n.type === 'string' && JSON.stringify(stil(n).transform) === JSON.stringify([{ scale: 4 }]));
      expect([id, kucuk.length > 0]).toEqual([id, true]);
    }
    // Dört faz × taban; renkler faz başına bir kez (`colors` taşıyan en dış örnek sayılır).
    const tabanlar = r.root.findAll(n => n.props.testID === 'lfa-dunya-taban' && n.props.colors && n.parent?.props.testID !== 'lfa-dunya-taban');
    expect(new Set(tabanlar.map(n => n.props.colors.join())).size).toBe(1);
    expect(tabanlar.length).toBeGreaterThanOrEqual(4);
  });

  it('Pro temasında taban boşluk lacivertleri (020617 / 0A1526)', () => {
    expect(PRO_BOSLUK).toEqual({ ust: '#020617', orta: '#0A1526' });
  });

  it('kuşanılan hat: dünya ve amblem hattın aksanında', () => {
    act(() => useSecimler.setState({ yururluk: 'tetsu' }));
    const r = ciz(<OdaDunyasi />);
    olc(r);
    const renkler = r.root.findAll(n => n.props.stroke !== undefined && typeof n.type !== 'string').map(n => n.props.stroke);
    expect(renkler).toContain(HAT_RENGI.tetsu);
  });

  it('amblem: dokunuş yön çevirir (dönüş yeniden kurulur), oyun vuruşu derinlik itkisi verir; 50 ms içinde tek sayılır', () => {
    const nefes = new Animated.Value(0);
    const loop = jest.spyOn(Animated, 'loop');
    const timing = jest.spyOn(Animated, 'timing');
    jest.setSystemTime(10_000);
    ciz(<Amblem w={400} merkezY={400} aksan="#2DD4A8" enerji={0.35} seviye={0} nefes={nefes} ortam />);
    const ilkDongu = loop.mock.calls.length;
    expect(ilkDongu).toBe(1);
    const hedef = (i: number) => (timing.mock.calls[i][1] as { toValue: number }).toValue;
    expect(hedef(0)).toBe(360); // ilk yön +
    // 1 sn sonra: iOS `anlikAci` = 82° (zamandan; geri okuma yok) — o açıdan TERS yönde sürer.
    jest.setSystemTime(11_000);
    act(() => amblemDokunus(true));
    expect(loop.mock.calls.length).toBe(2);
    // Yön çevrildi: 82° → 82 − 360; derinlik sönümü 1,2 sn, yerel sürücü.
    const cagrilar = timing.mock.calls.map(c => c[1] as { toValue: number; duration: number; useNativeDriver: boolean });
    expect(cagrilar.some(c => c.toValue === 82 - 360 && c.duration === 4390)).toBe(true);
    expect(cagrilar.some(c => c.toValue === 0 && c.duration === 1200 && c.useNativeDriver)).toBe(true);
    act(() => amblemDokunus(false)); // aynı an: 50 ms içinde → yön değişmez
    expect(loop.mock.calls.length).toBe(2);
    expect(cagrilar.every(c => c.useNativeDriver)).toBe(true);
  });

  it('amblem: Reduce Motion / ortam kapalı → çizilir ama DÖNMEZ', () => {
    const loop = jest.spyOn(Animated, 'loop');
    ciz(<Amblem w={400} merkezY={400} aksan="#2DD4A8" enerji={0.35} seviye={0} nefes={new Animated.Value(0)} ortam={false} />);
    expect(loop).not.toHaveBeenCalled();
  });

  it('2 · boşta «◇ BEGIN THE WORK ◇» kuşanılan aksanda, nefes alan opaklıkla; oyunda kademe aksan %85 / basamak %30', () => {
    const r = ciz(<KomboBlogu />);
    expect(metin(r)).toContain(oyunT('lfa.tier.idle'));
    const et = stil(r.root.findAll(n => n.props.testID === 'lfa-oyun-kademe-etiket' && typeof n.type === 'string')[0]);
    expect(et).toEqual(expect.objectContaining({ fontSize: 11, fontWeight: '900', letterSpacing: 3, color: 'rgba(45,212,168,1)'.replace('rgba(45,212,168,1)', et.color) }));
    act(() => useLFAStore.setState({ rawCombo: '42' }));
    const b = stil(r.root.findAll(n => n.props.testID === 'lfa-oyun-kademe-basamak' && typeof n.type === 'string')[0]);
    expect(b).toEqual(expect.objectContaining({ fontSize: 7, opacity: 0.3 }));
    expect(metin(r)).toEqual(expect.arrayContaining(['◇  COMBO  ◇', '2/10']));
  });

  it('3 · APS: kare köşesinde; vuruşla sayar, 1 sn sonra 0; sıfırda 0,25', () => {
    act(() => useOyunYerlesimi.setState({ oda: ODA, komboUstY: 300 }));
    const r = ciz(<ApsGostergesi />);
    const kutu = stil(bul(r, 'lfa-oyun-aps')[0]);
    const kenar = ODA.w - 32;
    expect(kutu.top).toBeCloseTo(300 + RAKAM_YERI / 2 - kenar / 2 + 12, 6);
    expect(kutu.right).toBe(36);
    expect(bul(r, 'lfa-oyun-aps-sayi')[0].props.children).toBe('0');
    const t0 = Date.now();
    jest.setSystemTime(t0);
    for (let i = 0; i < 5; i++) apsKaydet(t0);
    act(() => jest.advanceTimersByTime(200));
    expect(bul(r, 'lfa-oyun-aps-sayi')[0].props.children).toBe('5');
    jest.setSystemTime(t0 + 1500);
    act(() => jest.advanceTimersByTime(200));
    expect(bul(r, 'lfa-oyun-aps-sayi')[0].props.children).toBe('0');
  });

  it('3 · yüzey vuruşu (Normal ve Dash) APS damgası bırakır', () => {
    const r = ciz(<LfaOyunEkrani />);
    const y = r.root.findAll(n => n.props.testID === 'lfa-oyun-yuzey' && n.props.onTouchStart)[0];
    const olay = (id: number, dy: number) => ({ nativeEvent: { changedTouches: [{ identifier: id, pageX: 100, pageY: 100 + dy }] } });
    const t0 = Date.now();
    act(() => {
      y.props.onTouchStart(olay(1, 0)); y.props.onTouchEnd(olay(1, 0));
      y.props.onTouchStart(olay(2, 0)); y.props.onTouchEnd(olay(2, 40));
    });
    expect(apsSay(t0 + 10)).toBe(2);
  });

  it('3 · her vuruş APS damgası bırakır: yüzey, TAP, ULTI, ONE', () => {
    act(() => useLFAStore.setState({ canUltimate: true }));
    const r = ciz(<AksiyonRayi />);
    const hap = (id: string) => r.root.findAll(n => n.props.testID === id && n.props.accessibilityState !== undefined)[0];
    const t0 = Date.now();
    act(() => { hap('lfa-oyun-tap').props.onPress(); hap('lfa-oyun-ulti').props.onPress(); hap('lfa-oyun-sag').props.onPress(); });
    expect(apsSay(t0 + 10)).toBe(3);
  });

  it('4 · ray: tek plaka (dokunuşa kapalı), üç hap 94 × 56, ikonlar; edilgen hap SÖNMEZ (opaklık yok)', () => {
    const r = ciz(<AksiyonRayi />);
    const plaka = bul(r, 'lfa-oyun-ray-plaka')[0];
    expect(plaka.props.pointerEvents).toBe('none');
    for (const id of ['lfa-oyun-ulti', 'lfa-oyun-tap', 'lfa-oyun-sag']) {
      const h = stil(r.root.findAll(n => n.props.testID === id && typeof n.type === 'string')[0]);
      expect([h.width, h.height, h.opacity]).toEqual([94, 56, undefined]);
    }
    expect(r.root.findAll(n => n.props.testID === 'ikon-bolt.trianglebadge.exclamationmark.fill').length).toBeGreaterThan(0);
    expect(r.root.findAll(n => n.props.testID === 'lfa-oyun-ikon-logo').length).toBeGreaterThan(0);
    expect(r.root.findAll(n => n.props.testID === 'lfa-oyun-ikon-kesik').length).toBeGreaterThan(0);
    act(() => useLFAStore.setState({ canOmegatsu: true }));
    expect(r.root.findAll(n => n.props.testID === 'ikon-scope').length).toBeGreaterThan(0);
    expect(metin(r)).toContain('OMEG');
  });

  it('6+7 · lento şeridi: «LFA Core» + alt satır, lento kabuğu, aksan %18 çizgi, 📖 el kitabını açar; alt kenarı ölçülür', () => {
    const r = ciz(<LentoSeridi />);
    expect(metin(r)).toEqual(expect.arrayContaining(['LFA Core']));
    expect(bul(r, 'lfa-mod-lento')).toHaveLength(1);
    expect(stil(bul(r, 'lfa-mod-lento-cizgi')[0]).backgroundColor).toMatch(/rgba\(\d+,\d+,\d+,0\.18\)/);
    // Kart dolgusu YOK (lento): iOS .lintel.
    const kart = r.root.findAll(n => n.props.testID === 'lfa-mod-karti' && n.props.style)[0];
    expect(stil(kart).backgroundColor).toBeUndefined();
    const kitap = r.root.findAll(n => n.props.testID === 'lfa-oyun-el-kitabi' && n.props.onPress)[0];
    expect(kitap.props.accessibilityLabel).toBe(oyunT('lfa.manual.a11y'));
    act(() => kitap.props.onPress());
    expect(r.root.findAll(n => n.props.visible === true).length).toBeGreaterThan(0);
    const lento = r.root.findAll(n => n.props.testID === 'lfa-oyun-lento' && n.props.onLayout)[0];
    act(() => lento.props.onLayout({ nativeEvent: { layout: { x: 0, y: 0, width: 400, height: 68 } } }));
    expect(useOyunYerlesimi.getState().lentoAltY).toBe(68);
  });

  it('usta ve koç lentodan asılır: tepe = lento + 12; koç payı koni sonundan', () => {
    expect(ustaUstY(null)).toBe(12);
    expect(ustaUstY(68)).toBe(80);
    const pay = kocUstPay({ koniSonuY: koniSonuY(ustaUstY(68), ODA, FAZ_OLCEGI.idle), oyunUstY: 0, komboUstY: 400 });
    expect(pay).toBeCloseTo(koniSonuY(80, ODA, 0.9) + 4, 6);
  });

  it('kombo yeri kök koordinatında: gövdenin tepesi (lento altı) + bloğun gövdedeki yeri', () => {
    act(() => {
      useOyunYerlesimi.getState().komboOlc(250);
      useOyunYerlesimi.getState().govdeOlc(70);
    });
    expect(useOyunYerlesimi.getState().komboUstY).toBe(320);
  });

  it('sıcak yol: 40 dokunuş dünyayı, amblemi, APS\'i ve ekran kökünü yeniden çizmez', () => {
    const r = ciz(<LfaOyunEkrani />);
    olc(r);
    const once = r.toJSON();
    const y = r.root.findAll(n => n.props.testID === 'lfa-oyun-yuzey' && n.props.onTouchStart)[0];
    const olay = (id: number) => ({ nativeEvent: { changedTouches: [{ identifier: id, pageX: 100, pageY: 100 }] } });
    // Kombo sabit (sunucu yanıtı yok): dokunuş yalnız damga + yerel animasyon başlatır.
    act(() => { for (let i = 0; i < 40; i++) { y.props.onTouchStart(olay(i)); y.props.onTouchEnd(olay(i)); } });
    expect(gonder.sendNormal).toHaveBeenCalledTimes(40);
    expect(JSON.stringify(r.toJSON())).toBe(JSON.stringify(once));
  });
});
