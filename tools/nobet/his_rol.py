#!/usr/bin/env python3
"""Haptik rolü — açık `'medium'` çağrılarının iOS'a birebir eşlemesi (Blok 84).

Blok 79 argümansız `his()`i iOS `hapticFeedback()` (`.light`) yaptı; açık
`'medium'` yazan çağrılar iOS'a tek tek doğrulanmamıştı. Bu nöbet:

  K   iOS KAYNAĞI: her satırın iOS karşılığı `SK_HIS_IOS_REF`te (varsayılan
      56dc3e21 = `sk-k6-birlesim-6` ucu; 59799879 ve streak 67889f23'ü içerir)
      okunur ve iddia edilen stil orada bulunur — kaynak değişirse kırmızı.
  R   RN ROLÜ: her olayın RN çağrısı iOS stiliyle aynı (dosya + desen).
  E   ENVANTER: `src` altında haptik `'medium'` geçen her kod satırı aşağıdaki
      onaylı listede (dosya → adet). Listede olmayan ya da adedi kayan
      `'medium'` = iOS'a doğrulanmamış rol → kırmızı.

iOS kaynağı `git -C <SK_HIS_IOS_KOK|../IOS> show <ref>:…`den okunur; okunamazsa
⚪ ölçülemedi.
"""
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir  # noqa: E402

AD = "his_rol"
IOS_KOK = os.environ.get("SK_HIS_IOS_KOK") or os.path.join(os.path.dirname(KOK), "IOS")
IOS_REF = os.environ.get("SK_HIS_IOS_REF") or "56dc3e21"
YORUM = re.compile(r"^\s*(//|\*|/\*)")

