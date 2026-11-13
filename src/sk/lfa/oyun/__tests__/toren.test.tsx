/**
 * X114-D4-6 (Blok 563) · törenler: Dōjō ritüeli · usta mantrası · zirveyi aşma töreni (rekor hafızası).
 * Sayılar ve metinler iOS kaynağından çivilenir (kardeş depo yoksa iOS bölümü ⚪).
 */
import React from 'react';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import { AccessibilityInfo } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { kosulluBlok, kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import { useLFAStore } from '../../../../store/LFA/LFAStore';
import { useSecimler } from '../../../ekranlar/salon/secimler';
import { HAT_UNVANI } from '../../../ekranlar/salon/kimlik';
import { useEfektAyarlari } from '../../../ekranlar/ayarlar/efekt';
import { fx } from '../../../fx/fx';
import { DojoRitueli, MANTRA, RITUEL, TOREN_TEPESI, UstaMantrasi, __rituelSifirla, rituelMantrasi } from '../kaplama/Toren';
import { ZIRVE_ANAHTARI, ZIRVE_TUTUS_SN, zirveAc, zirveAdim, zirveCumlesi, zirveYazilacak } from '../kaplama/zirve';
import * as oda from '../oda/OdaDunyasi';
import { useSkDurum } from '../../../kabuk/durum';
import { oyunT } from '../dil';

let mockOdakta = true;
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useIsFocused: () => mockOdakta,
}));

