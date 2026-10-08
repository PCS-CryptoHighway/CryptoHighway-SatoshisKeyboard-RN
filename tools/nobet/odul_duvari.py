#!/usr/bin/env python3
"""Ödül duvarı + HighwayPass misafir kartı ↔ iOS (RN-hp-misafir, Blok 94).

KARAR 53 (d/e): sunucu ödülün bu hesapta toplanamayacağını ÖNCEDEN söyler; o
yerde tek metin (`sk.terminal.hata.hesapBagla`) ve hesap bağlama yolu çizilir.
iOS'ta bu rol DOKUNULUR: `SKOdulDuvari` (görev · seri · günlük · dönüş) ve
`HighwayPassView.guestRewardNotice` → `hapticFeedback()` (.light) →
`.presentAccountLink` (KARAR 36 sheet'i). RN'de aynı roldeki her yer ölçülür.

iOS (kaynak `git -C <SK_DUVAR_IOS_KOK|../IOS> show <SK_DUVAR_IOS_REF|eee94bd6>:…`;
okunamazsa ⚪ ölçülemedi):
  I1  `SKOdulDuvari`: dokunuşta `hapticFeedback()` sonra `.presentAccountLink` ·
      ikon `person.crop.circle.badge.exclamationmark` · tek metin · `chevron.right` ·
      `ScaleButtonStyle()`
  I2  `ScaleButtonStyle` basış ölçeği (sayı buradan okunur, RN'ye literal yazılır)
  I3  `hapticFeedback()` varsayılanı `.light`
  I4  `guestRewardNotice`: `rewardEligible == false` iken `Button` → `hapticFeedback()`
      → `.presentAccountLink` "season"; başlık · tek metin · `season.guest.notice.cta`
      · `chevron.right` · `.buttonStyle(.plain)`
RN:
  R1  HighwayPass `MisafirUyarisi`: `Pressable` + `accessibilityRole="button"` +
      `his('light')` → `baglaAc()` (sayfanın KARAR 36 sheet'i); ikon · başlık ·
      `tT('sk.terminal.hata.hesapBagla')` · `season.guest.notice.cta` · `chevron.right`;
      eski gövde `season.guest.notice.body` kartta 0; basışta saydamlık (iOS `.plain`);
      çağrı yeri `baglaAc={baglaAc}` geçirir; "bağlama akışı RN'de yok" notu 0
  R2  görev şeridi duvarı (iOS `kaynak: "quests"`) · R3 seri duvarı (`"streak"`):
      `Pressable` + rol + light his → bağlama açılışı · ikon · tek metin ·
      `chevron.right` · basış ölçeği = I2
Blok 97 (RN-gunluk-duvar) — Daily Challenge + Daily Return:
  I5  `DailyChallengeService.DailyChallengeStatus`: `rewardEligible: Bool?` ·
      `toplanabilir = hasMet && !claimed && rewardEligible != false` ·
      `baglamaGerekli = hasMet && !claimed && rewardEligible == false`
  I6  `DailyChallengeView`: iki `SKOdulDuvari(kaynak: "daily_challenge")` —
      (a) `claimed` sonra `baglamaGerekli` dalı (CLAIM yerine) · (b) hedefe
      ulaşılmadan `rewardEligible == false` (şart emekten önce, KARAR 53 d)
  I7  `DailyReturnSceneHost`: `SKOdulDuvari(kaynak: "daily_return")` (`baglamaGerekli`)
  R4  `ilerleme/tipler.ts` `GunlukDurum.rewardEligible?: boolean`, çözümleyici okur
      (tipi yanlışsa yanıt düşer — iOS `Decodable`) · `gunlukToplanabilir` /
      `gunlukBaglamaGerekli` I5 formülüyle
  R5  `GunlukGorevEkrani`: ortak `SkOdulDuvari kaynak="daily_challenge"` iki yerde,
      I6 sırasıyla (alındı → bağlama → CLAIM → hedef + erken duvar); dokunuş
      bağlama sheet'ini açar, bağlanınca durum yeniden okunur. Ortak bileşen
      `src/sk/hesap/SkOdulDuvari.tsx` R2/R3 ölçüsünde (rol · light → bağlama · ikon ·
      tek metin · › · basış I2 · çerçeve amber %60)
  R6  Daily Return (Blok 100 bağladı): iOS I7 duvarı var → RN `/daily-return/home`
      OKUR (servis) ve sahne CTA'sı I7 sırasıyla: toplanabilir → CLAIM ·
      `donusBaglamaGerekli` → `<SkOdulDuvari kaynak="daily_return">` · değilse alındı;
      bağlama sheet'i sahnede, bağlanınca ev yeniden okunur
"""
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir  # noqa: E402