# ── iOS kaynağı: (kural, dosya, desen) — desen iOS'ta BULUNMALI ──────────────
I = "CryptoHighway/"
IOS = [
    ("baglan-medium", I + "SK/Uyanis/SKUyanisBaglantiSahnesi.swift", r"SFXManager\.shared\.haptic\(\.medium\)"),
    ("saglayici-login-medium", I + "SK/Uyanis/SKUyanisBaglantiSahnesi.swift", r"playEnhanced\(\.login, haptic: \.medium\)"),
    ("aksiyon-tusu-medium", I + "SK/Bilesen/SKAksiyonTusu.swift", r"SFXManager\.shared\.haptic\(\.medium\)"),
    ("pass-uyari", I + "ViewModel/HighwayPassViewModel.swift", r"HapticManager\.fire\(\.warning\)"),
    ("pass-tek-claim-zirve", I + "ViewModel/HighwayPassViewModel.swift", r"milestone: isMax"),
    ("pass-tierup-milestone", I + "ViewModel/HighwayPassViewModel.swift", r"isMilestone: true"),
    ("pass-premium-rank2", I + "ViewModel/HighwayPassViewModel.swift", r"rank: 2,"),
    ("vip-milestone", I + "ViewModel/VIPViewModel.swift", r"isMilestone: true"),
    ("toren-milestone-heavy", I + "Components/Animations/AchievementCelebrationOverlay.swift",
     r"playEnhanced\(worn\.sting, haptic: \.heavy\)[\s\S]{0,200}?play\(\.rare, haptic: \.heavy\)[\s\S]{0,400}?"
     r"playEnhanced\(worn\.sting, haptic: \.successPop\)"),
    ("ascension-supernova-heavy", I + "Components/Animations/PurchaseAscensionHost.swift",
     r"isSupernova: Bool \{ payload\.rank >= 2 \}[\s\S]*?haptic: isSupernova \? \.heavy : \.successPop"),
    ("durus-successPop", I + "View/Main/Games/FightArena/StanceChamberView.swift", r"playEnhanced\(\.success, haptic: \.successPop\)"),
    ("dovus-perfect-hit-whiff", I + "View/Main/Games/FightArena/FightBoutView.swift",
     r"hapticFeedback\(style: \.medium\)[\s\S]{0,200}?hapticFeedback\(style: \.light\)[\s\S]{0,200}?hapticFeedback\(style: \.soft\)"),
    ("dovus-yeniden-gonder", I + "View/Main/Games/FightArena/FightBoutView.swift", r"playEnhanced\(\.action, haptic: \.medium\)"),
    ("dovus-toren", I + "View/Main/Games/FightArena/FightBoutView.swift",
     r"if result\.defeated \{\s*hapticFeedback\(style: \.rigid\)[\s\S]{0,200}?haptic: \.successPop\)[\s\S]{0,120}?"
     r"playEnhanced\(\.success, haptic: \.successPop\)"),
    ("vitrin-kayit", I + "View/Main/Profile/ProfileSubViews/ShowcaseManagement.swift", r"playEnhanced\(\.win, haptic: \.successPop\)"),
    ("vitrin-secim", I + "View/Main/Profile/ProfileSubViews/ShowcaseManagement.swift", r"haptic: \.selectionChange"),
    ("onboarding-son", I + "View/Onboarding/Onboarding.swift", r"playEnhanced\(\.login, haptic: \.successPop\)"),
    ("sifre-basari", I + "Components/Settings/UpdatePasswordView.swift", r"playEnhanced\(\.win, haptic: \.successPop\)"),
    ("sifre-tusu-custombutton", I + "Components/Common/CustomButton.swift", r"Button \{\s*hapticFeedback\(\)\s*action\(\)"),
    ("sifre-uyarilari-sistem", I + "Components/Settings/UpdatePasswordView.swift",
     r"Button\(AppLocale\.t\(\"common\.ok\"\)\) \{[^}]*router\.pop\(\)"),
    ("bildirim-hata", I + "Components/Settings/NotificationsSettingsView.swift",
     r"playEnhanced\(ActionSound\.error\)\s*HapticManager\.fire\(\.error\)[\s\S]*?"
     r"playEnhanced\(ActionSound\.error\)\s*HapticManager\.fire\(\.error\)"),
    ("bildirim-primer-sor", I + "Components/Settings/NotificationsSettingsView.swift", r"playEnhanced\(\.action, haptic: \.medium\)"),
    ("bildirim-primer-simdi-degil", I + "Components/Settings/NotificationsSettingsView.swift", r"his:\[YOK\]"),
    ("riza-onay-light", I + "Components/Settings/MarketingConsentSheet.swift", r"hapticFeedback\(\)"),
    ("hata-rigid-iki", I + "Utils/HapticManager.swift",
     r"case \.error:\s*rigidGenerator\.impactOccurred\(\)[\s\S]{0,160}?0\.08[\s\S]{0,120}?rigidGenerator\.impactOccurred\(\)"),
    ("streakhub-nabiz", I + "View/Main/Streak/StreakHubView.swift", r"SFXManager\.shared\.haptic\(\.medium\)"),
    ("streak-talep-basari", I + "SK/Ekranlar/SKStreakKoku.swift",
     r"guard await servis\.talepEt\(\) else \{ return \}(\s*//[^\n]*)*\s*SFXManager\.shared\.play\(\.success, haptic: \.medium\)"),
    ("odul-duvari-light", I + "SK/Bilesen/SKOdulDuvari.swift", r"hapticFeedback\(\)"),
    ("clash-eslesme", I + "View/Main/Clash/ClashLobbyView.swift", r"playEnhanced\(\.win, haptic: \.successPop\)"),
    ("sefer-light", I + "Components/Sefer/SeferView.swift", r"hapticFeedback\(\)"),
    ("gunluk-pozisyon", I + "View/Main/DailyChallenge/DailyChallengeView.swift", r"playEnhanced\(\.tradeOpen, haptic: \.medium\)"),
    ("gunluk-tahsil-light", I + "View/Main/DailyChallenge/DailyChallengeView.swift", r"hapticFeedback\(\)\s*vm\.claim\(\)"),
    ("gunluk-tahsil-hata", I + "ViewModel/DailyChallengeViewModel.swift", r"play\(\.error, haptic: \.warning\)"),
    ("paket-ac-medium", I + "SK/Paket/SKPaketKarti.swift", r"hapticFeedback\(style: \.medium\)[\s\S]*?hapticFeedback\(style: \.medium\)"),
    ("sandik", I + "SK/Paket/SKSandik.swift",
     r"hapticFeedback\(style: \.medium\)[\s\S]*?hapticFeedback\(style: n == \.relic \|\| n == \.epic \? \.heavy : \.medium\)"),
    ("manip-taraf", I + "SK/Ekranlar/Manipulation/SKManipBileti.swift", r"SFXManager\.shared\.haptic\(\.medium\)"),
    ("piyasa-birincil", I + "SK/Bilesen/SKPiyasaParcalari.swift", r"SFXManager\.shared\.haptic\(\.medium\)"),
    ("launch-al-ucret", I + "SK/Ekranlar/Launch/SKLaunchDetayi.swift",
     r"if await model\.al\(\)[\s\S]{0,200}?haptic\(\.successPop\)[\s\S]*?model\.ucretTalepEt\(\)[\s\S]{0,200}?haptic\(\.successPop\)"),
    ("launch-ac", I + "SK/Ekranlar/Launch/SKLaunchFormu.swift", r"if await model\.lansmanAc\(\)[\s\S]{0,300}?haptic\(\.successPop\)"),
    ("lfa-cikar-rigid", I + "ViewModel/LFAViewModel.swift", r"playEnhanced\(ActionSound\.unequip\)\s*HapticManager\.fire\(\.rigid\)"),
]

