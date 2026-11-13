/**
 * Blok 569 (X137) · eşya düşüşü kartının saf katmanı: tür eşlemesi · kademe tablosu · beklenti · dikiş basamakları ·
 * haptik merdiveni · set ilerlemesi · zamanlama · parçacık · ölçüler. Sayılar iOS kaynağından çivilenir (iOS yoksa ⚪).
 */
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import { kosulluBlok, kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import { HAT_KODLARI, HAT_RENGI } from '../../../ekranlar/salon/kimlik';
import {
  KART_TURLERI, OLCU, PARCACIK, PARCACIK_TAVANI, ZAMAN, acilisHaptigi, beklentiSuresi, dikisBasamaklari, dikisHaptigi,
  dropTuru, parcacikSayisi, parcaciklarUret, setIlerlemesi,
} from '../kaplama/drop';

const IOS = kardesKaynak('IOS');
const iosVar = spawnSync('git', ['-C', IOS.kok, 'rev-parse', '--git-dir']).status === 0;
const iosOku = (yol: string) =>
  spawnSync('git', ['-C', IOS.kok, 'show', `${IOS.ref}:CryptoHighway/${yol}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).stdout;
const popup = () => iosOku('Components/Animations/ItemDropPopup.swift');
const kacis = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

kosulluBlok(iosVar, 'IOS')('iOS kaynağı — RN sayıları buradan', () => {
  it('tür eşlemesi: standard → normal · paragon · ancient · primalAncient (basic bu yoldan doğmaz)', () => {
    expect(popup()).toMatch(/case \.standard: return \.normal\s*case \.paragon: return \.paragon\s*case \.ancient: return \.ancient\s*case \.primalAncient: return \.primalAncient/);
    expect((['STANDARD', 'PARAGON', 'ANCIENT', 'PRIMAL_ANCIENT'] as const).map(dropTuru)).toEqual(['normal', 'paragon', 'ancient', 'primalAncient']);
  });
  it('kart tablosu: aksan · etiket · hale gücü · parçacık · ışın · primal', () => {
    const k = popup();
    // iOS yazımı: glowStrength 0 / 0.14 / 0.20 / 0.30.
    const iosGuc = (g: number) => (g === 0 ? '0' : g.toFixed(2));
    for (const t of Object.values(KART_TURLERI)) {
      const ek = `${t.primal ? ',\\s*isPrimal: true' : ''}${t.isin ? ',\\s*showBeam: true' : ''}`;
      const desen = new RegExp(
        `refinedCard\\(\\s*accent: Color\\.${t.aksan},\\s*label: "${t.etiket}",\\s*glowStrength: ${kacis(iosGuc(t.haleGucu))},\\s*particleCount: ${t.parcacik}${ek}\\s*\\)`,
      );
      expect(k).toMatch(desen);
    }
    expect(k).toMatch(/ForgeParticles\(color: accent, count: min\(particleCount, 8\)\)/);
    expect(PARCACIK_TAVANI).toBe(8);
    expect(parcacikSayisi('primalAncient')).toBe(8);
    expect(parcacikSayisi('paragon')).toBe(6);
  });
  it('karartma · kendiliğinden kapanış · köşe taşı · açılış haptikleri (ses yok)', () => {
    const k = popup();
    const kume = {
      normal: /case \.normal:\s*SFXManager\.shared\.play\(\.success, haptic: \.successPop\)\s*animateRefined\(overlay: 0\.45, autoDismiss: 2\.8, gemTargetOpacity: 0\)/,
      paragon: /case \.paragon:\s*SFXManager\.shared\.play\(\.success, haptic: \.successPop\)\s*animateRefined\(overlay: 0\.55, autoDismiss: 3\.4, gemTargetOpacity: 0\.85\)/,
      ancient: /case \.ancient:\s*SFXManager\.shared\.play\(\.rare, haptic: \.heavy\)\s*animateRefined\(overlay: 0\.68, autoDismiss: 4\.0, gemTargetOpacity: 0\.90\)[\s\S]*?asyncAfter\(deadline: \.now\(\) \+ 1\.2\) \{\s*SFXManager\.shared\.haptic\(\.successPop\)/,
      primalAncient: /case \.primalAncient:\s*SFXManager\.shared\.play\(\.rare, haptic: \.heavy\)\s*animateRefined\(overlay: 0\.78, autoDismiss: 5\.5, gemTargetOpacity: 0\.95\)[\s\S]*?\+ 0\.7\) \{\s*SFXManager\.shared\.haptic\(\.heavy\)[\s\S]*?\+ 1\.4\) \{\s*SFXManager\.shared\.haptic\(\.successPop\)/,
    };
    for (const d of Object.values(kume)) expect(k).toMatch(d);
    expect(k).toMatch(/case \.basic:\s*\/\/ Toast pop, short stay, slide out\s*SFXManager\.shared\.play\(\.combo, haptic: \.selectionChange\)/);
    expect(Object.fromEntries(Object.entries(KART_TURLERI).map(([a, t]) => [a, [t.karartma, t.kapanisSn, t.tasOpaklik]]))).toEqual({
      normal: [0.45, 2.8, 0], paragon: [0.55, 3.4, 0.85], ancient: [0.68, 4.0, 0.9], primalAncient: [0.78, 5.5, 0.95],
    });
    expect(acilisHaptigi('basic')).toEqual([{ sn: 0, his: 'secim' }]);
    expect(acilisHaptigi('normal')).toEqual([{ sn: 0, his: 'success' }]);
    expect(acilisHaptigi('paragon')).toEqual([{ sn: 0, his: 'success' }]);
    expect(acilisHaptigi('ancient')).toEqual([{ sn: 0, his: 'heavy' }, { sn: 1.2, his: 'success' }]);
    expect(acilisHaptigi('primalAncient')).toEqual([{ sn: 0, his: 'heavy' }, { sn: 0.7, his: 'heavy' }, { sn: 1.4, his: 'success' }]);
  });
  it('beklenti süresi ve dikiş basamakları; basamak vuruşları; celebrations kapalı → 0', () => {
    const k = popup();
    expect(k).toMatch(/guard EffectsSettings\.celebrationsOn else \{ return 0 \}\s*switch dropType \{\s*case \.basic:\s*return 0\s*case \.normal:\s*return 0\.25\s*case \.paragon:\s*return 0\.45\s*case \.ancient:\s*return 0\.65\s*case \.primalAncient: return 0\.85/);
    expect(k).toMatch(/case \.normal:\s*return \[\(0\.55, 0\.45\)\]\s*case \.paragon:\s*return \[\(0\.55, 0\.30\), \(0\.55 \+ anticipation \* 0\.55, 0\.65\)\]\s*case \.ancient, \.primalAncient:\s*return \[\s*\(0\.55, 0\.25\),\s*\(0\.55 \+ anticipation \* 0\.40, 0\.55\),\s*\(0\.55 \+ anticipation \* 0\.75, 0\.90\),\s*\]/);
    expect(k).toMatch(/case 0:\s*SFXManager\.shared\.play\(\.tap, haptic: \.light\)\s*case 1:\s*SFXManager\.shared\.play\(\.combo, haptic: \.selectionChange\)\s*default: SFXManager\.shared\.play\(\.combo, haptic: \.medium\)/);
    expect(k).toMatch(/seamOpacity = step\.opacity \* fxI/);
    expect(k).toMatch(/let fxI = min\(EffectsSettings\.intensity, 1\.0\)/);
    expect((['basic', 'normal', 'paragon', 'ancient', 'primalAncient'] as const).map(t => beklentiSuresi(t, true))).toEqual([0, 0.25, 0.45, 0.65, 0.85]);
    expect(beklentiSuresi('primalAncient', false)).toBe(0);
    expect(dikisBasamaklari('paragon', 0.45)).toEqual([{ sn: 0.55, opaklik: 0.3 }, { sn: 0.55 + 0.45 * 0.55, opaklik: 0.65 }]);
    expect(dikisBasamaklari('ancient', 0.65).map(b => b.opaklik)).toEqual([0.25, 0.55, 0.9]);
    expect(dikisBasamaklari('ancient', 0.65)[2].sn).toBeCloseTo(0.55 + 0.65 * 0.75);
    expect(dikisBasamaklari('basic', 0)).toEqual([]);
    expect([0, 1, 2, 3].map(dikisHaptigi)).toEqual(['light', 'secim', 'medium', 'medium']);
  });
  it('zamanlama: karartma · saç teli · çizgi · etiket · ışın · hale · ikon · karaltı · reveal · metin · taş · kapat · toast', () => {
    const k = popup();
    expect(k).toMatch(/withAnimation\(RDLMotion\.honest\(\.easeIn\(duration: 0\.28\), travel: false\)\) \{\s*overlayOpacity = overlay/);
    expect(k).toMatch(/RDLMotion\.honest\(RDLMotion\.arrive\)\?\.delay\(0\.05\)\) \{\s*topStripScaleX = 1/);
    expect(k).toMatch(/RDLMotion\.honest\(RDLMotion\.ceremony\)\?\.delay\(0\.10\)\) \{\s*strokeTrim = 1/);
    expect(k).toMatch(/\.easeOut\(duration: 0\.3\)\.delay\(0\.12\), travel: false\)\) \{\s*tierLabelOpacity = 1\.0/);
    expect(k).toMatch(/beamOpacity = 0\.35\s*withAnimation\(RDLMotion\.honest\(\.spring\(response: 0\.45, dampingFraction: 0\.75\)\.delay\(0\.12\)\)\) \{\s*beamScale = 1\.0/);
    expect(k).toMatch(/now\(\) \+ 0\.9\) \{\s*withAnimation\(RDLMotion\.honest\(RDLMotion\.arrive\)\) \{\s*beamOpacity = 0\.12/);
    expect(k).toMatch(/\.easeOut\(duration: 0\.6\)\.delay\(0\.15\), travel: false\)\) \{\s*glowOpacity = 1\.0/);
    expect(k).toMatch(/let revealAt = 0\.55 \+ anticipation/);
    expect(k).toMatch(/@State private var itemScale: CGFloat = 0\.92/);
    expect(k).toMatch(/\.spring\(response: 0\.55, dampingFraction: 0\.72\)\.delay\(0\.55\)\)\) \{\s*itemScale = 1\.0/);
    expect(k).toMatch(/\.easeOut\(duration: 0\.3\)\.delay\(0\.55\), travel: false\)\) \{\s*iconOpacity = 1\.0/);
    expect(k).toMatch(/\.colorMultiply\(silhouetteActive \? Color\(white: 0\.22\) : \.white\)\s*[^\n]*\n\s*\.shadow\(color: accent\.opacity\(silhouetteActive \? 0\.35 : 0\), radius: 6\)/);
    expect(k).toMatch(/\.easeOut\(duration: 0\.16\)\.delay\(step\.at\), travel: false/);
    expect(k).toMatch(/\.easeIn\(duration: 0\.1\)\.delay\(revealAt - 0\.12\), travel: false\)\) \{\s*glowOpacity = 0\.7/);
    expect(k).toMatch(/\.easeOut\(duration: 0\.26\), travel: false\)\) \{\s*seamSplit = 1\.0\s*seamOpacity = 0/);
    expect(k).toMatch(/\.spring\(response: 0\.38, dampingFraction: 0\.68\)\)\) \{\s*itemScale = 1\.04\s*showParticles = true/);
    expect(k).toMatch(/RDLMotion\.honest\(RDLMotion\.panel\)\?\.delay\(0\.16\)\) \{\s*itemScale = 1\.0/);
    expect(k).toMatch(/glowOpacity = 1\.0 \+ 0\.3 \* fxI[\s\S]{0,120}RDLMotion\.settle\.delay\(0\.12\), travel: false\)\) \{\s*glowOpacity = 1\.0/);
    expect(k).toMatch(/RDLMotion\.settle\.delay\(revealAt \+ 0\.20\), travel: false\)\) \{\s*textOpacity = 1\.0/);
    expect(k).toMatch(/RDLMotion\.settle\.delay\(revealAt \+ 0\.55\), travel: false\)\) \{\s*cornerGemOpacity = gemTargetOpacity/);
    expect(k).toMatch(/asyncAfter\(deadline: \.now\(\) \+ autoDismiss \+ anticipation\) \{\s*dismissNow\(\)/);
    expect(k).toMatch(/itemScale = 0\.96[\s\S]{0,260}asyncAfter\(deadline: \.now\(\) \+ 0\.28\) \{\s*onDismiss\(\)/);
    expect(k).toMatch(/\.spring\(response: 0\.4, dampingFraction: 0\.78\)\)\) \{\s*showContent = true\s*\}\s*DispatchQueue\.main\.asyncAfter\(deadline: \.now\(\) \+ 2\.2\)/);
    expect(k).toMatch(/withAnimation\(RDLMotion\.honest\(RDLMotion\.reveal\)\) \{ showContent = false \}\s*DispatchQueue\.main\.asyncAfter\(deadline: \.now\(\) \+ 0\.3\) \{ onDismiss\(\) \}/);
    expect(ZAMAN).toMatchObject({
      karartmaSn: 0.28, sacTeliGecikmeSn: 0.05, cizgiGecikmeSn: 0.1, etiket: { gecikmeSn: 0.12, sureSn: 0.3 },
      isin: { opaklik: 0.35, yay: { response: 0.45, dampingFraction: 0.75 }, gecikmeSn: 0.12, inisSn: 0.9, inisOpaklik: 0.12 },
      hale: { gecikmeSn: 0.15, sureSn: 0.6 },
      ikon: { anSn: 0.55, baslangicOlcek: 0.92, yay: { response: 0.55, dampingFraction: 0.72 }, opaklikSn: 0.3 },
      karalti: { carpan: 0.22, isik: 0.35, isikYaricap: 6 }, dikisSn: 0.16, primalNefes: { onceSn: 0.12, sureSn: 0.1, hedef: 0.7 },
      reveal: { dikisSn: 0.26, yay: { response: 0.38, dampingFraction: 0.68 }, tepe: 1.04, oturmaGecikmeSn: 0.16, haleSn: 0.1, haleCarpan: 0.3, haleDonusGecikmeSn: 0.12 },
      metinGecikmeSn: 0.2, tasGecikmeSn: 0.55, kapat: { olcek: 0.96, sonraSn: 0.28 },
      toast: { yay: { response: 0.4, dampingFraction: 0.78 }, sureSn: 2.2, cikisSn: 0.3 }, revealSn: 0.55,
    });
  });
  it('host: kart kapanışında bayrak anında, 0,18 sn sonra selectionChange + yay 0,45/0,72; kademe level\'den', () => {
    const h = iosOku('Components/LFAGame/LFAOmegatsuResultHost.swift');
    expect(h).toMatch(/if let drop = result\.drop \{\s*let tier = TierDisplayInfo\.from\(internalLevel: drop\.level\)\.tier/);
    expect(h).toMatch(/CelebrationExclusion\.dropPopupActive = true\s*DispatchQueue\.main\.asyncAfter\(deadline: \.now\(\) \+ 0\.18\) \{\s*SFXManager\.shared\.play\(\.combo, haptic: \.selectionChange\)\s*withAnimation\(\.spring\(response: 0\.45, dampingFraction: 0\.72\)\) \{\s*self\.showItemDrop = true/);
    expect(h).toMatch(/ownedCodes: Set\(userVM\.userItems\.filter \{ \$0\.quantity > 0 \}\.map\(\\\.itemCode\)\)/);
    expect(h).toMatch(/onDismiss: \{\s*SFXManager\.shared\.play\(\.dismiss, haptic: \.light\)[\s\S]{0,400}CelebrationExclusion\.dropPopupActive = false/);
    expect(h).toMatch(/onOpenInventory: \{\s*NotificationCenter\.default\.post\(name: \.dropOpenInventory, object: nil\)/);
    expect(ZAMAN.host).toEqual({ gecikmeSn: 0.18, yay: { response: 0.45, dampingFraction: 0.72 } });
  });
  it('envanter köprüsü: SKYol.inventory; çekmece açıksa önce kapat, 0,32 sn sonra', () => {
    const m = iosOku('View/MainTabView.swift');
    expect(m).toMatch(/openInventory: \{ router\.pushInventory\(\) \}/);
    expect(m).toMatch(/if showSidebar \{\s*withAnimation\(RDLMotion\.honest\(\.easeInOut\(duration: 0\.3\)\)\) \{ showSidebar = false \}\s*DispatchQueue\.main\.asyncAfter\(deadline: \.now\(\) \+ 0\.32\) \{\s*openInventory\(\)/);
    expect(iosOku('SK/Kabuk/SKYol.swift')).toMatch(/case \.inventory:\s*router\.pushInventory\(\)/);
  });
  it('set ilerlemesi: IdentitySet kodları + aksan; ownedCodes içindekiler sayılır', () => {
    const s = iosOku('Components/Identity/SetCompletionHost.swift');
    for (const [hat, kodlar] of Object.entries(HAT_KODLARI)) {
      expect(s).toMatch(new RegExp(`case \\.${hat}:\\s*return \\[\\s*${kodlar.map(c => `"${c}",?`).join('\\s*')}\\s*\\]`));
    }
    expect(s).toMatch(/case \.bushido: return \.setBushido\s*case \.tempest: return \.setTempest\s*case \.tetsu: return \.setTetsu/);
    expect(popup()).toMatch(/let sahip = set\.codes\.filter \{ ownedCodes\.contains\(\$0\) \}\.count\s*return \(sahip, set\.codes\.count, set\.accent\)/);
    expect(setIlerlemesi('TETSU_CHAIN', new Set(['TETSU_ANVIL', 'TETSU_CHAIN', 'BUSHIDO_ENSO_BRUSH']))).toEqual({ hat: 'tetsu', sahipOlunan: 2, toplam: 5, aksan: HAT_RENGI.tetsu });
    expect(setIlerlemesi('KEYBOARD', new Set(['KEYBOARD']))).toBeNull();
    // RN: sahiplik hiç okunmadıysa şerit yok (bilinmeyen «0/5» diye yazılmaz).
    expect(setIlerlemesi('TETSU_CHAIN', null)).toBeNull();
    expect(setIlerlemesi(null, new Set())).toBeNull();
  });
  it('parçacık: boy 3–8 · opaklık 0,4–1 · uzaklık 60–180 · açı 0–2π · easeOut 1,5', () => {
    const f = iosOku('Components/Animations/ForgeAnimationOverlay.swift');
    expect(f).toMatch(/color: color\.opacity\(Double\.random\(in: 0\.4\.\.\.1\.0\)\),\s*size: CGFloat\.random\(in: 3\.\.\.8\)/);
    expect(f).toMatch(/withAnimation\(RDLMotion\.honest\(\.easeOut\(duration: 1\.5\)\)\)/);
    expect(f).toMatch(/let angle = Double\.random\(in: 0\.\.\.\(2 \* \.pi\)\)\s*let distance = CGFloat\.random\(in: 60\.\.\.180\)/);
    expect(PARCACIK).toEqual({ boy: [3, 8], opaklik: [0.4, 1], uzaklik: [60, 180], sureSn: 1.5 });
    const uc = parcaciklarUret(2, (() => { const d = [0, 0, 0, 0, 1, 1, 0.25, 1]; let i = 0; return () => d[i++]; })());
    expect(uc[0]).toEqual({ boy: 3, opaklik: 0.4, x: 60, y: 0 });
    expect(uc[1].boy).toBe(8);
    expect(uc[1].x).toBeCloseTo(0);
    expect(uc[1].y).toBeCloseTo(180);
  });
  it('ölçüler: ışın · hale · kart · saç teli · etiket · ikon · dikiş · ad · set · köprü · köşe taşı · toast', () => {
    const k = popup();
    expect(k).toMatch(/\.frame\(width: normalize\(2\), height: normalize\(140\)\)/);
    expect(k).toMatch(/endRadius: normalize\(100\)\s*\)\s*\)\s*\.frame\(width: normalize\(200\), height: normalize\(200\)\)/);
    expect(k).toMatch(/VStack\(spacing: normalizeHeight\(16\)\)/);
    expect(k).toMatch(/\.frame\(height: 1\.5\)\s*\.frame\(maxWidth: normalizeWidth\(120\)\)/);
    expect(k).toMatch(/\.frame\(width: normalize\(5\), height: normalize\(5\)\)\s*Text\(label\)\s*\.font\(\.inter\(normalize\(10\), weight: \.black\)\)\s*\.foregroundStyle\(accent\)\s*\.tracking\(2\)/);
    expect(k).toMatch(/TierFrameView\(tier: tier, size: isPrimal \? \.hero : \.large\)/);
    expect(k).toMatch(/\.padding\(normalize\(6\)\)\s*\} else \{\s*Image\(systemName: isPrimal \? "flame\.fill" : "sparkle"\)\s*\.font\(\.system\(size: normalize\(isPrimal \? 36 : 26\)/);
    expect(k).toMatch(/\.frame\(width: 1\.5\)\s*\.scaleEffect\(x: 1 \+ seamSplit \* 24, y: 1\)/);
    expect(k).toMatch(/Text\(itemName\)\s*\.font\(\.inter\(normalize\(14\), weight: \.bold\)\)\s*\.foregroundStyle\(Color\.rdlMetin\)\s*\.multilineTextAlignment\(\.center\)\s*\.lineLimit\(2\)\s*\.opacity\(textOpacity\)\s*\.padding\(\.horizontal, normalizeWidth\(24\)\)/);
    expect(k).toMatch(/HStack\(spacing: normalizeWidth\(4\)\) \{\s*ForEach\(0\.\.<sahip\.toplam[\s\S]{0,400}Color\.rdlMetin\.opacity\(0\.16\)\)\s*\.frame\(width: normalize\(4\), height: normalize\(4\)\)[\s\S]{0,300}\.foregroundStyle\(sahip\.accent\.opacity\(0\.55\)\)\s*\.rdlYazi\(\.satir\)/);
    expect(k).toMatch(/Text\(AppLocale\.t\("drop\.owned\.bridge"\)\)\s*Image\(systemName: "chevron\.right"\)\s*\.font\(\.system\(size: normalize\(7\), weight: \.bold\)\)/);
    expect(k).toMatch(/dismissNow\(\)\s*openInventory\(\)/);
    expect(k).toMatch(/\.rdlYazi\(\.eylem\)\s*\.foregroundStyle\(Color\.rdlSolukIkincil\)/);
    expect(k).toMatch(/\.padding\(\.vertical, normalizeHeight\(24\)\)\s*\.padding\(\.horizontal, normalizeWidth\(32\)\)/);
    expect(k).toMatch(/RoundedRectangle\(cornerRadius: normalize\(16\)\)\s*\.fill\(Color\.rdlDerinlik\)/);
    expect(k).toMatch(/accent\.opacity\(0\.55\),\s*accent\.opacity\(0\.10\)\s*\],\s*startPoint: \.top,\s*endPoint: \.bottom\s*\),\s*lineWidth: 0\.7/);
    expect(k).toMatch(/\.shadow\(color: accent\.opacity\(0\.20\), radius: 12, y: 4\)\s*\)\s*\.frame\(maxWidth: normalizeWidth\(260\)\)/);
    expect(k).toMatch(/let gem: CGFloat = normalize\(5\)\s*let inset: CGFloat = normalize\(7\)/);
    expect(k).toMatch(/Color\.rdlOrtu\.opacity\(overlayOpacity\)/);
    expect(k).toMatch(/HStack\(spacing: normalizeWidth\(8\)\)[\s\S]{0,160}size: normalize\(18\)\)[\s\S]{0,80}Image\(systemName: "gift"\)\s*\.font\(\.system\(size: normalize\(13\)[\s\S]{0,80}Color\.brandAmber[\s\S]{0,60}Text\(itemName\)\s*\.font\(\.inter\(normalize\(12\), weight: \.semibold\)\)[\s\S]{0,100}AppLocale\.t\("celebrate\.drop\.earned"\)\)\s*\.font\(\.system\(size: normalize\(11\), weight: \.medium, design: \.monospaced\)\)\s*\.foregroundStyle\(Color\.rdlSoluk\)/);
    expect(k).toMatch(/\.padding\(\.horizontal, normalizeWidth\(12\)\)\s*\.padding\(\.vertical, normalizeHeight\(8\)\)/);
    expect(k).toMatch(/Capsule\(\)\.fill\(Color\.rdlDerinlik\.opacity\(0\.55\)\)[\s\S]{0,120}Color\.brandAmber\.opacity\(0\.2\), lineWidth: 0\.5/);
    expect(k).toMatch(/\.padding\(\.top, normalizeHeight\(64\)\)/);
    expect(OLCU).toMatchObject({
      isin: { genislik: 2, boy: 140 }, hale: { cap: 200 },
      kart: { aralik: 16, dikeyPay: 24, yatayPay: 32, kose: 16, cizgi: 0.7, cizgiUst: 0.55, cizgiAlt: 0.1, enCok: 260, golge: 0.2 },
      sacTeli: { boy: 1.5, enCok: 120 }, etiket: { nokta: 5, punto: 10, aralik: 6, harfAraligi: 2 },
      ikon: { pay: 6, glif: 26, primalGlif: 36 }, dikis: { genislik: 1.5, acilim: 24 }, ad: { punto: 14, yanPay: 24 },
      set: { nokta: 4, aralik: 4, bosOpaklik: 0.16, sayiOpaklik: 0.55 }, kopru: { chevron: 7, aralik: 4 }, tas: { boy: 5, ic: 7 },
      toast: { ust: 64, ikon: 18, glif: 13, ad: 12, etiket: 11, yatayPay: 12, dikeyPay: 8, aralik: 8, zemin: 0.55, cizgi: 0.2 },
    });
  });
});
