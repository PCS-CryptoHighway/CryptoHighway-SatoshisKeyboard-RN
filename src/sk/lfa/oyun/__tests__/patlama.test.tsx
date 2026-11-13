/**
 * X114-D4-6 (Blok 568) · «+N» patlamaları: yayıcı · büyüklük · kademe ilanı · sarsıntı · tek yuvalı host.
 * Sayılar iOS kaynağından çivilenir (kardeş depo yoksa iOS bölümü ⚪).
 */
import React from 'react';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import { AccessibilityInfo } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { kosulluBlok, kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import { useLFAStore } from '../../../../store/LFA/LFAStore';
import { useSecimler } from '../../../ekranlar/salon/secimler';
import { HAT_RENGI, HAT_UNVANI } from '../../../ekranlar/salon/kimlik';
import { KOMBO_BASAMAKLARI } from '../../../ekranlar/rehber/icerik';
import { useEfektAyarlari, __tuketicileriSifirla, tuketiciVarMi } from '../../../ekranlar/ayarlar/efekt';
import { fx, HAPTIK, adaptorleriKur, type HisTuru } from '../../../fx/fx';
import {
  BANNER_BASTIRMA_SN, BASAMAK, BEKLEYEN_GECIKME_SN, BUYUKLUK, DUSEN_VURUS, KAYIP, KAZANC, PENCERE_SN, SARSINTI, TRAVMA,
  VARSAYILAN_SURE_SN, VurusYayicisi, buyukluk, kademeIlani, kayipSarsintisi, kayipSonusGecikmesi, kazancSonusGecikmesi,
  patlamaMetni, sarsintiDalgasi, sarsintiOrnekleri, sarsintiYolu, yukuCoz,
} from '../kaplama/patlama';
import { Patlama, patlamaYolla, vurusYayicisi } from '../kaplama/PatlamaKatmani';
import { __sarsintiSifirla, __sonSarsinti, sars, sarsintiKapisi } from '../kaplama/sarsinti';

let mockDil = 'en';
jest.mock('../../../kabuk/dil', () => {
  const gercek = jest.requireActual('../../../kabuk/dil');
  return { ...gercek, skDil: () => mockDil };
});

const IOS = kardesKaynak('IOS');
const iosVar = spawnSync('git', ['-C', IOS.kok, 'rev-parse', '--git-dir']).status === 0;
const iosOku = (yol: string) =>
  spawnSync('git', ['-C', IOS.kok, 'show', `${IOS.ref}:CryptoHighway/${yol}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).stdout;

const ilk = useLFAStore.getState();
const acik: ReactTestRenderer.ReactTestRenderer[] = [];
const ciz = () => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => { r = ReactTestRenderer.create(<Patlama />); });
  acik.push(r);
  return r;
};
const metin = (r: ReactTestRenderer.ReactTestRenderer, id = 'lfa-patlama-metin') =>
  r.root.findAll(n => n.props.testID === id && typeof n.props.children === 'string')[0]?.props.children ?? null;
const hisler: HisTuru[] = [];

beforeEach(() => {
  mockDil = 'en';
  jest.useFakeTimers();
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockImplementation(() => Promise.resolve(false));
  __tuketicileriSifirla();
  __sarsintiSifirla();
  sarsintiKapisi(false);
  vurusYayicisi.__sifirla();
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

// ── iOS kaynağı ──────────────────────────────────────────────────────────────────────────────

kosulluBlok(iosVar, 'IOS')('iOS kaynağı — RN sayıları buradan', () => {
  it('yayıcı: 0,28 pencere, leading + trailing, bastırma düşürür, "+" + formatToShortNumber', () => {
    const k = iosOku('Components/LFAGame/LFADamageBurst.swift');
    expect(k).toMatch(/static let window: TimeInterval = 0\.28/);
    expect(k).toMatch(/if since >= window \{\s*fire\(\)/);
    expect(k).toMatch(/guard token == trailingToken else \{ return \}[^\n]*\n\s*if pendingDelta > 0 \{ fire\(\) \}/);
    expect(k).toMatch(/guard Date\(\) >= suppressUntil else \{ pendingDelta = 0; return \}/);
    expect(k).toMatch(/heroText: "\+\\\(formatBurst\(total\)\)"/);
    expect(k).toMatch(/formatToShortNumber\(value, dil: AppLocale\.paraDili\)/);
    expect(PENCERE_SN).toBe(0.28);
  });
  it('büyüklük merdiveni: eşikler, punto, tepe ölçek, flaş, parıltı; süre 1,4', () => {
    const k = iosOku('Components/Animations/PnLCelebrationOverlay.swift');
    expect(k).toMatch(/case \.\.<100:\s*return \.subtle\s*case 100\.\.<10_000:\s*return \.medium\s*case 10_000\.\.<1_000_000:\s*return \.strong\s*default:\s*return \.massive/);
    expect(k).toMatch(/var fontSize: CGFloat \{\s*switch self \{\s*case \.subtle:\s*return 28\s*case \.medium:\s*return 34\s*case \.strong:\s*return 40\s*case \.massive:\s*return 46/);
    expect(k).toMatch(/var textMaxScale: CGFloat \{\s*switch self \{\s*case \.subtle:\s*return 1\.1\s*case \.medium:\s*return 1\.3\s*case \.strong:\s*return 1\.5\s*case \.massive:\s*return 1\.8/);
    expect(k).toMatch(/var flashPeak: Double \{\s*switch self \{\s*case \.subtle:\s*return 0\.08\s*case \.medium:\s*return 0\.15\s*case \.strong:\s*return 0\.22\s*case \.massive:\s*return 0\.35/);
    expect(k).toMatch(/var glowRadius: CGFloat \{\s*switch self \{\s*case \.subtle:\s*return 4\s*case \.medium:\s*return 8\s*case \.strong:\s*return 14\s*case \.massive:\s*return 22/);
    expect(k).toMatch(/duration: pl\.duration \?\? 1\.4/);
    expect(k).toMatch(/let accent = pl\.accent \?\? \(pl\.tone == \.loss \? \.brandRed : \(worn\?\.accent \?\? \.brandCyan\)\)/);
    expect(k).toMatch(/showFinisher: pl\.tone == \.gain && mag == \.massive && worn != nil/);
    expect(BUYUKLUK).toEqual({
      subtle: { punto: 28, tepeOlcek: 1.1, flasTepe: 0.08, parilti: 4 },
      medium: { punto: 34, tepeOlcek: 1.3, flasTepe: 0.15, parilti: 8 },
      strong: { punto: 40, tepeOlcek: 1.5, flasTepe: 0.22, parilti: 14 },
      massive: { punto: 46, tepeOlcek: 1.8, flasTepe: 0.35, parilti: 22 },
    });
    expect(VARSAYILAN_SURE_SN).toBe(1.4);
  });
  it('host: sonuç açıkken bekler, kapanınca 0,30; pops kapısı; kazanç/kayıp animasyon sayıları', () => {
    const k = iosOku('Components/Animations/PnLCelebrationOverlay.swift');
    expect(k).toMatch(/guard lfaStore\.omegatsuResult == nil else \{\s*pendingSpec = spec\s*return/);
    expect(k).toMatch(/if newValue == nil, let queued = pendingSpec \{\s*pendingSpec = nil\s*DispatchQueue\.main\.asyncAfter\(deadline: \.now\(\) \+ 0\.30\)/);
    expect(k).toMatch(/guard spec\.bypassGates \|\| EffectsSettings\.popsOn else/);
    expect(k).toMatch(/NotificationCenter\.default\.post\(name: \.screenShake, object: TraumaScale\.massiveGain\)/);
    expect(k).toMatch(/withAnimation\(RDLMotion\.honest\(\.spring\(response: 0\.3, dampingFraction: 0\.6\)\)\) \{\s*textScale = spec\.magnitude\.textMaxScale\s*textOpacity = 1/);
    expect(k).toMatch(/withAnimation\(RDLMotion\.honest\(RDLMotion\.tapOut\)\?\.delay\(0\.15\)\) \{\s*textScale = 1\.0/);
    expect(k).toMatch(/\.easeIn\(duration: 0\.4\)\.delay\(max\(0\.8, spec\.duration - 0\.6\)\)[^]*?textOpacity = 0\s*textOffsetY = -30/);
    expect(k).toMatch(/withAnimation\(RDLMotion\.honest\(RDLMotion\.settle\.delay\(0\.08\)\)\) \{ flashOpacity = 0 \}/);
    expect(k).toMatch(/\(spec\.dramatic \? 0\.55 : 0\.35\) \* fxIntensity/);
    expect(k).toMatch(/let shakeAmp: CGFloat = spec\.dramatic \? 12 : 6/);
    expect(k).toMatch(/shakeAmp, -shakeAmp, shakeAmp \* 0\.66, -shakeAmp \* 0\.66,\s*shakeAmp \* 0\.33, -shakeAmp \* 0\.33, 0,/);
    expect(k).toMatch(/Double\(i\) \* 0\.04/);
    expect(k).toMatch(/\.easeIn\(duration: 0\.3\)\.delay\(max\(spec\.dramatic \? 1\.3 : 0\.7, spec\.duration - 0\.6\)\)/);
    expect(k).toMatch(/withAnimation\(RDLMotion\.honest\(\.easeOut\(duration: 0\.7\)\)\) \{ finisherSweep = 1\.0 \}/);
    expect(k).toMatch(/asyncAfter\(deadline: \.now\(\) \+ 0\.75\) \{\s*var t = Transaction\(\); t\.disablesAnimations = true\s*withTransaction\(t\) \{ finisherSweep = -1\.0 \}/);
    expect(BEKLEYEN_GECIKME_SN).toBe(0.3);
    expect(KAZANC).toMatchObject({ girisYayi: { response: 0.3, dampingFraction: 0.6 }, oturmaGecikmeSn: 0.15, flasYukselisSn: 0.08, flasGecikmeSn: 0.08, flasDususSn: 0.34, sonusTabanSn: 0.8, sonusPayiSn: 0.6, sonusSn: 0.4, sonusKaydirma: -30, bitiriciSn: 0.7, bitiriciSifirSn: 0.75 });
    expect(KAYIP).toMatchObject({ flasTepe: 0.35, dramatikFlasTepe: 0.55, flasDususSn: 0.45, genlik: 6, dramatikGenlik: 12, adimSn: 0.04, sonusTabanSn: 0.7, dramatikSonusTabanSn: 1.3, sonusSn: 0.3 });
    expect(TRAVMA.massiveGain).toBe(0.6);
  });
  it('kademe ilanı: yukarı, ≥ combo, sonuç kapalı; haptik merdiveni; MASSIVE+ banner strong, PRIMAL+ massive; 1,5 sn bastırma', () => {
    const k = iosOku('Components/LFAGame/TierAnnouncerWatcher.swift');
    expect(k).toMatch(/guard newTier\.rawValue > old\.rawValue,\s*newTier\.rawValue >= ComboTier\.combo\.rawValue,\s*lfaStore\.omegatsuResult == nil else \{ return \}/);
    expect(k).toMatch(/case \.massive:\s*SFXManager\.shared\.playEnhanced\(\.success, haptic: \.successPop\)/);
    expect(k).toMatch(/case \.legendary, \.primal, \.mythic, \.godlike, \.transcendent, \.absolute:\s*SFXManager\.shared\.playEnhanced\(\.rare, haptic: \.heavy\)/);
    expect(k).toMatch(/default: \/\/ combo \/ high — alçak ilan tıkı\s*SFXManager\.shared\.playEnhanced\(\.combo, haptic: \.medium\)/);
    expect(k).toMatch(/if tier\.rawValue >= ComboTier\.massive\.rawValue \{\s*let mag: RealizeMagnitude = tier\.rawValue >= ComboTier\.primal\.rawValue \? \.massive : \.strong/);
    expect(k).toMatch(/DamageBurstEmitter\.suppressUntil = Date\(\)\.addingTimeInterval\(1\.5\)/);
    expect(k).toMatch(/heroText: tier\.label,\s*magnitude: mag,\s*tone: \.gain,\s*accent: tier\.glow,\s*sound: \.silent/);
    const p = iosOku('View/Main/Game/LFAPlayView.swift');
    expect(p).toMatch(/case idle\s*\/\/ 0\s*case spark\s*\/\/ 1-9\s*case combo\s*\/\/ 10-99\s*case high\s*\/\/ 100-999\s*case massive\s*\/\/ 1K-9\.9K\s*case legendary\s*\/\/ 10K-99\.9K\s*case primal/);
    expect(p).toMatch(/if delta > 0 && !didBanner \{ spawnDamageBurst\(amount: delta\) \}/);
    expect(BASAMAK).toEqual({ combo: 2, massive: 4, legendary: 5, primal: 6 });
    expect(BANNER_BASTIRMA_SN).toBe(1.5);
  });
  it('sarsıntı: 24 pt × intensity, 0,1…1, 3 salınım, 2,37 / 0,6 / 0,55, arrive; düşen vuruş subtle · loss · rdlSolukAcik · sessiz', () => {
    const k = iosOku('Components/Animations/TraumaShake.swift');
    expect(k).toMatch(/var shakesPerUnit: CGFloat = 3/);
    expect(k).toMatch(/let decay = \(1 - animatableData\) \* \(1 - animatableData\)/);
    expect(k).toMatch(/let osc = sin\(animatableData \* \.pi \* shakesPerUnit \* 2\)/);
    expect(k).toMatch(/let oscY = sin\(animatableData \* \.pi \* shakesPerUnit \* 2\.37 \+ 0\.6\)/);
    expect(k).toMatch(/let y = travel \* 0\.55 \* decay \* oscY/);
    expect(k).toMatch(/let mag = min\(1\.0, max\(0\.1, \(note\.object as\? CGFloat\) \?\? 0\.4\)\)/);
    expect(k).toMatch(/travel = mag \* normalize\(24\) \* CGFloat\(EffectsSettings\.intensity\)/);
    expect(k).toMatch(/withAnimation\(RDLMotion\.honest\(RDLMotion\.arrive\)\) \{ phase = 1 \}/);
    expect(k).toMatch(/guard !reduceMotion, EffectsSettings\.screenShakeOn else \{ return \}/);
    expect(SARSINTI).toMatchObject({ yolPt: 24, salinim: 3, sureSn: 0.45, enAz: 0.1, enCok: 1 });
    expect(TRAVMA).toMatchObject({ mugetsuPeak: 0.7, varsayilan: 0.4 });
    const p = iosOku('View/Main/Game/LFAPlayView.swift');
    expect(p).toMatch(/heroText: AppLocale\.plural\("lfa\.outbox\.dropped", dusen\),\s*magnitude: \.subtle,\s*tone: \.loss,\s*accent: Color\.rdlSolukAcik,\s*sound: \.silent/);
    expect(DUSEN_VURUS).toEqual({ buyukluk: 'subtle', ton: 'kayip' });
  });
});

// ── Saf katman ───────────────────────────────────────────────────────────────────────────────

describe('yayıcı', () => {
  const kur = () => {
    let t = 0;
    const kuyruk: { f: () => void; ne: number }[] = [];
    const y = new VurusYayicisi(() => t, (f, ms) => kuyruk.push({ f, ne: t + ms }));
    const cikti: number[] = [];
    y.dinleyici = n => cikti.push(n);
    const ilerle = (ms: number) => {
      t += ms;
      kuyruk.filter(k => k.ne <= t).forEach(k => k.f());
      kuyruk.splice(0, kuyruk.length, ...kuyruk.filter(k => k.ne > t));
    };
    return { y, cikti, ilerle };
  };
  it('ilk delta anında; pencere içindekiler tek kuyruk pop olarak toplanır', () => {
    const { y, cikti, ilerle } = kur();
    y.yay(1);
    expect(cikti).toEqual([1]);
    ilerle(50); y.yay(1);
    ilerle(50); y.yay(3);
    expect(cikti).toEqual([1]);
    ilerle(179);
    expect(cikti).toEqual([1]);
    ilerle(1);
    expect(cikti).toEqual([1, 4]);
  });
  it('yeni delta eski kuyruğu devralır; 0 ve eksi yok sayılır; pencere dışı yeniden leading', () => {
    const { y, cikti, ilerle } = kur();
    y.yay(2);
    ilerle(100); y.yay(2);
    ilerle(100); y.yay(2); // kuyruk yine son atıştan 280 ms sonrasına (iOS `window - since`)
    ilerle(79);
    expect(cikti).toEqual([2]);
    ilerle(1);
    expect(cikti).toEqual([2, 4]);
    ilerle(100);
    expect(cikti).toEqual([2, 4]);
    y.yay(0); y.yay(-3);
    ilerle(1000); y.yay(7);
    expect(cikti).toEqual([2, 4, 7]);
  });
  it('bastırma: içindeki ateş ve birikmiş delta düşer', () => {
    const { y, cikti, ilerle } = kur();
    y.bastir(1.5);
    y.yay(5);
    ilerle(300); y.yay(5);
    ilerle(300);
    expect(cikti).toEqual([]);
    ilerle(1000); y.yay(9);
    expect(cikti).toEqual([9]);
  });
});

it('büyüklük ve metin: eşikler iOS; "+" + kısa sayı (floor), EN/TR', () => {
  expect([0, 99, 100, 9_999, 10_000, 999_999, 1_000_000].map(buyukluk)).toEqual(['subtle', 'subtle', 'medium', 'medium', 'strong', 'strong', 'massive']);
  expect(buyukluk(-150)).toBe('medium');
  expect(patlamaMetni(5, 'en')).toBe('+5');
  expect(patlamaMetni(1_999_999, 'en')).toBe('+1.9M');
  expect(patlamaMetni(1500, 'tr')).toBe('+1,5 B');
});

it('yük → spec: aksan (kayıp kırmızı · kazanç kuşanılan ∨ camgöbeği), büyüklük miktardan, süre 1,4, bitirici + unvan yalnız massive kuşanılmışta', () => {
  const r = { kirmizi: '#F00', camgobegi: '#0FF' };
  expect(yukuCoz({ heroText: '+8', amount: 8 }, null, null, r)).toMatchObject({ buyukluk: 'subtle', ton: 'kazanc', aksan: '#0FF', sureSn: 1.4, bitirici: false, unvan: null, subtitle: null, header: null });
  expect(yukuCoz({ heroText: 'x', ton: 'kayip' }, 'bushido', '#AAA', r)).toMatchObject({ aksan: '#F00', buyukluk: 'medium' });
  expect(yukuCoz({ heroText: 'x', amount: 2_000_000 }, 'tempest', HAT_RENGI.tempest, r)).toMatchObject({ aksan: HAT_RENGI.tempest, buyukluk: 'massive', bitirici: true, unvan: HAT_UNVANI.tempest });
  expect(yukuCoz({ heroText: 'x', amount: 2_000_000 }, null, null, r)).toMatchObject({ bitirici: false, unvan: null });
  expect(yukuCoz({ heroText: 'x', buyukluk: 'strong', aksan: '#123', sureSn: 2 }, null, null, r)).toMatchObject({ buyukluk: 'strong', aksan: '#123', sureSn: 2 });
  expect(kazancSonusGecikmesi(1.4)).toBe(0.8);
  expect(kazancSonusGecikmesi(2.6)).toBe(2);
  expect(kayipSonusGecikmesi(1.4, false)).toBeCloseTo(0.8, 9);
  expect(kayipSonusGecikmesi(1.4, true)).toBeCloseTo(1.3, 9);
  expect(kayipSonusGecikmesi(2.6, true)).toBeCloseTo(2, 9);
  expect(kayipSarsintisi(false)).toEqual([6, -6, 3.96, -3.96, 1.98, -1.98, 0]);
  expect(kayipSarsintisi(true)[0]).toBe(12);
});

it('kademe ilanı: yalnız yukarı ve ≥ combo; sonuç açıkken sus; haptik ve banner merdiveni', () => {
  expect(kademeIlani(0, 1, false)).toBeNull();
  expect(kademeIlani(3, 2, false)).toBeNull();
  expect(kademeIlani(1, 2, true)).toBeNull();
  expect(kademeIlani(1, 2, false)).toEqual({ his: 'medium', banner: null });
  expect(kademeIlani(2, 3, false)).toEqual({ his: 'medium', banner: null });
  expect(kademeIlani(3, 4, false)).toEqual({ his: 'success', banner: 'strong' });
  expect(kademeIlani(4, 5, false)).toEqual({ his: 'heavy', banner: 'strong' });
  expect(kademeIlani(5, 6, false)).toEqual({ his: 'heavy', banner: 'massive' });
  expect(kademeIlani(0, 10, false)).toEqual({ his: 'heavy', banner: 'massive' });
});

it('sarsıntı dalgası: iOS formülü, uçlarda sıfır, yol kırpılır ve intensity ile çarpılır; örnekler eşit aralıklı', () => {
  expect(sarsintiDalgasi(0)).toEqual({ x: 0, y: expect.closeTo(0.55 * Math.sin(0.6), 9) });
  expect(sarsintiDalgasi(1)).toEqual({ x: expect.closeTo(0, 9), y: expect.closeTo(0, 9) });
  const p = 0.25;
  expect(sarsintiDalgasi(p).x).toBeCloseTo((1 - p) ** 2 * Math.sin(p * Math.PI * 6), 9);
  expect(sarsintiDalgasi(p).y).toBeCloseTo(0.55 * (1 - p) ** 2 * Math.sin(p * Math.PI * 3 * 2.37 + 0.6), 9);
  expect(sarsintiYolu(0.6, 1)).toBeCloseTo(14.4);
  expect(sarsintiYolu(5, 0.5)).toBeCloseTo(12);
  expect(sarsintiYolu(0, 1)).toBeCloseTo(2.4);
  const o = sarsintiOrnekleri(4);
  expect(o.faz).toEqual([0, 0.25, 0.5, 0.75, 1]);
  expect(o.x).toHaveLength(5);
  expect(o.y[0]).toBeCloseTo(0.55 * Math.sin(0.6), 9);
});

it('sars: Reduce Motion ya da screenShake kapalı → yutar; açıkken şiddet kaydedilir', () => {
  sars(0.6);
  expect(__sonSarsinti()).toBe(0.6);
  __sarsintiSifirla();
  act(() => { useEfektAyarlari.setState({ screenShake: false }); });
  sars(0.6);
  expect(__sonSarsinti()).toBeNull();
  act(() => { useEfektAyarlari.setState({ screenShake: true }); });
  sarsintiKapisi(true);
  sars(0.6);
  expect(__sonSarsinti()).toBeNull();
});

// ── Host ─────────────────────────────────────────────────────────────────────────────────────

describe('host', () => {
  it('kombo deltası → "+N" pop (kuşanılan aksan); süre bitince söner; yeni pop devralır', () => {
    act(() => { useSecimler.setState({ yururluk: 'tetsu' }); });
    const r = ciz();
    expect(r.root.findAll(n => n.props.testID === 'lfa-patlama')).toHaveLength(0);
    act(() => { useLFAStore.setState({ rawCombo: '5' }); });
    expect(metin(r)).toBe('+5');
    const m = r.root.findAll(n => n.props.testID === 'lfa-patlama-metin' && typeof n.props.children === 'string')[0];
    expect(Object.assign({}, ...[m.props.style].flat(4))).toMatchObject({ fontSize: 28, color: HAT_RENGI.tetsu });
    act(() => { jest.advanceTimersByTime(1399); });
    expect(metin(r)).toBe('+5');
    act(() => { jest.advanceTimersByTime(1); });
    expect(metin(r)).toBeNull();
    // Birleştirme: pencere içindeki iki delta tek pop.
    act(() => { useLFAStore.setState({ rawCombo: '6' }); });
    expect(metin(r)).toBe('+1');
    act(() => { jest.advanceTimersByTime(100); useLFAStore.setState({ rawCombo: '8' }); });
    act(() => { jest.advanceTimersByTime(50); useLFAStore.setState({ rawCombo: '9' }); });
    expect(metin(r)).toBe('+1');
    act(() => { jest.advanceTimersByTime(130); });
    expect(metin(r)).toBe('+3');
    expect(tuketiciVarMi('pops') && tuketiciVarMi('flashes') && tuketiciVarMi('glow') && tuketiciVarMi('screenShake')).toBe(true);
  });
  it('kombo düşüşü pop üretmez; pops kapalıyken hiç çizilmez', () => {
    const r = ciz();
    act(() => { useLFAStore.setState({ rawCombo: '5' }); });
    act(() => { jest.advanceTimersByTime(1400); });
    act(() => { useLFAStore.setState({ rawCombo: '0' }); });
    expect(metin(r)).toBeNull();
    act(() => { useEfektAyarlari.setState({ pops: false }); });
    act(() => { jest.advanceTimersByTime(500); useLFAStore.setState({ rawCombo: '3' }); });
    expect(metin(r)).toBeNull();
  });
  it('sonuç ekranı açıkken pop bekler (son gelen kazanır), kapanınca 0,30 sn sonra gösterilir', () => {
    const r = ciz();
    act(() => { useLFAStore.setState({ omegatsuResult: { score: '1', displayScore: '1', peakAPS: '1', dropTier: 'None', drop: null, dailyP1xReward: '0', isFirstChainOfDay: false, ranked: true } }); });
    act(() => { patlamaYolla({ heroText: 'A' }); });
    act(() => { patlamaYolla({ heroText: 'B' }); });
    expect(metin(r)).toBeNull();
    act(() => { useLFAStore.setState({ omegatsuResult: null }); });
    act(() => { jest.advanceTimersByTime(299); });
    expect(metin(r)).toBeNull();
    act(() => { jest.advanceTimersByTime(1); });
    expect(metin(r)).toBe('B');
  });
  it('kademe yukarı geçişi: haptik, MASSIVE+ banner (etiket, kademe rengi, strong), o karenin tap-pop\'u atlanır, 1,5 sn bastırma', () => {
    const r = ciz();
    act(() => { useLFAStore.setState({ rawCombo: '3' }); }); // tohum: ilk gözlem "0"dı → ilk değer sessiz tohum (spark)
    expect(hisler).toEqual([]);
    act(() => { jest.advanceTimersByTime(1400); useLFAStore.setState({ rawCombo: '12' }); }); // spark → combo
    expect(hisler).toEqual(['medium']);
    expect(metin(r)).toBe('+9');
    act(() => { jest.advanceTimersByTime(1400); useLFAStore.setState({ rawCombo: '1200' }); }); // combo → massive (high atlandı)
    expect(hisler).toEqual(['medium', 'success']);
    expect(metin(r)).toBe(KOMBO_BASAMAKLARI[3].etiket);
    const m = r.root.findAll(n => n.props.testID === 'lfa-patlama-metin' && typeof n.props.children === 'string')[0];
    expect(Object.assign({}, ...[m.props.style].flat(4))).toMatchObject({ fontSize: 40, color: '#F97316' });
    // Bastırma: 1,5 sn içindeki deltalar pop üretmez.
    act(() => { jest.advanceTimersByTime(1400); useLFAStore.setState({ rawCombo: '1300' }); });
    expect(metin(r)).toBeNull();
    act(() => { jest.advanceTimersByTime(200); useLFAStore.setState({ rawCombo: '1400' }); });
    expect(metin(r)).toBe('+100');
  });
  it('legendary+ heavy ve PRIMAL+ massive banner; sonuç açıkken ilan yok', () => {
    const r = ciz();
    act(() => { useLFAStore.setState({ rawCombo: '1000' }); });
    act(() => { jest.advanceTimersByTime(1400); useLFAStore.setState({ rawCombo: '100000' }); });
    expect(hisler).toEqual(['heavy']);
    const m = r.root.findAll(n => n.props.testID === 'lfa-patlama-metin' && typeof n.props.children === 'string')[0];
    expect(m.props.children).toBe(KOMBO_BASAMAKLARI[5].etiket);
    expect(Object.assign({}, ...[m.props.style].flat(4))).toMatchObject({ fontSize: 46 });
    expect(__sonSarsinti()).toBe(0.6);
    act(() => { useLFAStore.setState({ omegatsuResult: { score: '1', displayScore: '1', peakAPS: '1', dropTier: 'None', drop: null, dailyP1xReward: '0', isFirstChainOfDay: false, ranked: true } }); });
    act(() => { jest.advanceTimersByTime(1400); useLFAStore.setState({ rawCombo: '1000000' }); });
    expect(hisler).toEqual(['heavy']);
  });
  it('kayıp pop: kırmızı değilse verilen aksan, sarsıntı sütunu, 0,8 sonra söner; massive kuşanılmış kazançta bitirici + unvan', () => {
    act(() => { useSecimler.setState({ yururluk: 'bushido' }); });
    const r = ciz();
    act(() => { patlamaYolla({ heroText: '3 taps', ton: 'kayip', buyukluk: 'subtle', aksan: '#ABCDEF' }); });
    const m = r.root.findAll(n => n.props.testID === 'lfa-patlama-metin' && typeof n.props.children === 'string')[0];
    expect(Object.assign({}, ...[m.props.style].flat(4))).toMatchObject({ color: '#ABCDEF', fontSize: 28 });
    expect(r.root.findAll(n => n.props.testID === 'lfa-patlama' && n.props.pointerEvents === 'none').length).toBeGreaterThan(0);
    act(() => { jest.advanceTimersByTime(1400); });
    act(() => { patlamaYolla({ heroText: '+1M', amount: 1_000_000 }); });
    expect(r.root.findAll(n => n.props.testID === 'lfa-patlama-bitirici')).not.toHaveLength(0);
    expect(metin(r, 'lfa-patlama-unvan')).toBe(HAT_UNVANI.bushido);
  });
  it('ekran sökülünce abonelik düşer', () => {
    const r = ciz();
    act(() => r.unmount());
    acik.splice(0);
    act(() => { useLFAStore.setState({ rawCombo: '5' }); });
    expect(hisler).toEqual([]);
    expect(fx).toBeDefined();
  });
});