# iOS'ta haptik OLMAYAN olaylar: (kural, dosya, gövde başı deseni) — gövdede "haptic" geçmemeli.
IOS_YOK = [
    ("manip-alarm-haptiksiz", I + "SK/Ekranlar/Manipulation/SKManipulationEkrani.swift", r"func alarmSahnesi\("),
]

# ── RN rolü: (kural, dosya, desen) — desen RN kodunda BULUNMALI ─────────────
R = [
    # sezon duyurusu: haptik tonla değil olayla (iOS tören katmanı)
    ("sezon-serit-olaydan", "src/sk/ekranlar/sezon/parcalar.tsx", r"\bhis\(duyuru\.his\);"),
    ("sezon-duyuru-his-alani", "src/sk/ekranlar/sezon/kutlama.ts", r"ton: DuyuruTonu; his: HisTuru \}"),
    ("sezon-uyari", "src/sk/ekranlar/sezon/depo.ts", r"duyur\(\{ kimlik, baslik, govde, ton: 'uyari', his: 'uyari' \}\)"),
    ("sezon-premium-heavy", "src/sk/ekranlar/sezon/depo.ts", r"kimlik: `season-premium-\$\{kod\}`,[\s\S]{0,200}?ton: 'premium',\s*his: 'heavy',"),
    ("sezon-tierup-heavy", "src/sk/ekranlar/sezon/depo.ts", r"kimlik: `season-tierup-[\s\S]{0,300}?ton: 'kutlama',\s*his: 'heavy',"),
    ("sezon-tek-claim", "src/sk/ekranlar/sezon/depo.ts", r"ton: track === 'PREMIUM' \|\| zirve \? 'premium' : 'kutlama',\s*his: zirve \? 'heavy' : 'success',"),
    ("sezon-claim-all-heavy", "src/sk/ekranlar/sezon/depo.ts", r"kimlik: 'season-claim-all',[\s\S]{0,300}?ton: 'premium',\s*his: 'heavy',"),
    ("sezon-vip-heavy", "src/sk/ekranlar/sezon/depo.ts", r"kimlik: `vip-rankup-[\s\S]{0,300}?ton: 'premium',\s*his: 'heavy',"),
    ("sezon-detay-uyari", "src/sk/ekranlar/sezon/detay.ts", r"ton: 'uyari',\s*his: 'uyari',"),
    ("sezon-ekran-uyari", "src/sk/ekranlar/sezon/HighwayPassEkrani.tsx", r"ton: 'uyari',\s*his: 'uyari',"),
    # salon
    ("durus-success", "src/sk/ekranlar/salon/DurusOdasiEkrani.tsx", r"durusSec\(odak, esyalar\)\) his\('success'\)"),
    ("dovus-whiff-soft", "src/sk/ekranlar/salon/DovusSahnesi.tsx", r"setKombo\(0\);\s*his\('soft'\);"),
    ("dovus-perfect-hit", "src/sk/ekranlar/salon/DovusSahnesi.tsx", r"his\(yargi === 'perfect' \? 'medium' : 'light'\)"),
    ("dovus-toren", "src/sk/ekranlar/salon/DovusSahnesi.tsx", r"his\(sonuc\.defeated \? 'rigid' : 'success'\);"),
    ("vitrin-kayit-success", "src/sk/ekranlar/salon/VitrinEkrani.tsx", r"his\('success'\)"),
    ("vitrin-secim", "src/sk/ekranlar/salon/VitrinEkrani.tsx", r"his\('secim'\);(\s*//[^\n]*)?\s*setSecili\("),
    ("onboarding-success", "src/sk/ekranlar/rehber/Onboarding.tsx", r"his\('success'\)"),
    # ayarlar
    ("sifre-success", "src/sk/ekranlar/ayarlar/SifreGuncelle.tsx", r"his\('success'\)"),
    ("sifre-tusu-light", "src/sk/ekranlar/ayarlar/SifreGuncelle.tsx", r"onPress=\{\(\) => \{\s*his\(\);(\s*//[^\n]*)?\s*degistir\(\);"),
    ("bildirim-hata-iki", "src/sk/ekranlar/ayarlar/BildirimAyarlari.tsx", r"his\('hata'\)[\s\S]*his\('hata'\)"),
    ("riza-light", "src/sk/ekranlar/ayarlar/BildirimAyarlari.tsx", r"his\(\);(\s*//[^\n]*)?\s*onayla\(\);"),
    ("primer-sor-medium", "src/sk/ekranlar/ayarlar/BildirimAyarlari.tsx", r"birincil: true, his: 'medium', testID: 'ayar-bildirim-primer-sor'"),
    ("uyari-karti-yalniz-verilen", "src/sk/ekranlar/ayarlar/bilesenler.tsx", r"if \(d\.his\) his\(d\.his\);"),
    # ilerleme / lonca / sefer
    ("streakhub-medium", "src/sk/ekranlar/ilerleme/StreakHubEkrani.tsx", r"his\('medium'\)"),
    ("streak-gold-medium", "src/sk/ekranlar/ilerleme/SkStreakEkrani.tsx", r"his\('medium'\)"),
    ("clash-success", "src/sk/ekranlar/lonca/clash/ClashLobiEkrani.tsx", r"his\('success'\)"),
    ("gunluk-pozisyon-medium", "src/sk/ekranlar/ilerleme/GunlukGorevEkrani.tsx", r"testID=\"gunluk-pozisyon\" hisTuru=\"medium\""),
    ("gunluk-tahsil-hata", "src/sk/ekranlar/ilerleme/durum.ts", r"set\(\{ tahsilEdiliyor: false, hata: s\.mesaj \}\);\s*fx\.sistem\('error', 'uyari'\);"),
    ("streak-talep", "src/store/skIlerlemeStore.ts",
     r"if \(sonuc\.tur === 'hata'\) \{\s*set\(\{ talepSuruyor: false, talepHatasi: sonuc\.hata \}\);\s*return false;\s*\}\s*fx\.sistem\('success', 'medium'\);"),
    # piyasa / paket / terminal / Classic
    ("launch-success-uc", "src/sk/piyasa/LaunchKartlari.tsx",
     r"ok && his\('success'\)[\s\S]*n > 0 && his\('success'\)[\s\S]*ok && his\('success'\)"),
    ("lfa-cikar-rigid", "src/components/Sheet/LoadoutBody.tsx", r"onSuccess: \(\) => \{\s*fx\.his\('rigid'\);"),
    # tür kümesi iOS `UIImpactFeedbackGenerator` + `HapticManager.fire(.error)`
    ("fx-tur-kumesi", "src/sk/fx/fx.ts", r"export type HisTuru = 'light' \| 'medium' \| 'heavy' \| 'success' \| 'uyari' \| 'secim' \| 'rigid' \| 'soft' \| 'hata';"),
    ("fx-hata-iki-rigid", "src/sk/fx/fx.ts", r"tur === 'hata'[\s\S]{0,200}?trigger\('rigid'[\s\S]{0,200}?trigger\('rigid'[\s\S]{0,80}?80\)"),
    ("kabuk-his-tum-turler", "src/sk/kabuk/his.ts", r"his = \(tur: HisTuru = 'light'\) => fx\.his\(tur\)"),
]

