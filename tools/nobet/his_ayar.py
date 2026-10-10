#!/usr/bin/env python3
"""Ayarlar › Feedback + haptik rolü (Blok 79).

iOS `Settings.swift` "Feedback" bölümü (Sound Effects · Haptic Feedback) ve
`SFXManager` haptik rolleri aynası. Ölçülen (her biri dosya + kural adı):

  H1  YER: Classic `SettingsScreen` Feedback bölümünü General'dan SONRA,
      Premium'dan ÖNCE çizer (iOS sırası General → Feedback → …)
  H2  DÜĞMELER: `FeedbackSection` iki `Switch` (`settings-feedback-sfx` ·
      `settings-feedback-haptic`), değer `useGeriBildirimAyari` `ses`/`his`,
      yazım `ayarla('ses'|'his', …)`; açılış teyidi iOS birebir — ses
      `fx.sistem('success', 'light')` (iOS `playEnhanced(.success, haptic: .light)`),
      haptik `fx.his('success')` (iOS `haptic(.successPop)`); ikonlar iOS SF
      adlarıyla (`speaker.wave.2.fill`/`speaker.slash.fill` ·
      `iphone.radiowaves.left.and.right`/`iphone.slash`); ayar yüklenmemişse
      bölüm `yukle()` çağırır
  H3  i18n: `settingsScreen.feedback.{title,soundEffects,haptics}` EN+TR iOS
      `settings.section.feedback` · `settings.soundEffects` · `settings.haptics`
      değeriyle BİREBİR
  H4  TEK HAPTİK KAPISI (bütün `src`): `react-native-haptic-feedback`i ve
      `Vibration`ı yalnız `src/sk/fx/fx.ts` kullanır (Classic dahil)
  H5  VARSAYILAN: kabuk `his()` argümansız = `light` (iOS `hapticFeedback()`
      varsayılanı `.light`)
  H6  ALT NAVİGATÖR iOS `SKKokKabuk` birebir: dünya geçişi yön-ölçekli
      (`y > e ? .medium : .light`) · kendi tuşu yenileme `hapticFeedback()` ·
      Pro coin döngüsü `fx.eylem('tab', 'secim')` (iOS `CryptoView`
      `playEnhanced(ActionSound.tab)` + `HapticManager.fire(.selectionChanged)`)

iOS kaynağı `git -C <SK_HIS_IOS_KOK|../IOS> show <SK_HIS_IOS_REF|4f7550db>:…`den
okunur; okunamazsa ⚪ ölçülemedi.
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, cogul_metinleri, cogul_yolu  # noqa: E402

AD = "his_ayar"
IOS_KOK = os.environ.get("SK_HIS_IOS_KOK") or os.path.join(os.path.dirname(KOK), "IOS")
IOS_REF = os.environ.get("SK_HIS_IOS_REF") or "4f7550db"

EKRAN = "src/screens/Profiles/SettingsScreen/index.tsx"
BOLUM = "src/screens/Profiles/SettingsScreen/components/FeedbackSection.tsx"
FX = "src/sk/fx/fx.ts"
HIS = "src/sk/kabuk/his.ts"
ALT = "src/sk/kabuk/SkAltNavigator.tsx"
DIL = {"en": "src/localization/locales/en.json", "tr": "src/localization/locales/tr.json"}
IOS_DIL = {
    "en": "CryptoHighway/Localization/en.lproj/Localizable.strings",
    "tr": "CryptoHighway/Localization/tr.lproj/Localizable.strings",
}
ESLEME = {
    "settingsScreen.feedback.title": "settings.section.feedback",
    "settingsScreen.feedback.soundEffects": "settings.soundEffects",
    "settingsScreen.feedback.haptics": "settings.haptics",
}

YORUM = re.compile(r"^\s*(//|\*|/\*)")


def oku(yol):
    p = os.path.join(KOK, yol)
    if not os.path.isfile(p):
        return None
    with open(p, encoding="utf-8") as f:
        return f.read()


def kod(metin):
    """Yorum satırları atılmış metin (yorumdaki örnek isabet sayılmaz)."""
    return "\n".join(s for s in (metin or "").splitlines() if not YORUM.match(s))


def ios(yol):
    try:
        return subprocess.run(
            ["git", "-C", IOS_KOK, "show", f"{IOS_REF}:{yol}"],
            capture_output=True, text=True, check=True,
        ).stdout
    except Exception:
        return None


def ios_dizgi(metin, anahtar):
    m = re.search(r'^"' + re.escape(anahtar) + r'"\s*=\s*"((?:[^"\\]|\\.)*)";', metin or "", re.M)
    return m.group(1).replace('\\"', '"') if m else None


def json_degeri(d, anahtar):
    cur = d
    for p in anahtar.split("."):
        if not isinstance(cur, dict) or p not in cur:
            return None
        cur = cur[p]
    return cur if isinstance(cur, str) else None


def main():
    hatalar = []

    def kural(kosul, ad, yer):
        if not kosul:
            hatalar.append(f"{ad} · {yer}")

    # ── iOS kaynağı ───────────────────────────────────────────────────────
    ayar_ios = ios("CryptoHighway/View/Main/Settings/Settings.swift")
    olcek_ios = ios("CryptoHighway/Utils/ScaleButtonStyle.swift")
    kok_ios = ios("CryptoHighway/SK/Kabuk/SKKokKabuk.swift")
    pro_ios = ios("CryptoHighway/View/Main/Terminal/CryptoView.swift")
    dil_ios = {k: ios(v) for k, v in IOS_DIL.items()}
    # iOS 156: çoğul şablonlar `.stringsdict`te — `other` açılımı (`ortak.cogul_metinleri`); taşınan anahtar "yok" sayılmaz.
    dil_cogul = {k: cogul_metinleri(ios(cogul_yolu(v)) or "") for k, v in IOS_DIL.items()}
    if not all((ayar_ios, olcek_ios, kok_ios, pro_ios)) or not all(dil_ios.values()):
        bitir(OLCULEMEDI, f"{AD}: iOS {IOS_REF} okunamadı ({IOS_KOK}) — ölçülemedi")
    kural(re.search(r'SettingsSectionTitle\(title: AppLocale\.t\("settings\.section\.general"\)[\s\S]*?'
                    r'SettingsSectionTitle\(title: AppLocale\.t\("settings\.section\.feedback"\)', ayar_ios) is not None,
          "iOS-sira-general-feedback", "Settings.swift")
    kural("playEnhanced(.success, haptic: .light)" in ayar_ios, "iOS-ses-teyidi", "Settings.swift")
    kural("haptic(.successPop)" in ayar_ios, "iOS-his-teyidi", "Settings.swift")
    kural("style ?? .light" in olcek_ios, "iOS-hapticFeedback-light", "ScaleButtonStyle.swift")
    kural("hapticFeedback(style: y > e ? .medium : .light)" in kok_ios, "iOS-gecis-yon", "SKKokKabuk.swift")
    kural(re.search(r"case \.tepeYenile:[\s\S]{0,400}?hapticFeedback\(\)", kok_ios) is not None, "iOS-yenile-light", "SKKokKabuk.swift")
    kural(re.search(r"proCoinCycleCounter\)[\s\S]{0,300}?playEnhanced\(ActionSound\.tab\)[\s\S]{0,80}?\.selectionChanged", pro_ios) is not None,
          "iOS-coin-tab-secim", "CryptoView.swift")

    # ── H1 yer ────────────────────────────────────────────────────────────
    ekran = kod(oku(EKRAN))
    g = ekran.find("t('general.title')")
    f = ekran.find("<FeedbackSection")
    p = ekran.find("t('premium.title')")
    kural(g >= 0 and f > g and p > f, "H1-general-feedback-premium", EKRAN)
    kural("import FeedbackSection from './components/FeedbackSection'" in ekran, "H1-ice-aktarir", EKRAN)

    # ── H2 düğmeler ───────────────────────────────────────────────────────
    bolum = kod(oku(BOLUM))
    kural(bolum.count("<Switch") == 2, "H2-iki-switch", BOLUM)
    for tid in ("settings-feedback-sfx", "settings-feedback-haptic"):
        kural(f'testID="{tid}"' in bolum, f"H2-{tid}", BOLUM)
    kural("useGeriBildirimAyari" in bolum, "H2-ayar-deposu", BOLUM)
    kural("ayarla('ses'" in bolum and "ayarla('his'" in bolum, "H2-yazar", BOLUM)
    kural("fx.sistem('success', 'light')" in bolum, "H2-ses-teyidi", BOLUM)
    kural("fx.his('success')" in bolum, "H2-his-teyidi", BOLUM)
    for ikon in ("speaker.wave.2.fill", "speaker.slash.fill", "iphone.radiowaves.left.and.right", "iphone.slash"):
        kural(f"'{ikon}'" in bolum, f"H2-ikon-{ikon}", BOLUM)
    kural("yukle()" in bolum and "yuklendi" in bolum, "H2-yukler", BOLUM)
    kural("t('feedback.title')" in bolum and "t('feedback.soundEffects')" in bolum and "t('feedback.haptics')" in bolum,
          "H2-metin-anahtarlari", BOLUM)

    # ── H3 i18n ───────────────────────────────────────────────────────────
    for dil, yol in DIL.items():
        try:
            d = json.loads(oku(yol) or "{}")
        except Exception:
            d = {}
        for rn, io in ESLEME.items():
            beklenen = ios_dizgi(dil_ios[dil], io)
            if beklenen is None:
                beklenen = dil_cogul[dil].get(io)
            kural(beklenen is not None and json_degeri(d, rn) == beklenen, f"H3-{dil}-{rn}", yol)

    # ── H4 tek haptik kapısı ──────────────────────────────────────────────
    dogrudan = []
    for kok, _, dosyalar in os.walk(os.path.join(KOK, "src")):
        for ad in dosyalar:
            yol = os.path.relpath(os.path.join(kok, ad), KOK)
            if not ad.endswith((".ts", ".tsx")) or yol == FX:
                continue
            k = kod(oku(yol))
            if "react-native-haptic-feedback" in k or re.search(r"\bVibration\b", k):
                dogrudan.append(yol)
    kural(not dogrudan, "H4-tek-haptik-kapisi", ",".join(sorted(dogrudan)) or "-")
    fx = kod(oku(FX))
    kural(re.search(r"titresim:\s*\(", fx) is not None and "Vibration.vibrate(" in fx, "H4-fx-titresim", FX)
    kural(re.search(r"titresim:[\s\S]{0,160}?geriBildirimAyari\(\)\.his", fx) is not None, "H4-titresim-ayara-uyar", FX)

    # ── H5 varsayılan ─────────────────────────────────────────────────────
    kural(re.search(r"=\s*'light'\)\s*=>\s*fx\.his\(tur\)", kod(oku(HIS))) is not None, "H5-his-varsayilan-light", HIS)

    # ── H6 alt navigatör ──────────────────────────────────────────────────
    alt = kod(oku(ALT))
    kural(re.search(r"\bhis\(sira\(d\) > sira\(dunya\) \? 'medium' : 'light'\)", alt) is not None
          and re.search(r"sira = \(x: SkDunyaAdi\) => SK_DUNYALAR\.findIndex\(", alt) is not None, "H6-gecis-yon-olcekli", ALT)
    kural(re.search(r"kademe === 'yenile'\)\s*\{\s*his\(\);", alt) is not None, "H6-yenile-light", ALT)
    kural("fx.eylem('tab', 'secim')" in alt and "his('light')" not in alt, "H6-coin-tab-secim", ALT)

    if hatalar:
        for h in hatalar:
            print(f"  🔴 {h}")
        bitir(KIRMIZI, f"{AD}: {len(hatalar)} kural kırmızı")
    bitir(YESIL, f"{AD}: Ayarlar › Feedback iOS {IOS_REF} birebir (yer · düğmeler · EN+TR) · haptik tek kapı (Classic dahil) · kabuk + alt navigatör rolleri iOS")


if __name__ == "__main__":
    main()
