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

if kirmizi:
    print("\n".join(f"   {k}" for k in kirmizi))
    bitir(KIRMIZI, f"{AD}: {len(kirmizi)} kural kırmızı (iOS {IOS_REF})")
bitir(YESIL, f"{AD}: ödül duvarı rolü iOS {IOS_REF} birebir (HighwayPass misafir kartı · görev · seri; light his → bağlama · ikon · tek metin · › · basış {OLCEK})")