AD = "odul_duvari"
IOS_KOK = os.environ.get("SK_DUVAR_IOS_KOK") or os.path.join(os.path.dirname(KOK), "IOS")
IOS_REF = os.environ.get("SK_DUVAR_IOS_REF") or "eee94bd6"

PASS = "src/sk/ekranlar/sezon/HighwayPassEkrani.tsx"
SERIT = "src/screens/ActivityScreen/components/QuestStrip/index.tsx"
SERI = "src/sk/ekranlar/ilerleme/SkStreakEkrani.tsx"
IKON = "person.crop.circle.badge.exclamationmark"

kirmizi = []


def kural(ok, ad, yer):
    if not ok:
        kirmizi.append(f"{yer}: {ad}")


def ios(yol):
    r = subprocess.run(["git", "-C", IOS_KOK, "show", f"{IOS_REF}:CryptoHighway/{yol}"], capture_output=True, text=True)
    if r.returncode != 0:
        bitir(OLCULEMEDI, f"{AD}: iOS {IOS_REF}:{yol} okunamadı — ölçülemedi")
    return r.stdout


def rn(yol):
    with open(os.path.join(KOK, yol), encoding="utf-8") as f:
        return f.read()


def blok(metin, cipa, son="\n};\n"):
    i = metin.find(cipa)
    if i < 0:
        return ""
    j = metin.find(son, i)
    return metin[i:j if j > 0 else len(metin)]


# ── iOS ──────────────────────────────────────────────────────────────────
duvar = ios("SK/Bilesen/SKOdulDuvari.swift")
kural(re.search(r"hapticFeedback\(\)\s*NotificationCenter\.default\.post\(name: \.presentAccountLink", duvar), "I1-his-sonra-baglama", "SKOdulDuvari")
for parca, ad in ((IKON, "I1-ikon"), ('"sk.terminal.hata.hesapBagla"', "I1-tek-metin"), ('"chevron.right"', "I1-ok"), (".buttonStyle(ScaleButtonStyle())", "I1-olcek-stili")):
    kural(parca in duvar, ad, "SKOdulDuvari")

olcek_m = re.search(r"isPressed \? ([0-9.]+) : 1", ios("Utils/ScaleButtonStyle.swift"))
kural(olcek_m, "I2-olcek-sayisi", "ScaleButtonStyle")
OLCEK = olcek_m.group(1) if olcek_m else "?"
kural(re.search(r"func hapticFeedback\(style: UIImpactFeedbackGenerator\.FeedbackStyle\? = nil\) \{[\s\S]{0,200}?style \?\? \.light", ios("Utils/ScaleButtonStyle.swift")), "I3-varsayilan-light", "hapticFeedback")

hp = blok(ios("View/Main/HighwayPassView.swift"), "private var guestRewardNotice", "\n    @ViewBuilder")
kural(re.search(r"rewardEligible == false \{\s*Button \{\s*hapticFeedback\(\)", hp), "I4-dokunulur-light", "guestRewardNotice")
kural('presentAccountLink, object: "season"' in hp, "I4-baglama-season", "guestRewardNotice")
for parca, ad in ((IKON, "I4-ikon"), ('"season.guest.notice.title"', "I4-baslik"), ('"sk.terminal.hata.hesapBagla"', "I4-tek-metin"),
                  ('"season.guest.notice.cta"', "I4-cta"), ('"chevron.right"', "I4-ok"), (".buttonStyle(.plain)", "I4-plain")):
    kural(parca in hp, ad, "guestRewardNotice")