# RN'de OLMAMASI gereken desenler (iOS'ta haptik yok ya da başka stil).
YOK = [
    ("manip-alarm-haptiksiz", "src/sk/piyasa/ManipulationEkrani.tsx", r"\bhis\("),
    ("sefer-medium-yok", "src/sk/ekranlar/sefer/SeferEkrani.tsx", r"hisTuru="),
    ("gunluk-tahsil-medium-yok", "src/sk/ekranlar/ilerleme/GunlukGorevEkrani.tsx", r"testID=\"gunluk-tahsil\"\s*hisTuru="),
    ("uyari-karti-sabit-yok", "src/sk/ekranlar/ayarlar/bilesenler.tsx", r"his\(d\.birincil"),
]

# ── Envanter: haptik `'medium'` geçen her kod satırı (dosya → onaylı adet) ──
ONAYLI = {
    "src/sk/uyanis/ekran/Baglanti.tsx": 2,            # Bağla · sağlayıcı kapısı (iOS haptic(.medium) · login .medium)
    "src/sk/uyanis/ekran/parcalar.tsx": 1,            # AksiyonTusu basış (SKBasisMandali .medium)
    "src/sk/ekranlar/salon/DovusSahnesi.tsx": 2,      # perfect · yeniden gönder (FightBoutView .medium)
    "src/sk/ekranlar/ayarlar/BildirimAyarlari.tsx": 1,  # primer CTA (.action, .medium)
    "src/sk/ekranlar/ilerleme/StreakHubEkrani.tsx": 1,  # seri nabzı (StreakHubView .medium)
    "src/sk/ekranlar/ilerleme/SkStreakEkrani.tsx": 1,   # gold al (SKAksiyonTusu .medium)
    "src/sk/ekranlar/ilerleme/GunlukGorevEkrani.tsx": 1,  # pozisyon al (.tradeOpen, .medium)
    "src/store/skIlerlemeStore.ts": 1,                # talep başarı (play(.success, haptic: .medium))
    "src/sk/terminal/bilesen/SkAksiyonTusu.tsx": 1,   # aksiyon tuşu (SKBasisMandali .medium)
    "src/sk/paket/SkPaketKarti.tsx": 2,               # OPEN · OPEN GIFT (hapticFeedback(style: .medium))
    "src/sk/paket/SkSandik.tsx": 2,                   # tören başı · sonuç (relic/epic heavy)
    "src/sk/piyasa/ManipKartlari.tsx": 1,             # taraf tuşu (haptic(.medium))
    "src/sk/piyasa/parcalar.tsx": 1,                  # birincil tuş (haptic(.medium))
    "src/sk/kabuk/SkAltNavigator.tsx": 1,             # dünya geçişi yön-ölçekli (Blok 79)
}
# Tür tanımları (çağrı değil) envantere girmez.
TANIM = re.compile(r"(\|\s*'medium'|'medium'\s*\||medium: 'impactMedium')")
HAPTIK_SATIRI = re.compile(r"(\bhis\b|Hissi|fx\.|hisTuru|his:)")