const IOS = kardesKaynak('IOS');
const iosVar = spawnSync('git', ['-C', IOS.kok, 'rev-parse', '--git-dir']).status === 0;
const iosOku = (yol: string) =>
  spawnSync('git', ['-C', IOS.kok, 'show', `${IOS.ref}:CryptoHighway/${yol}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).stdout;

const ilk = useLFAStore.getState();
const acik: ReactTestRenderer.ReactTestRenderer[] = [];
const ciz = (el: React.ReactElement) => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => { r = ReactTestRenderer.create(el); });
  acik.push(r);
  return r;
};
const metin = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll(n => typeof n.props.children === 'string').map(n => n.props.children as string);

beforeEach(() => {
  mockOdakta = true;
  jest.useFakeTimers();
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockImplementation(() => Promise.resolve(false));
  __rituelSifirla();
  act(() => {
    useSkDurum.setState({ dunya: 'train' });
    useLFAStore.setState({ ...ilk, rawCombo: '0', isOmegatsuActive: false, omegatsuResult: null });
    useSecimler.setState({ yururluk: null });
    useEfektAyarlari.setState({ ambient: true, motion: true });
  });
});
afterEach(() => {
  acik.splice(0).forEach(r => act(() => r.unmount()));
  jest.useRealTimers();
  jest.restoreAllMocks();
});

kosulluBlok(iosVar, 'IOS')('iOS kaynağı (25d54998)', () => {
  const k = () => iosOku('View/Main/Game/LFAPlayView.swift');
  it('ritüel: 1,2 / 1,0 sn deneme, 60 sn bütçe, %22 köprü, 2,4 sn, −150, ölçek 1,08, yay 0,32 / 0,75', () => {
    const s = k();
    expect(s).toMatch(/guard Date\(\)\.timeIntervalSince\(startedAt\) < 60/);
    expect(s).toMatch(/deadline: \.now\(\) \+ \(attempt == 0 \? 1\.2 : 1\.0\)/);
    expect(s).toMatch(/if Double\.random\(in: 0\.\.\.1\) < 0\.22 \{/);
    expect(s).toMatch(/AppLocale\.t\("lfa\.dojo\.bridge\.1"\),\s*AppLocale\.t\("lfa\.dojo\.bridge\.2"\),\s*AppLocale\.t\("lfa\.dojo\.bridge\.3"\)/);
    expect(s).toMatch(/withAnimation\(RDLMotion\.honest\(\.spring\(response: 0\.32, dampingFraction: 0\.75\)\)\) \{\s*showDojoRitual = true/);
    expect(s).toMatch(/asyncAfter\(deadline: \.now\(\) \+ 2\.4\) \{\s*withAnimation\(RDLMotion\.honest\(RDLMotion\.arrive\)\) \{\s*showDojoRitual = false/);
    expect(s).toMatch(/\.offset\(y: -normalizeHeight\(150\)\)\s*\.transition\(reduceMotion \? \.opacity : \.opacity\.combined\(with: \.scale\(scale: 1\.08\)\)\)/);
    expect(s).toMatch(/\.font\(\.system\(size: normalize\(32\), weight: \.black, design: \.monospaced\)\)\s*\.foregroundStyle\(ritualAccent\)\s*\.tracking\(3\)/);
    expect(s).toMatch(/\.font\(\.system\(size: normalize\(14\), weight: \.bold, design: \.monospaced\)\)\s*\.foregroundStyle\(Color\.ensoKagit\)/);
    expect(RITUEL).toEqual({ gecikmeSn: 1.2, denemeSn: 1.0, butceSn: 60, sureSn: 2.4, kopruOlasilik: 0.22, ustOteleme: 150 });
    expect(iosOku('Components/LFAGame/FocusChamberEnvironment.swift')).toMatch(/let peak: CGFloat = activeWorn != nil \? 1\.0 : 0\.55/);
    expect(TOREN_TEPESI).toEqual({ kusanilmis: 1, notr: 0.55 });
    expect(iosOku('Utils/MantraVault.swift')).toMatch(/static func pool\(\) -> \[String\] \{\s*\[baseMantra\] \+ earnedTexts\(\)/);
  });
  it('mantra: 2,2 sn, −120, ölçek 1,15, yay 0,28 / 0,7, 24 / 32 pt, menekşe', () => {
    const s = k();
    expect(s).toMatch(/withAnimation\(RDLMotion\.honest\(\.spring\(response: 0\.28, dampingFraction: 0\.7\)\)\) \{\s*showReaderMantra = true/);
    expect(s).toMatch(/asyncAfter\(deadline: \.now\(\) \+ 2\.2\)/);
    expect(s).toMatch(/\.offset\(y: -normalizeHeight\(120\)\)\s*\.transition\(reduceMotion \? \.opacity : \.opacity\.combined\(with: \.scale\(scale: 1\.15\)\)\)/);
    expect(s).toMatch(/size: normalize\(24\), weight: \.black[\s\S]{0,120}Color\.rdlMetin[\s\S]{0,200}size: normalize\(32\), weight: \.black[\s\S]{0,120}Color\.brandPurple/);
    expect(MANTRA).toEqual({ sureSn: 2.2, ustOteleme: 120 });
  });
  it('zirve: lfaPeakCombo, ≥ 100, hard 3,6 sn eşik anı, iki cümle', () => {
    const s = k();
    expect(s).toMatch(/UserDefaults\.standard\.integer\(forKey: "lfaPeakCombo"\)/);
    expect(s).toMatch(/senseiRememberedPeak >= 100, v > senseiRememberedPeak/);
    expect(s).toMatch(/surpassRitualShown = lastComboValue > senseiRememberedPeak/);
    expect(s).toMatch(/showCoachPrompt\(line, intensity: \.hard, holdSec: 3\.6, esikAni: true\)/);
    expect(s).toContain('line = "\\(peakStr). You passed \\(prevStr), \\(title). The master keeps this one."');
    expect(s).toContain('line = "\\(peakStr). A new mark. Past \\(prevStr)."');
    expect([ZIRVE_ANAHTARI, ZIRVE_TUTUS_SN]).toEqual(['lfaPeakCombo', 3.6]);
  });
});

describe('zirve hafızası (saf)', () => {
  it('rekorun üstünde girilen oturumda tören yok; rekoru ilk geçişte bir kez; koç doluysa sonraki adımda', () => {
    expect(zirveAc(150, 200).gosterildi).toBe(true);
    const d = zirveAc(150, 10);
    expect(zirveAdim(d, 120, false)).toBe(false);
    expect(zirveAdim(d, 150, false)).toBe(false); // rekora EŞİT: geçmedi (iOS `v > senseiRememberedPeak`)
    expect(zirveAdim(d, 151, true)).toBe(false); // koç konuşuyor
    expect(zirveAdim(d, 152, false)).toBe(true);
    expect(zirveAdim(d, 300, false)).toBe(false); // bir kez
    expect(zirveYazilacak(d)).toBe(300);
  });
  it('rekor < 100 → tören yok ama rekor yine yazılır; geçmediyse yazım yok', () => {
    const d = zirveAc(40, 0);
    expect(zirveAdim(d, 41, false)).toBe(false);
    expect(zirveYazilacak(d)).toBe(41);
    expect(zirveYazilacak(zirveAc(40, 0))).toBeNull();
  });
  it('cümleler (kasıtlı EN)', () => {
    expect(zirveCumlesi('1,204', '1,000', 'STILL HAND')).toBe('1,204. You passed 1,000, STILL HAND. The master keeps this one.');
    expect(zirveCumlesi('1,204', '1,000', null)).toBe('1,204. A new mark. Past 1,000.');
  });
});

describe('Dōjō ritüeli', () => {
  it('mantra: %22 köprü satırı, değilse temel mantra (RN havuzu = temel)', () => {
    expect(rituelMantrasi(() => 0.5)).toBe(oyunT('lfa.mantra.base'));
    const z = [0.1, 0.9];
    expect(rituelMantrasi(() => z.shift()!)).toBe(oyunT('lfa.dojo.bridge.3'));
    const y = [0.1, 0.0];
    expect(rituelMantrasi(() => y.shift()!)).toBe(oyunT('lfa.dojo.bridge.1'));
  });
  it('1,2 sn sonra bir kez: başlık + mantra, orta titreşim, dünya nötr tepeyle eğilir; 2,4 sn sonra söner; oturumda ikinci kez yok', () => {
    const his = jest.spyOn(fx, 'his');
    const toren = jest.spyOn(oda, 'dunyaToreni');
    const r = ciz(<DojoRitueli zar={() => 0.5} />);
    act(() => jest.advanceTimersByTime(1100));
    expect(r.root.findAll(n => n.props.testID === 'lfa-toren-dojo')).toHaveLength(0);
    act(() => jest.advanceTimersByTime(200));
    expect(metin(r)).toEqual(expect.arrayContaining([oyunT('lfa.dojo.ritualTitle'), oyunT('lfa.mantra.base')]));
    expect(his).toHaveBeenCalledWith('medium');
    expect(toren).toHaveBeenCalledWith(0.55);
    expect(r.root.findAll(n => n.props.testID === 'lfa-toren-unvan')).toHaveLength(0);
    act(() => jest.advanceTimersByTime(2400 + 500));
    expect(r.root.findAll(n => n.props.testID === 'lfa-toren-dojo')).toHaveLength(0);
    const r2 = ciz(<DojoRitueli zar={() => 0.5} />);
    act(() => jest.advanceTimersByTime(5000));
    expect(r2.root.findAll(n => n.props.testID === 'lfa-toren-dojo')).toHaveLength(0);
  });
  it('ekran odakta değilken (sekme arkada bağlı) zamanlanmaz, bayrak yanmaz; odağa gelince sunulur', () => {
    mockOdakta = false;
    const r = ciz(<DojoRitueli zar={() => 0.5} />);
    act(() => jest.advanceTimersByTime(5000));
    expect(r.root.findAll(n => n.props.testID === 'lfa-toren-dojo')).toHaveLength(0);
    mockOdakta = true;
    act(() => r.update(<DojoRitueli zar={() => 0.4} />));
    act(() => jest.advanceTimersByTime(1300));
    expect(r.root.findAll(n => n.props.testID === 'lfa-toren-dojo').length).toBeGreaterThan(0);
  });
  it('kabuğun etkin dünyası Train değilken (ekran arkada bağlı) zamanlanmaz; Train\'e geçince sunulur', () => {
    act(() => useSkDurum.setState({ dunya: 'terminal' }));
    const r = ciz(<DojoRitueli zar={() => 0.5} />);
    act(() => jest.advanceTimersByTime(5000));
    expect(r.root.findAll(n => n.props.testID === 'lfa-toren-dojo')).toHaveLength(0);
    act(() => useSkDurum.setState({ dunya: 'train' }));
    act(() => jest.advanceTimersByTime(1300));
    expect(r.root.findAll(n => n.props.testID === 'lfa-toren-dojo').length).toBeGreaterThan(0);
  });
  it('kuşanılmış hat: unvan satırı ve tam tepe (1,0)', () => {
    act(() => useSecimler.setState({ yururluk: 'bushido' }));
    const toren = jest.spyOn(oda, 'dunyaToreni');
    const r = ciz(<DojoRitueli zar={() => 0.5} />);
    act(() => jest.advanceTimersByTime(1300));
    expect(metin(r)).toContain(HAT_UNVANI.bushido);
    expect(toren).toHaveBeenCalledWith(1);
  });
  it('Omegatsu sonucu açıkken bayrak yanmaz, kapanınca sunulur', () => {
    act(() => useLFAStore.setState({ omegatsuResult: {} as never }));
    const r = ciz(<DojoRitueli zar={() => 0.5} />);
    act(() => jest.advanceTimersByTime(4300));
    expect(r.root.findAll(n => n.props.testID === 'lfa-toren-dojo')).toHaveLength(0);
    act(() => useLFAStore.setState({ omegatsuResult: null }));
    act(() => jest.advanceTimersByTime(1000));
    expect(r.root.findAll(n => n.props.testID === 'lfa-toren-dojo').length).toBeGreaterThan(0);
  });
});

describe('usta mantrası', () => {
  it('boss fazı açılınca 2,2 sn: STOP COUNTING / JUST ATTACK; dokunuşa kapalı; faz sürerken tekrar yok', () => {
    const r = ciz(<UstaMantrasi />);
    expect(r.root.findAll(n => n.props.testID === 'lfa-toren-mantra-boss')).toHaveLength(0);
    act(() => useLFAStore.setState({ isOmegatsuActive: true }));
    expect(metin(r)).toEqual(expect.arrayContaining([oyunT('lfa.mantra.line1'), oyunT('lfa.mantra.line2')]));
    const kap = r.root.findAll(n => n.props.testID === 'lfa-toren-mantra-boss' && typeof n.type === 'string')[0];
    expect(kap.props.pointerEvents).toBe('none');
    act(() => jest.advanceTimersByTime(2200 + 500));
    expect(r.root.findAll(n => n.props.testID === 'lfa-toren-mantra-boss')).toHaveLength(0);
  });
});

describe('rekor yazarı (AsyncStorage lfaPeakCombo)', () => {
  it('anahtar iOS ile aynı ad', async () => {
    await AsyncStorage.setItem(ZIRVE_ANAHTARI, '123');
    expect(await AsyncStorage.getItem('lfaPeakCombo')).toBe('123');
  });
});