# ── RN ───────────────────────────────────────────────────────────────────
pass_ = rn(PASS)
kart = blok(pass_, "const MisafirUyarisi")
kural("<Pressable" in kart and 'testID="pass-misafir"' in kart and 'accessibilityRole="button"' in kart, "R1-dokunulur", PASS)
kural(re.search(r"his\('light'\);(\s*//[^\n]*)*\s*baglaAc\(\);", kart), "R1-light-sonra-baglama", PASS)
for parca, ad in ((IKON, "R1-ikon"), ("'season.guest.notice.title'", "R1-baslik"), ("tT('sk.terminal.hata.hesapBagla')", "R1-tek-metin"),
                  ("'season.guest.notice.cta'", "R1-cta"), ('"chevron.right"', "R1-ok"), ("opacity: pressed ?", "R1-plain-basis")):
    kural(parca in kart, ad, PASS)
kural("season.guest.notice.body" not in kart, "R1-eski-govde-yok", PASS)
kural("<MisafirUyarisi r={r} baglaAc={baglaAc} />" in pass_, "R1-cagri-sheet", PASS)
kural("Hesap bağlama akışı RN'de yok" not in pass_, "R1-bayat-not-yok", PASS)

for yol, cipa, eylem, ad in ((SERIT, "const OdulDuvari", r"fx\.his\('light'\);\s*ac\(\);", "R2"),
                             (SERI, 'testID="sk-odul-duvari-streak"', r"his\(\);(\s*//[^\n]*)*\s*hesapBaglaAc\(\);", "R3")):
    b = blok(rn(yol), cipa, "</Pressable>")
    kural(b != "", f"{ad}-duvar-var", yol)
    kural('accessibilityRole="button"' in b, f"{ad}-rol", yol)
    kural(re.search(eylem, b), f"{ad}-light-sonra-baglama", yol)
    kural(IKON in b, f"{ad}-ikon", yol)
    kural('"chevron.right"' in b, f"{ad}-ok", yol)
    kural(f"pressed ? {OLCEK} : 1" in b, f"{ad}-olcek-{OLCEK}", yol)
kural("tT('sk.terminal.hata.hesapBagla')" in blok(rn(SERIT), "const OdulDuvari", "</Pressable>"), "R2-tek-metin", SERIT)
kural("hataMetni('hesapGerekli')" in blok(rn(SERI), 'testID="sk-odul-duvari-streak"', "</Pressable>"), "R3-tek-metin", SERI)

# ── Blok 97: Daily Challenge + Daily Return ─────────────────────────────
dcs = ios("Service/BackendService/DailyChallengeService.swift")
kural("let rewardEligible: Bool?" in dcs, "I5-alan", "DailyChallengeService")
kural("var toplanabilir: Bool { hasMet && !claimed && rewardEligible != false }" in dcs, "I5-toplanabilir", "DailyChallengeService")
kural("var baglamaGerekli: Bool { hasMet && !claimed && rewardEligible == false }" in dcs, "I5-baglamaGerekli", "DailyChallengeService")
dcv = ios("View/Main/DailyChallenge/DailyChallengeView.swift")
kural(dcv.count('SKOdulDuvari(kaynak: "daily_challenge")') == 2, "I6-iki-duvar", "DailyChallengeView")
kural(re.search(r'if s\.claimed \{[\s\S]{0,120}?\} else if s\.baglamaGerekli \{[\s\S]{0,200}?SKOdulDuvari\(kaynak: "daily_challenge"\)\s*\} else if s\.hasMet \{\s*claimButton', dcv),
      "I6a-sira", "DailyChallengeView")
kural(re.search(r'daily\.ch\.reachTarget[\s\S]{0,400}?if s\.rewardEligible == false \{\s*SKOdulDuvari\(kaynak: "daily_challenge"\)', dcv),
      "I6b-erken-duvar", "DailyChallengeView")
kural(re.search(r'\} else if today\.baglamaGerekli \{[\s\S]{0,200}?SKOdulDuvari\(kaynak: "daily_return"\)', ios("Components/DailyReturn/DailyReturnSceneHost.swift")),
      "I7-donus-duvari", "DailyReturnSceneHost")