def oku(yol):
    p = os.path.join(KOK, yol)
    if not os.path.isfile(p):
        return None
    with open(p, encoding="utf-8") as f:
        return f.read()


def kod(metin):
    return "\n".join(s for s in (metin or "").splitlines() if not YORUM.match(s))


def ios(yol):
    try:
        return subprocess.run(["git", "-C", IOS_KOK, "show", f"{IOS_REF}:{yol}"],
                              capture_output=True, text=True, check=True).stdout
    except Exception:
        return None


def govde(metin, bas):
    """`func …(` ile başlayan Swift gövdesi (süslü parantez dengesiyle)."""
    m = re.search(bas, metin or "")
    if not m:
        return None
    i = metin.find("{", m.end())
    d = 0
    for j in range(i, len(metin)):
        d += {"{": 1, "}": -1}.get(metin[j], 0)
        if d == 0:
            return metin[i:j + 1]
    return None


def main():
    hatalar = []

    def kural(kosul, ad, yer):
        if not kosul:
            hatalar.append(f"{ad} · {yer}")

    # K — iOS kaynağı
    onbellek = {}
    for _, yol, _ in IOS + [(a, y, d) for a, y, d in IOS_YOK]:
        if yol not in onbellek:
            onbellek[yol] = ios(yol)
    if not all(onbellek.values()):
        eksik = [y for y, v in onbellek.items() if not v]
        bitir(OLCULEMEDI, f"{AD}: iOS {IOS_REF} okunamadı ({IOS_KOK}: {', '.join(eksik)}) — ölçülemedi")
    for ad, yol, desen in IOS:
        kural(re.search(desen, onbellek[yol]) is not None, f"K-iOS-{ad}", yol.split("/")[-1])
    for ad, yol, bas in IOS_YOK:
        g = govde(onbellek[yol], bas)
        kural(g is not None and "haptic" not in g.lower(), f"K-iOS-{ad}", yol.split("/")[-1])

    # R — RN rolü
    for ad, yol, desen in R:
        kural(re.search(desen, kod(oku(yol))) is not None, f"R-{ad}", yol)
    for ad, yol, desen in YOK:
        kural(re.search(desen, kod(oku(yol))) is None, f"R-{ad}", yol)

    # E — envanter
    bulunan = {}
    for kok, _, dosyalar in os.walk(os.path.join(KOK, "src")):
        for ad in dosyalar:
            if not ad.endswith((".ts", ".tsx")):
                continue
            yol = os.path.relpath(os.path.join(kok, ad), KOK)
            if "__tests__" in yol or yol == "src/sk/fx/fx.ts":
                continue
            for s in kod(oku(yol)).splitlines():
                if ("'medium'" in s or '"medium"' in s) and HAPTIK_SATIRI.search(s) and not TANIM.search(s):
                    bulunan[yol] = bulunan.get(yol, 0) + 1
    for yol in sorted(set(bulunan) | set(ONAYLI)):
        kural(bulunan.get(yol, 0) == ONAYLI.get(yol, 0),
              f"E-dogrulanmamis-medium ({bulunan.get(yol, 0)} ≠ onaylı {ONAYLI.get(yol, 0)})", yol)

    if hatalar:
        for h in hatalar:
            print(f"  🔴 {h}")
        bitir(KIRMIZI, f"{AD}: {len(hatalar)} kural kırmızı")
    bitir(YESIL, f"{AD}: açık 'medium' haptikleri iOS {IOS_REF} birebir ({sum(ONAYLI.values())} onaylı · "
                 f"{len(IOS) + len(IOS_YOK)} iOS kaynak kuralı · {len(R) + len(YOK)} RN rol kuralı)")


if __name__ == "__main__":
    main()
