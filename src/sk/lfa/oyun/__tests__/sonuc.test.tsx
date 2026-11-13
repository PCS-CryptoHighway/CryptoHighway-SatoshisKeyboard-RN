/**
 * X114-D4-6 (Blok 568) · Omegatsu sonuç ekranının saf katmanı: kademe rengi/şiddeti · sayılar · unvan bandı ·
 * mesaj havuzu · rekor · ısı · zamanlama · haptik merdiveni. Sayılar iOS kaynağından çivilenir (iOS yoksa ⚪).
 */
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import { kosulluBlok, kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import { SABIT } from '../../../ekranlar/rehber/renk';
import {
  CERCEVE_ALT_OPAKLIK, DOKTRIN_ADI, ILK_SERI_ANAHTARI, ISI_PENCERESI_SN, IsiSayaci, KART, MESAJ_INDEKS_ANAHTARI, MUGETSU_ESIGI,
  MUGETSU_FLAS, REKOR_ANAHTARI, SEBEPLER, SON_ZINCIR, TEKRAR_DENE_MESAJLARI, ZAMANLAMA, apsMetni, bonusVarMi, cerceveSiddeti,
  esyaAdi, gunMetni, isiBandi, kademeRengi, kutlamaHaptigi, nadirMi, rekorDegerlendir, sayiCoz, siralamaSebebi, skorMetni,
  sonrakiMesaj, unvanBandi, unvanRengi, zincirSayisi,
} from '../kaplama/sonuc';

const IOS = kardesKaynak('IOS');
const iosVar = spawnSync('git', ['-C', IOS.kok, 'rev-parse', '--git-dir']).status === 0;
const iosOku = (yol: string) =>
  spawnSync('git', ['-C', IOS.kok, 'show', `${IOS.ref}:CryptoHighway/${yol}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).stdout;

kosulluBlok(iosVar, 'IOS')('iOS kaynağı — RN sayıları buradan', () => {
  const host = () => iosOku('Components/LFAGame/LFAOmegatsuResultHost.swift');
  it('kademe rengi ve çizgi şiddeti; nadir kademeler; Basic 64748B', () => {
    const k = host();
    expect(k).toMatch(/if let info = TierDisplayInfo\.from\(dropTier: tier\) \{ return info\.color \}\s*switch tier \{\s*case "Basic": return Color\.celikArduvaz[^\n]*\n\s*default:\s*return Color\.brandPurple/);
    expect(iosOku('Model/ItemTier.swift')).toMatch(/case "Primal":\s*return from\(internalLevel: TierConstants\.ancientMax\)\s*case "Ancient": return from\(internalLevel: TierConstants\.paragonMax\)\s*case "Paragon": return from\(internalLevel: TierConstants\.standardMax\)\s*case "Normal":\s*return from\(internalLevel: 0\)/);
    expect(iosOku('Extensions&Enums/Color.swift')).toMatch(/static let celikArduvaz = Color\(hex: "64748B"\)/);
    expect(k).toMatch(/case "Primal":\s*return \(0\.70, 0\.95, true\)\s*case "Ancient": return \(0\.60, 0\.90, true\)\s*case "Paragon": return \(0\.55, 0\.85, true\)\s*case "Normal":\s*return \(0\.40, 0\.0, false\)\s*case "Basic":\s*return \(0\.30, 0\.0, false\)\s*default:\s*return \(0\.40, 0\.0, false\)/);
    expect(k).toMatch(/tierAccent\.opacity\(0\.08\)/);
    expect(k).toMatch(/let isRareTier = \["Primal", "Ancient", "Paragon"\]\.contains\(result\.dropTier\)/);
    expect(['Primal', 'Ancient', 'Paragon', 'Normal', 'Basic', 'None'].map(kademeRengi)).toEqual(['brandRed', 'tierAncient', 'tierParagon', 'brandMuted', 'celikArduvaz', 'brandPurple']);
    expect(['Primal', 'Ancient', 'Paragon', 'Normal', 'Basic', 'None'].map(cerceveSiddeti)).toEqual([0.7, 0.6, 0.55, 0.4, 0.3, 0.4]);
    expect(CERCEVE_ALT_OPAKLIK).toBe(0.08);
    expect(SABIT.celikArduvaz).toBe('64748B');
  });
  it('sayılar: rakam+nokta süzgeci, en_US_POSIX (gruplamasız), APS tam sayı; gün birimi; eşya adı', () => {
    const k = host();
    expect(k).toMatch(/let cleaned = s\.filter \{ \$0\.isNumber \|\| \$0 == "\." \}\s*guard !cleaned\.isEmpty else \{ return nil \}/);
    expect(k).toMatch(/nf\.locale = Locale\(identifier: "en_US_POSIX"\)/);
    expect(k).toMatch(/return "\\\(Int\(v\.rounded\(\)\)\)"/);
    expect(iosOku('Extensions&Enums/SureBirimi.swift')).toMatch(/static func gun\([^)]*\) -> String \{\s*dil == \.tr \? "\\\(n\) gün" : "\\\(n\)d"/);
    expect(iosOku('Model/ItemTier.swift')).toMatch(/if !info\.prefix\.isEmpty \{ parts\.append\(info\.prefix\) \}\s*if let dl = info\.displayLevel \{ parts\.append\("\+\\\(dl\)"\) \}\s*parts\.append\(name\)\s*return parts\.joined\(separator: " "\)/);
  });
  it('unvan bandı: < 40 CLEAN CHAIN cyan · < 100 APEX CHAIN purple · MUGETSU amber / doktrin adıyla; eşik 100; flaş 0,16 / 0,11; süpürme 0,55', () => {
    const k = host();
    expect(k).toMatch(/case \.\.<40:\s*return \("CLEAN CHAIN", worn\?\.accent \?\? Color\.brandCyan\)\s*case \.\.<100:\s*return \("APEX CHAIN", worn\?\.accent \?\? Color\.brandPurple\)\s*default:\s*let word = worn\.map \{ "MUGETSU · \\\(doctrineDisplayName\(\$0\)\)" \} \?\? "MUGETSU"\s*return \(word, worn\?\.accent \?\? Color\.brandAmber\)/);
    expect(k).toMatch(/case \.bushido: return "BUSHIDŌ"\s*case \.tempest: return "TEMPEST"\s*case \.tetsu:\s*return "TETSU"/);
    expect(k).toMatch(/if scoreFinal >= 100 \{/);
    expect(k).toMatch(/triggerTierFlash\(color: worn\?\.accent \?\? \.brandCyan, peak: worn == nil \? 0\.11 : 0\.16\)/);
    expect(k).toMatch(/colors: \[\.clear, chainTitleAccent\.opacity\(0\.55\), \.clear\]/);
    expect(k).toMatch(/NotificationCenter\.default\.post\(name: \.screenShake, object: TraumaScale\.mugetsuPeak\)/);
    expect(DOKTRIN_ADI).toEqual({ bushido: 'BUSHIDŌ', tempest: 'TEMPEST', tetsu: 'TETSU' });
    expect(MUGETSU_ESIGI).toBe(100);
    expect(MUGETSU_FLAS).toEqual({ kusanilmis: 0.16, notr: 0.11, surpurmeOpaklik: 0.55 });
  });
  it('TRY AGAIN havuzu baytıyla; indeks anahtarı; rekor sessiz tohum; bayrak anahtarları', () => {
    const k = host();
    const blok = k.match(/private static let tryAgainMessages: \[String\] = \[([\s\S]*?)\n {4}\]/)![1];
    const iosHavuz = [...blok.matchAll(/^\s*"((?:[^"\\]|\\.)*)",\s*$/gm)].map(m => m[1].replace(/\\"/g, '"').replace(/\\'/g, "'"));
    expect(iosHavuz).toEqual([...TEKRAR_DENE_MESAJLARI]);
    expect(k).toMatch(/let indexKey = "lfaTryAgainMessageIndex"\s*let nextIndex = UserDefaults\.standard\.integer\(forKey: indexKey\) \+ 1/);
    expect(k).toMatch(/tryAgainMessage = pool\[nextIndex % pool\.count\]/);
    expect(k).toMatch(/let priorBest = UserDefaults\.standard\.double\(forKey: "lfaAllTimeBestScore"\)\s*let beatBest = priorBest > 0 && scoreFinal > priorBest\s*if scoreFinal > priorBest \{ UserDefaults\.standard\.set\(scoreFinal, forKey: "lfaAllTimeBestScore"\) \}/);
    expect(k).toMatch(/@AppStorage\("firstStreakEverShown"\)/);
    expect(k).toMatch(/if let streak = result\.currentStreak, streak == 1, !firstStreakEverShown/);
    expect(k).toMatch(/forKey: "lfaLastChainTs"\)\s*UserDefaults\.standard\.set\(streak, forKey: "lfaLastChainStreak"\)/);
    expect(MESAJ_INDEKS_ANAHTARI).toBe('lfaTryAgainMessageIndex');
    expect(REKOR_ANAHTARI).toBe('lfaAllTimeBestScore');
    expect(ILK_SERI_ANAHTARI).toBe('firstStreakEverShown');
    expect(SON_ZINCIR).toEqual({ zaman: 'lfaLastChainTs', seri: 'lfaLastChainStreak' });
  });
  it('ısı: 90 sn pencere, 3 / 5 / 8 bantları', () => {
    const k = iosOku('Utils/SessionHeatTracker.swift');
    expect(k).toMatch(/private let coolWindow: TimeInterval = 90/);
    expect(k).toMatch(/if n >= 8 \{ return "\\\(n\)x {2}UNSTOPPABLE" \}\s*if n >= 5 \{ return "\\\(n\)x {2}UNCHAINED" \}\s*if n >= 3 \{ return "\\\(n\)x {2}ASCENDING" \}\s*return nil/);
    expect(ISI_PENCERESI_SN).toBe(90);
  });
  it('zamanlama: giriş 0,4/0,78 · 0,94 · çıkış reveal 0,96 · askı 0,35 · hale · flaş · hero · kolonlar · sayım · sayaç · drop · mühür · süpürme · DAY ONE · karartma', () => {
    const k = host();
    expect(k).toMatch(/withAnimation\(\.spring\(response: 0\.4, dampingFraction: 0\.78\)\) \{\s*showOmegatsuResult = true/);
    expect(k).toMatch(/\.scale\(scale: 0\.94\)\s*\.combined\(with: \.opacity\)/);
    expect(k).toMatch(/Exit: opacity 1 → 0 \+ scale 1 → 0\.96 ease-out 0\.22s/);
    expect(k).toMatch(/DispatchQueue\.main\.asyncAfter\(deadline: \.now\(\) \+ 0\.35\) \{ dismissLinger = false \}/);
    expect(k).toMatch(/withAnimation\(\.spring\(response: 0\.35, dampingFraction: 0\.70\)\.delay\(0\.18\)\) \{\s*haloOpacity = 0\.70/);
    expect(k).toMatch(/asyncAfter\(deadline: \.now\(\) \+ 0\.55\) \{\s*withAnimation\(\.easeOut\(duration: 0\.55\)\) \{\s*haloOpacity = 0\.22/);
    expect(k).toMatch(/withAnimation\(\.easeIn\(duration: 0\.08\)\) \{\s*tierFlashOpacity = peak/);
    expect(k).toMatch(/asyncAfter\(deadline: \.now\(\) \+ 0\.10\) \{\s*withAnimation\(\.easeOut\(duration: 0\.32\)\) \{\s*tierFlashOpacity = 0/);
    expect(k).toMatch(/triggerTierFlash\(color: Color\.brandRed, peak: 0\.15\)/);
    expect(k).toMatch(/triggerTierFlash\(color: Color\.tierAncient, peak: 0\.13\)/);
    expect(k).toMatch(/withAnimation\(\.spring\(response: 0\.42, dampingFraction: 0\.72\)\.delay\(0\.20\)\) \{\s*tryAgainHeroScale = 1\.0/);
    expect(k).toMatch(/tryAgainHeroScale = 0\.6\s*tryAgainHeroOpacity = 0/);
    expect(k).toMatch(/\.easeOut\(duration: 0\.3\)\.delay\(0\.35\)\) \{ scoreColOpacity = 1 \}\s*withAnimation\(\.easeOut\(duration: 0\.3\)\.delay\(0\.55\)\) \{ apsColOpacity = 1 \}\s*withAnimation\(\.easeOut\(duration: 0\.3\)\.delay\(0\.75\)\) \{ streakColOpacity = 1 \}/);
    expect(k).toMatch(/for t in \[0\.35, 0\.55, 0\.75\] \{[\s\S]*?SFXManager\.shared\.haptic\(\.light\)/);
    expect(k).toMatch(/withAnimation\(\.easeOut\(duration: 0\.7\)\.delay\(0\.35\)\) \{\s*scoreDisplay = scoreFinal\s*apsDisplay = apsFinal/);
    expect(k).toMatch(/withAnimation\(\.spring\(response: 0\.40, dampingFraction: 0\.78\)\.delay\(0\.45\)\) \{\s*tryAgainCounterReveal = true/);
    expect(k).toMatch(/\.scaleEffect\(tryAgainCounterReveal \? 1\.0 : 0\.85\)/);
    expect(k).toMatch(/asyncAfter\(deadline: \.now\(\) \+ 0\.95\) \{\s*guard showOmegatsuResult else \{ return \}\s*withAnimation\(\.spring\(response: 0\.40, dampingFraction: 0\.78\)\) \{\s*dropRowVisible = true/);
    expect(k).toMatch(/asyncAfter\(deadline: \.now\(\) \+ 1\.05\) \{/);
    expect(k).toMatch(/withAnimation\(\.spring\(response: 0\.35, dampingFraction: 0\.65\)\) \{\s*titleStampVisible = true/);
    expect(k).toMatch(/\.transition\(\.scale\(scale: 1\.3\)\.combined\(with: \.opacity\)\)/);
    expect(k).toMatch(/withAnimation\(RDLMotion\.honest\(RDLMotion\.ceremony\)\) \{ mugetsuSweep = 1\.0 \}/);
    expect(k).toMatch(/asyncAfter\(deadline: \.now\(\) \+ 0\.85\) \{\s*var t = Transaction\(\); t\.disablesAnimations = true\s*withTransaction\(t\) \{ mugetsuSweep = -1\.0 \}/);
    expect(k).toMatch(/withAnimation\(\.spring\(response: 0\.5, dampingFraction: 0\.6\)\) \{\s*celebrateFirstStreak = true/);
    expect(k).toMatch(/asyncAfter\(deadline: \.now\(\) \+ 2\.6\) \{\s*withAnimation\(\.easeOut\(duration: 0\.3\)\) \{\s*celebrateFirstStreak = false/);
    expect(k).toMatch(/asyncAfter\(deadline: \.now\(\) \+ 0\.18\) \{\s*SFXManager\.shared\.play\(\.combo, haptic: \.selectionChange\)\s*withAnimation\(\.spring\(response: 0\.45, dampingFraction: 0\.72\)\) \{\s*self\.showItemDrop = true/);
    expect(k).toMatch(/\.opacity\(showOmegatsuResult \? 0\.45 : 0\)/);
    expect(k).toMatch(/\.frame\(maxWidth: normalizeWidth\(320\)\)/);
    expect(k).toMatch(/RoundedRectangle\(cornerRadius: normalize\(16\)\)\s*\.fill\(Color\.rdlDerinlik\)/);
    expect(k).toMatch(/lineWidth: 0\.7/);
    expect(k).toMatch(/\.frame\(height: 1\.5\)\s*\.frame\(maxWidth: normalizeWidth\(180\)\)/);
    expect(k).toMatch(/\.frame\(width: normalizeWidth\(120\), height: 1\)\s*\.scaleEffect\(x: settleScaleX, anchor: \.center\)\s*\.opacity\(settleScaleX > 0 \? 0\.55 : 0\)/);
    expect(k).toMatch(/\.frame\(width: normalize\(420\), height: normalize\(420\)\)\s*\.blur\(radius: 40\)/);
    expect(ZAMANLAMA).toMatchObject({
      girisYayi: { response: 0.4, dampingFraction: 0.78 }, girisOlcek: 0.94, cikisSn: 0.22, cikisOlcek: 0.96, askiSn: 0.35,
      hale: { gecikmeSn: 0.18, yay: { response: 0.35, dampingFraction: 0.7 }, tepe: 0.7, inisSn: 0.55, inisSuresiSn: 0.55, taban: 0.22 },
      flas: { yukselisSn: 0.08, bekleSn: 0.1, dususSn: 0.32, primal: 0.15, ancient: 0.13 },
      hero: { gecikmeSn: 0.2, yay: { response: 0.42, dampingFraction: 0.72 }, baslangicOlcek: 0.6 },
      kolonlarSn: [0.35, 0.55, 0.75], kolonSn: 0.3, sayim: { gecikmeSn: 0.35, sureSn: 0.7 },
      sayac: { gecikmeSn: 0.45, yay: { response: 0.4, dampingFraction: 0.78 }, baslangicOlcek: 0.85 },
      drop: { gecikmeSn: 0.95, yay: { response: 0.4, dampingFraction: 0.78 } },
      muhur: { gecikmeSn: 1.05, damgaYayi: { response: 0.35, dampingFraction: 0.65 }, damgaOlcek: 1.3 },
      surpurme: { sureSn: 0.9, sifirSn: 0.85 }, ilkSeri: { yay: { response: 0.5, dampingFraction: 0.6 }, sureSn: 2.6, cikisSn: 0.3 },
      dropPopupSn: 0.18, karartma: 0.45,
    });
    expect(KART).toMatchObject({ genislik: 320, kose: 16, cizgi: 0.7, yanPay: 24, sacTeliGenislik: 180, sacTeli: 1.5, nokta: 6, muhurGenislik: 120, haleCap: 420, haleBlur: 40 });
  });
  it('haptik merdiveni: Primal heavy/0,08 heavy/0,18 successPop · Ancient heavy/0,10 successPop · Paragon successPop · Normal medium · Basic light · nadir değilse 0,50 selectionChange + 0,85 light; kapanış dismiss light', () => {
    const k = host();
    expect(k).toMatch(/case "Primal":[\s\S]*?play\(\.rare, haptic: \.heavy\)[\s\S]*?\+ 0\.08\) \{\s*SFXManager\.shared\.haptic\(\.heavy\)[\s\S]*?\+ 0\.18\) \{\s*SFXManager\.shared\.haptic\(\.successPop\)/);
    expect(k).toMatch(/case "Ancient":[\s\S]*?play\(\.rare, haptic: \.heavy\)[\s\S]*?\+ 0\.10\) \{\s*SFXManager\.shared\.haptic\(\.successPop\)/);
    expect(k).toMatch(/case "Paragon":[\s\S]*?play\(\.rare, haptic: \.successPop\)/);
    expect(k).toMatch(/case "Normal":\s*SFXManager\.shared\.play\(\.success, haptic: \.medium\)/);
    expect(k).toMatch(/default: {2}\/\/ "Basic" veya bilinmeyen\s*SFXManager\.shared\.play\(\.success, haptic: \.light\)/);
    expect(k).toMatch(/\+ 0\.50\) \{\s*guard showOmegatsuResult else \{ return \}\s*SFXManager\.shared\.play\(\.combo, haptic: \.selectionChange\)/);
    expect(k).toMatch(/\+ 0\.85\) \{\s*guard showOmegatsuResult else \{ return \}\s*SFXManager\.shared\.play\(\.tap, haptic: \.light\)/);
    expect(k).toMatch(/SFXManager\.shared\.play\(\.dismiss, haptic: \.light\)\s*withAnimation\(RDLMotion\.honest\(RDLMotion\.reveal\)\) \{\s*showOmegatsuResult = false/);
    expect(k).toMatch(/if result\.ranked == false \{/);
    expect(k).toMatch(/sebep == "PACE" \|\| sebep == "CADENCE"/);
    expect(k).toMatch(/if result\.isFirstChainOfDay,\s*let reward = result\.dailyP1xReward,\s*reward != "0",\s*let rewardNum = Double\(reward\), rewardNum > 0/);
    expect(k).toMatch(/if let result = lfaStore\.omegatsuResult,\s*let chain = result\.currentChainCount, chain > 0 \{\s*return chain/);
  });
});

// ── Saf katman ───────────────────────────────────────────────────────────────────────────────

it('nadir kademe; sayı çözümü ve biçimleri; gün; eşya adı; zincir sayısı; bonus; sıralama sebebi', () => {
  expect(['Primal', 'Ancient', 'Paragon', 'Normal', 'Basic', 'None'].map(nadirMi)).toEqual([true, true, true, false, false, false]);
  expect(sayiCoz('1,000,000')).toBe(1_000_000);
  expect(sayiCoz('42.5')).toBe(42.5);
  expect(sayiCoz('—')).toBeNull();
  expect(sayiCoz('')).toBeNull();
  // iOS en_US_POSIX biçimleyicisi gruplamaz (ICU `0.######`; iOS karesi «1000000»).
  expect(skorMetni(1_000_000)).toBe('1000000');
  expect(skorMetni(999.6)).toBe('1000');
  expect(skorMetni(12)).toBe('12');
  expect(apsMetni(14.4)).toBe('14');
  expect(gunMetni(3, 'en')).toBe('3d');
  expect(gunMetni(3, 'tr')).toBe('3 gün');
  expect(esyaAdi('Keyboard', 0)).toBe('Keyboard');
  expect(esyaAdi('Keyboard', 6)).toBe('+6 Keyboard');
  expect(esyaAdi('Keyboard', 10)).toBe('Paragon Keyboard');
  expect(esyaAdi('Keyboard', 1013)).toBe('Ancient +3 Keyboard');
  expect(esyaAdi('Keyboard', 11010)).toBe('Primal Ancient Keyboard');
  expect(zincirSayisi({ currentChainCount: 3 })).toBe(3);
  expect(zincirSayisi({ currentChainCount: 0 })).toBe(0);
  expect(zincirSayisi({})).toBe(0);
  expect(bonusVarMi({ isFirstChainOfDay: true, dailyP1xReward: '1500' })).toBe(1500);
  expect(bonusVarMi({ isFirstChainOfDay: false, dailyP1xReward: '1500' })).toBeNull();
  expect(bonusVarMi({ isFirstChainOfDay: true, dailyP1xReward: '0' })).toBeNull();
  expect(bonusVarMi({ isFirstChainOfDay: true, dailyP1xReward: 'x' })).toBeNull();
  expect(siralamaSebebi({ ranked: false, rankedReason: 'PACE' })).toBe('PACE');
  expect(siralamaSebebi({ ranked: false, rankedReason: 'CADENCE' })).toBe('CADENCE');
  expect(siralamaSebebi({ ranked: false, rankedReason: 'YENI_KOD' })).toBeNull();
  expect(siralamaSebebi({ ranked: true, rankedReason: 'PACE' })).toBeNull();
  expect(SEBEPLER).toEqual(['PACE', 'CADENCE']);
});

it('unvan bandı ve rengi', () => {
  const palet = { brandCyan: '#0FF', brandPurple: '#A0F', brandAmber: '#FA0' };
  expect(unvanBandi(39, null)).toEqual({ metin: 'CLEAN CHAIN', renkAdi: 'brandCyan' });
  expect(unvanBandi(40, null)).toEqual({ metin: 'APEX CHAIN', renkAdi: 'brandPurple' });
  expect(unvanBandi(99, null)).toEqual({ metin: 'APEX CHAIN', renkAdi: 'brandPurple' });
  expect(unvanBandi(100, null)).toEqual({ metin: 'MUGETSU', renkAdi: 'brandAmber' });
  expect(unvanBandi(100, 'bushido')).toEqual({ metin: 'MUGETSU · BUSHIDŌ', renkAdi: 'kusanilan' });
  expect(unvanBandi(12, 'tetsu')).toEqual({ metin: 'CLEAN CHAIN', renkAdi: 'kusanilan' });
  expect(unvanRengi(unvanBandi(100, null), null, palet)).toBe('#FA0');
  expect(unvanRengi(unvanBandi(100, 'tempest'), 'tempest', palet)).toBe('#35E0FF');
  expect(unvanRengi(unvanBandi(10, null), null, palet)).toBe('#0FF');
});

it('mesaj rotasyonu, rekor sessiz tohum, ısı sayacı', () => {
  expect(TEKRAR_DENE_MESAJLARI).toHaveLength(14);
  expect(sonrakiMesaj(0)).toEqual({ indeks: 1, mesaj: TEKRAR_DENE_MESAJLARI[1] });
  expect(sonrakiMesaj(13)).toEqual({ indeks: 14, mesaj: TEKRAR_DENE_MESAJLARI[0] });
  expect(rekorDegerlendir(0, 500)).toEqual({ yaz: 500, yeniZirve: false });
  expect(rekorDegerlendir(500, 600)).toEqual({ yaz: 600, yeniZirve: true });
  expect(rekorDegerlendir(600, 600)).toEqual({ yaz: null, yeniZirve: false });
  let t = 0;
  const isi = new IsiSayaci(() => t);
  expect(isi.bant).toBeNull();
  expect([isi.kazancKaydet(), isi.kazancKaydet()]).toEqual([1, 2]);
  expect(isi.bant).toBeNull();
  t += 10_000;
  expect(isi.kazancKaydet()).toBe(3);
  expect(isi.bant).toBe('3x  ASCENDING');
  isi.kazancKaydet(); isi.kazancKaydet();
  expect(isi.bant).toBe('5x  UNCHAINED');
  isi.kazancKaydet(); isi.kazancKaydet();
  expect(isi.bant).toBe('7x  UNCHAINED');
  isi.kazancKaydet();
  expect(isi.bant).toBe('8x  UNSTOPPABLE');
  expect([isiBandi(7), isiBandi(8), isiBandi(4), isiBandi(5)]).toEqual(['7x  UNCHAINED', '8x  UNSTOPPABLE', '4x  ASCENDING', '5x  UNCHAINED']);
  t += 90_001;
  expect(isi.seviye).toBe(0);
  expect(isi.bant).toBeNull();
  expect(isi.kazancKaydet()).toBe(1);
  expect(isiBandi(2)).toBeNull();
});

it('haptik merdiveni (RN adları: successPop → success · selectionChange → secim)', () => {
  expect(kutlamaHaptigi('Primal')).toEqual([{ sn: 0, his: 'heavy' }, { sn: 0.08, his: 'heavy' }, { sn: 0.18, his: 'success' }]);
  expect(kutlamaHaptigi('Ancient')).toEqual([{ sn: 0, his: 'heavy' }, { sn: 0.1, his: 'success' }]);
  expect(kutlamaHaptigi('Paragon')).toEqual([{ sn: 0, his: 'success' }]);
  expect(kutlamaHaptigi('Normal')).toEqual([{ sn: 0, his: 'medium' }, { sn: 0.5, his: 'secim' }, { sn: 0.85, his: 'light' }]);
  expect(kutlamaHaptigi('Basic')).toEqual([{ sn: 0, his: 'light' }, { sn: 0.5, his: 'secim' }, { sn: 0.85, his: 'light' }]);
  expect(kutlamaHaptigi('None')[0]).toEqual({ sn: 0, his: 'light' });
});