TIP = "src/sk/ekranlar/ilerleme/tipler.ts"
GG = "src/sk/ekranlar/ilerleme/GunlukGorevEkrani.tsx"
ORTAK = "src/sk/hesap/SkOdulDuvari.tsx"
tip = rn(TIP)
kural(re.search(r"export type GunlukDurum = \{[^}]*rewardEligible\?: boolean;", tip), "R4-alan", TIP)
kural("istege(v.rewardEligible, mantik)" in tip, "R4-cozumleyici", TIP)
kural("export const gunlukToplanabilir = (d: GunlukDurum): boolean => d.hasMet && !d.claimed && d.rewardEligible !== false;" in tip, "R4-toplanabilir", TIP)
kural("export const gunlukBaglamaGerekli = (d: GunlukDurum): boolean => d.hasMet && !d.claimed && d.rewardEligible === false;" in tip, "R4-baglamaGerekli", TIP)

ortak = rn(ORTAK) if os.path.exists(os.path.join(KOK, ORTAK)) else ""
kural(ortak != "", "R5-ortak-bilesen-var", ORTAK)
b = blok(ortak, "<Pressable", "</Pressable>")
kural("testID={`sk-odul-duvari-${kaynak}`}" in b and 'accessibilityRole="button"' in b, "R5-rol", ORTAK)
kural(re.search(r"his\('light'\);(\s*//[^\n]*)*\s*ac\(\);", b), "R5-light-sonra-baglama", ORTAK)
for parca, ad in ((IKON, "R5-ikon"), ("tT('sk.terminal.hata.hesapBagla')", "R5-tek-metin"), ('"chevron.right"', "R5-ok"),
                  (f"pressed ? {OLCEK} : 1", f"R5-olcek-{OLCEK}"), ("saydam(amber, 0.6)", "R5-cerceve-60")):
    kural(parca in b, ad, ORTAK)
gg = rn(GG)
DUVAR_GG = '<SkOdulDuvari kaynak="daily_challenge" ac={hesapBaglaAc} />'
kural(gg.count(DUVAR_GG) == 2, "R5-iki-duvar", GG)
kural(re.search(r"durum\.claimed \?[\s\S]{0,600}?\) : gunlukBaglamaGerekli\(durum\) \? \(\s*" + re.escape(DUVAR_GG) + r"\s*\) : durum\.hasMet \? \(\s*<TahsilDugmesi", gg),
      "R5a-sira", GG)
kural(re.search(r"daily\.ch\.reachTarget[\s\S]{0,200}?\{durum\.rewardEligible === false \? " + re.escape(DUVAR_GG), gg), "R5b-erken-duvar", GG)
kural(re.search(r"<SkHesapBaglaSheet[\s\S]{0,300}?baglandi=\{[\s\S]{0,160}?durumOku\(\)", gg), "R5-sheet-sonra-durum", GG)

okuyan = subprocess.run(["grep", "-rl", "--include=*.ts", "--include=*.tsx", "'/daily-return/home'", os.path.join(KOK, "src")],
                        capture_output=True, text=True).stdout.split()
okuyan = [y for y in okuyan if "__contract__" not in y and "__tests__" not in y]
kural(okuyan, "R6-okuyan", "src (/daily-return/home)")
SAHNE = "src/sk/ekranlar/gunlukDonus/GunlukDonusSahnesi.tsx"
sahne = rn(SAHNE) if os.path.isfile(os.path.join(KOK, SAHNE)) else ""
DUVAR_GD = '<SkOdulDuvari kaynak="daily_return" ac={hesapBaglaAc} />'
kural(sahne.count(DUVAR_GD) == 1, "R6-tek-duvar", SAHNE)
kural(re.search(r"donusToplanabilir\(bugun\) \? \([\s\S]{0,1500}?\) : donusBaglamaGerekli\(bugun\) \? \(\s*" + re.escape(DUVAR_GD) + r"\s*\) : \(\s*<AlindiSatiri", sahne),
      "R6-sira", SAHNE)
kural(re.search(r"<SkHesapBaglaSheet[\s\S]{0,300}?baglandi=\{[\s\S]{0,160}?fetch\(\)", sahne), "R6-sheet-sonra-ev", SAHNE)

if kirmizi:
    print("\n".join(f"   {k}" for k in kirmizi))
    bitir(KIRMIZI, f"{AD}: {len(kirmizi)} kural kırmızı (iOS {IOS_REF})")
bitir(YESIL, f"{AD}: ödül duvarı rolü iOS {IOS_REF} birebir (HighwayPass misafir kartı · görev · seri · günlük meydan okuma ×2 · Daily Return sahne CTA'sı; light his → bağlama · ikon · tek metin · › · basış {OLCEK})")
