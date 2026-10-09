#!/usr/bin/env python3
"""Pano-temizlendi töreni + ses/haptik adaptörü A-5 (Blok 72).

iOS e1f33f22 `QuestHomeViewModel.maybeCelebrateBoardCleared` →
`.achievementUnlocked` → `AchievementCelebrationHost` ve `SFXManager`
(`play` · `playEnhanced` · `haptic`, `sfxEnabled` / `hapticEnabled`) aynası.
Ölçülen (her biri dosya:satır + kural adı):

  T1  TEK HOST: `SkTorenHost` `AppNavigator`da bir kez takılı, `TorenKatmani`
      çizer ve `kureselHostTak` ile kendini kaydeder; İlerleme ekranının iç
      katmanı yalnız host YOKKEN çizer (`kureselHost`); `<TorenKatmani` başka
      yerde 0
  T2  TETİK yalnız sunucu cevabından: questStore claim'in `claimed` dalında
      `panoTemizlendiMi(` (son okunan `home.quests`) → `daily-ops-cleared-`
      kimliği, `questDailyClearedDay` hesap anahtarı (`hesapAnahtari(`),
      gecikme literal 1700 (iOS `+ 1.7`); `useTorenKuyrugu` ekler
  T3  i18n: `quest.dailyOpsCleared` · `quest.cer.header` · `quest.cer.voice.none`
      EN+TR iOS değeriyle BİREBİR
  T4  ADAPTÖR: `fx.ts` `eylem` · `sistem` · `his` · `ses`; altı his türü;
      ayar anahtarları `sfxEnabled` + `hapticEnabled` (`ayar.ts`);
      `src/sk` altında `react-native-haptic-feedback`i yalnız `fx.ts` içe aktarır
      (`kabuk/his.ts` ve `paket/ortak.tsx` adaptöre devreder)
  T5  QUEST ŞERİDİ iOS birebir: GO `fx.eylem('select', 'secim')` · CLAIM ve
      duvar `fx.his('light')` (iOS `hapticFeedback()` = `.light`) · claim
      başarısı `fx.sistem('success', 'success')` · hata `fx.eylem('error', 'uyari')`
  T6  HOST SESİ iOS birebir: normal `fx.sistem('rare', 'success')` · taş
      `fx.sistem('rare', 'heavy')` + 350 ms `fx.eylem('win')`; eski
      `his('medium')` 0

iOS sayıları (1.7 · 0.35 · `.select`/`.selectionChange` · anahtar değerleri)
`git -C <SK_TOREN_IOS_KOK|../IOS> show <SK_TOREN_IOS_REF|e1f33f22>:…`den
okunur; okunamazsa ⚪ ölçülemedi.
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, cogul_metinleri, cogul_yolu  # noqa: E402

AD = "toren_ses"
IOS_KOK = os.environ.get("SK_TOREN_IOS_KOK") or os.path.join(os.path.dirname(KOK), "IOS")
IOS_REF = os.environ.get("SK_TOREN_IOS_REF") or "e1f33f22"

HOST = "src/sk/toren/SkTorenHost.tsx"
APPNAV = "src/navigations/AppNavigator.tsx"
ORTAK = "src/sk/ekranlar/ilerleme/ortak.tsx"
KUYRUK = "src/sk/ekranlar/ilerleme/durum.ts"
QUEST = "src/store/questStore.ts"
SERIT = "src/screens/ActivityScreen/components/QuestStrip/index.tsx"
FX = "src/sk/fx/fx.ts"
AYAR = "src/sk/fx/ayar.ts"
HIS = "src/sk/kabuk/his.ts"
PAKET = "src/sk/paket/ortak.tsx"
DIL = {"en": "src/localization/locales/en.json", "tr": "src/localization/locales/tr.json"}
IOS_DIL = {
    "en": "CryptoHighway/Localization/en.lproj/Localizable.strings",
    "tr": "CryptoHighway/Localization/tr.lproj/Localizable.strings",
}
ANAHTARLAR = ["quest.dailyOpsCleared", "quest.cer.header", "quest.cer.voice.none"]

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
    m = re.search(r'^"' + re.escape(anahtar) + r'"\s*=\s*"((?:[^"\\]|\\.)*)";', metin, re.M)
    return m.group(1).replace('\\"', '"') if m else None


def json_degeri(d, anahtar):
    if anahtar in d:
        return d[anahtar]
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
    vm = ios("CryptoHighway/ViewModel/QuestHomeViewModel.swift")
    host_ios = ios("CryptoHighway/Components/Animations/AchievementCelebrationOverlay.swift")
    serit_ios = ios("CryptoHighway/NewComponents/Activity/QuestStripView.swift")
    dil_ios = {k: ios(v) for k, v in IOS_DIL.items()}
    # iOS 156: çoğul şablonlar `.stringsdict`te — `other` açılımı (`ortak.cogul_metinleri`); taşınan anahtar "yok" sayılmaz.
    dil_cogul = {k: cogul_metinleri(ios(cogul_yolu(v)) or "") for k, v in IOS_DIL.items()}
    if not vm or not host_ios or not serit_ios or not all(dil_ios.values()):
        bitir(OLCULEMEDI, f"{AD}: iOS {IOS_REF} okunamadı ({IOS_KOK}) — ölçülemedi")
    m = re.search(r"maybeCelebrateBoardCleared[\s\S]*?asyncAfter\(deadline: \.now\(\) \+ ([\d.]+)\)", vm)
    ios_gecikme = int(round(float(m.group(1)) * 1000)) if m else None
    m = re.search(r"isMilestone[\s\S]*?asyncAfter\(deadline: \.now\(\) \+ ([\d.]+)\)\s*\{\s*SFXManager\.shared\.playEnhanced\(\.win\)", host_ios)
    ios_tas = int(round(float(m.group(1)) * 1000)) if m else None
    kural(ios_gecikme == 1700, "iOS-gecikme-1.7", "QuestHomeViewModel.maybeCelebrateBoardCleared")
    kural(ios_tas == 350, "iOS-tas-0.35-win", "AchievementCelebrationHost.present")
    kural("SFXManager.shared.play(.rare, haptic: .successPop)" in host_ios, "iOS-normal-rare-successPop", "AchievementCelebrationHost.present")
    kural("SFXManager.shared.play(.rare, haptic: .heavy)" in host_ios, "iOS-tas-rare-heavy", "AchievementCelebrationHost.present")
    kural("playEnhanced(.select, haptic: .selectionChange)" in serit_ios, "iOS-GO-select", "QuestStripView")
    kural('"questDailyClearedDay"' in vm, "iOS-gun-anahtari", "QuestHomeViewModel")

    # ── T1 tek host ───────────────────────────────────────────────────────
    host = kod(oku(HOST))
    appnav = kod(oku(APPNAV))
    ortak = kod(oku(ORTAK))
    kuyruk = kod(oku(KUYRUK))
    kural(oku(HOST) is not None, "T1-host-dosyasi", HOST)
    kural("<TorenKatmani" in host and "kureselHostTak" in host, "T1-host-cizer-ve-kaydolur", HOST)
    kural(appnav.count("<SkTorenHost") == 1, "T1-appnavigator-bir-kez", APPNAV)
    kural("kureselHost" in kuyruk and "kureselHostTak" in kuyruk, "T1-kuyrukta-host-sayaci", KUYRUK)
    kural(re.search(r"odakta\s*&&\s*!\s*kureselHost|!\s*kureselHost\s*&&\s*odakta", ortak) is not None, "T1-ic-katman-host-yokken", ORTAK)
    disarida = []
    for kok, _, dosyalar in os.walk(os.path.join(KOK, "src")):
        for d in dosyalar:
            if not d.endswith((".ts", ".tsx")):
                continue
            yol = os.path.relpath(os.path.join(kok, d), KOK)
            if yol in (HOST, ORTAK):
                continue
            if "<TorenKatmani" in kod(oku(yol)):
                disarida.append(yol)
    kural(not disarida, "T1-baska-cizici-yok", ",".join(disarida) or "-")

    # ── T2 tetik ──────────────────────────────────────────────────────────
    quest = kod(oku(QUEST))
    kural("panoTemizlendiMi(" in quest, "T2-karar-fonksiyonu", QUEST)
    kural("daily-ops-cleared-" in quest, "T2-kimlik", QUEST)
    kural("'questDailyClearedDay'" in quest and "hesapAnahtari(" in quest, "T2-hesap-kapsamli-gun", QUEST)
    kural(re.search(r"\b1700\b", quest) is not None, "T2-gecikme-literal-1700", QUEST)
    kural("useTorenKuyrugu" in quest, "T2-kuyruga-yazar", QUEST)
    m = re.search(r"if \(r\.veri\.claimed\) \{([\s\S]*?)\n    \}", quest)
    kural(m is not None and "panoToreni" in m.group(1), "T2-yalniz-claimed-dalinda", QUEST)

    # ── T3 i18n ───────────────────────────────────────────────────────────
    for dil, yol in DIL.items():
        try:
            d = json.loads(oku(yol) or "{}")
        except Exception:
            d = {}
        for a in ANAHTARLAR:
            beklenen = ios_dizgi(dil_ios[dil], a)
            if beklenen is None:
                beklenen = dil_cogul[dil].get(a)
            kural(beklenen is not None and json_degeri(d, a) == beklenen, f"T3-{dil}-{a}", yol)

    # ── T4 adaptör ────────────────────────────────────────────────────────
    fx = kod(oku(FX))
    ayar = kod(oku(AYAR))
    for ad in ("eylem:", "sistem:", "his:", "ses:"):
        kural(ad in fx, f"T4-fx-{ad[:-1]}", FX)
    for tur in ("'light'", "'medium'", "'heavy'", "'success'", "'uyari'", "'secim'"):
        kural(re.search(r"export type HisTuru[^;]*" + re.escape(tur), fx) is not None, f"T4-his-{tur}", FX)
    kural("'sfxEnabled'" in ayar and "'hapticEnabled'" in ayar, "T4-ayar-anahtarlari", AYAR)
    kural("geriBildirimAyari" in fx, "T4-fx-ayari-okur", FX)
    dogrudan = []
    for kok, _, dosyalar in os.walk(os.path.join(KOK, "src", "sk")):
        for d in dosyalar:
            yol = os.path.relpath(os.path.join(kok, d), KOK)
            if d.endswith((".ts", ".tsx")) and yol != FX and "react-native-haptic-feedback" in kod(oku(yol)):
                dogrudan.append(yol)
    kural(not dogrudan, "T4-tek-haptik-kapisi", ",".join(dogrudan) or "-")
    kural("fx.his(" in kod(oku(HIS)), "T4-kabuk-his-devreder", HIS)
    kural("fx.his(" in kod(oku(PAKET)), "T4-paket-his-devreder", PAKET)

    # ── T5 quest şeridi ───────────────────────────────────────────────────
    serit = kod(oku(SERIT))
    kural("fx.eylem('select', 'secim')" in serit, "T5-GO-select-secim", SERIT)
    kural(serit.count("fx.his('light')") >= 2 and "fx.his('medium')" not in serit, "T5-claim-duvar-light", SERIT)
    kural("fx.sistem('success', 'success')" in quest, "T5-basari-success", QUEST)
    kural("fx.eylem('error', 'uyari')" in quest and "fx.his('medium')" not in quest, "T5-hata-error-uyari", QUEST)

    # ── T6 host sesi ──────────────────────────────────────────────────────
    kural("fx.sistem('rare', 'success')" in ortak, "T6-normal-rare-success", ORTAK)
    kural("fx.sistem('rare', 'heavy')" in ortak, "T6-tas-rare-heavy", ORTAK)
    kural(re.search(r"fx\.eylem\('win'\)[\s\S]{0,40}\b350\b|\b350\b[\s\S]{0,80}fx\.eylem\('win'\)", ortak) is not None, "T6-tas-350-win", ORTAK)
    kural("his('medium')" not in ortak.split("export const TorenKatmani")[-1], "T6-eski-medium-yok", ORTAK)

    if hatalar:
        for h in hatalar:
            print(f"  🔴 {h}")
        bitir(KIRMIZI, f"{AD}: {len(hatalar)} kural kırmızı")
    bitir(YESIL, f"{AD}: tek host · sunucu tetiği · iOS {IOS_REF} metni EN+TR · A-5 adaptörü (ses+haptik ayara uyar) · şerit + host sesi birebir")


if __name__ == "__main__":
    main()
