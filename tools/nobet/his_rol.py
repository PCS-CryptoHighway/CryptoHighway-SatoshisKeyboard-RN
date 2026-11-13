#!/usr/bin/env python3
"""Haptik rolü — açık `'medium'` çağrılarının iOS'a birebir eşlemesi (Blok 84).

Blok 79 argümansız `his()`i iOS `hapticFeedback()` (`.light`) yaptı; açık
`'medium'` yazan çağrılar iOS'a tek tek doğrulanmamıştı. Bu nöbet:

  K   iOS KAYNAĞI: her satırın iOS karşılığı `SK_HIS_IOS_REF`te (varsayılan
      7ffed752 = `sk-k6-birlesim-6` ucu 10-08 17:0x; Blok 84 ref'i 56dc3e21'i içerir,
      aradaki farkta haptik satırı yok)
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
IOS_REF = os.environ.get("SK_HIS_IOS_REF") or "7ffed752"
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
    # X114 D4-1 · SK LFA oyun ekranı (LFAPlayView): yüzey dokunuşu medium, kaydırma heavy;
    # TAP hapı medium; ULTI heavy; sağ hap Omegatsu successPop / Onegetsu heavy.
    ("lfa-oyun-uretec", I + "View/Main/Game/LFAPlayView.swift",
     r"let haptic = UIImpactFeedbackGenerator\(style: \.medium\)\s*private let heavyHaptic = UIImpactFeedbackGenerator\(style: \.heavy\)"),
    ("lfa-oyun-yuzey", I + "View/Main/Game/LFAPlayView.swift",
     r"playAttackThrottled\(\.lfaHit\)\s*if SFXManager\.shared\.hapticEnabled \{ haptic\.impactOccurred\(\) \}[\s\S]{0,200}?"
     r"playAttackThrottled\(\.lfaDash\)\s*if SFXManager\.shared\.hapticEnabled \{ heavyHaptic\.impactOccurred\(\) \}"),
    ("lfa-oyun-tap-hapi", I + "View/Main/Game/LFAPlayView.swift", r"playAttackThrottled\(\.lfaHit\)\s*SFXManager\.shared\.haptic\(\.medium\)"),
    ("lfa-oyun-sag-hap", I + "View/Main/Game/LFAPlayView.swift",
     r"play\(\.success, haptic: \.successPop\)[\s\S]{0,200}?play\(\.combo, haptic: \.heavy\)"),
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
    # Blok 86: çıkarma hissi kancaya taşındı (iOS LFAViewModel.unequipItem; üç RN yolu aynı)
    # X114 D4-1: oyun ekranı yüzeyi ve rayı (iOS LFAPlayView satırlarıyla)
    ("lfa-oyun-yuzey", "src/sk/lfa/oyun/DokunmaYuzeyi.tsx",
     r"fx\.his\('heavy'\);\s*useLFAStore\.getState\(\)\.sendDash\(\);[\s\S]{0,160}?fx\.his\('medium'\);\s*useLFAStore\.getState\(\)\.sendNormal\(\);"),
    ("lfa-oyun-ray", "src/sk/lfa/oyun/AksiyonRayi.tsx",
     r"fx\.his\('heavy'\);\s*useLFAStore\.getState\(\)\.sendUltimate\(\);[\s\S]*?fx\.his\('medium'\);\s*useLFAStore\.getState\(\)\.sendNormal\(\);"
     r"[\s\S]*?fx\.his\('success'\);\s*useLFAStore\.getState\(\)\.sendOmegatsu\(\);[\s\S]*?fx\.his\('heavy'\);\s*useLFAStore\.getState\(\)\.sendOnegetsu\(\);"),
    ("lfa-cikar-rigid", "src/hook/LFA/lfa.hook.ts", r"mutationFn: \(slot: number\) => unequipItem\(uid!, 'lfa', slot\),\s*onSuccess: \(\) => \{\s*fx\.eylem\('unequip', 'rigid'\);"),
    # tür kümesi iOS `UIImpactFeedbackGenerator` + `HapticManager.fire(.error)`
    ("fx-tur-kumesi", "src/sk/fx/fx.ts",
     r"export type HisTuru =\s*\| 'light' \| 'medium' \| 'heavy' \| 'success' \| 'uyari' \| 'secim' \| 'rigid' \| 'soft' \| 'hata' \| 'agirBasari';"),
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
    "src/sk/lfa/oyun/DokunmaYuzeyi.tsx": 1,           # X114 D4-1 yüzey dokunuşu (LFAPlayView haptic .medium)
    "src/sk/lfa/oyun/AksiyonRayi.tsx": 1,             # X114 D4-1 TAP hapı (LFAPlayView haptic(.medium))
    "src/sk/lfa/oyun/kaplama/Toren.tsx": 1,           # D4-6 Dōjō ritüeli (LFAPlayView playEnhanced(ritualSting, haptic: .medium))
    "src/sk/lfa/oyun/kaplama/patlama.ts": 1,          # Blok 568 kademe ilanı combo/high (TierAnnouncerWatcher playEnhanced(.combo, haptic: .medium))
    "src/sk/lfa/oyun/kaplama/sonuc.ts": 1,            # Blok 568 Omegatsu sonucu Normal kademe (LFAOmegatsuResultHost play(.success, haptic: .medium))
    "src/sk/uyanis/ekran/Baglanti.tsx": 2,            # Bağla · sağlayıcı kapısı (iOS haptic(.medium) · login .medium)
    "src/sk/uyanis/ekran/parcalar.tsx": 1,            # AksiyonTusu basış (SKBasisMandali .medium)
    "src/sk/ekranlar/salon/DovusSahnesi.tsx": 2,      # perfect · yeniden gönder (FightBoutView .medium)
    "src/sk/ekranlar/ayarlar/BildirimAyarlari.tsx": 1,  # primer CTA (.action, .medium)
    "src/sk/ekranlar/ilerleme/StreakHubEkrani.tsx": 1,  # seri nabzı (StreakHubView .medium)
    "src/sk/ekranlar/ilerleme/SkStreakEkrani.tsx": 1,   # gold al (SKAksiyonTusu .medium)
    "src/sk/ekranlar/ilerleme/GunlukGorevEkrani.tsx": 1,  # pozisyon al (.tradeOpen, .medium)
    "src/sk/ekranlar/train/DersOynatici.tsx": 1,     # tur açıldı (SKDersOynatici playEnhanced(.tradeOpen, haptic: .medium), Blok 519)
    "src/sk/ekranlar/train/kalip/KalipSinyal.tsx": 1,  # P02 giriş tuşu (SKKalipSinyal playEnhanced(.action, haptic: .medium), Blok 519)
    "src/sk/ekranlar/train/kalip/KalipBolge.tsx": 1,  # P04 değdi (SKKalipBolge.cal → SKTrainRolSunum.cal(.islemAcildi) = tradeOpen · .medium, KARAR 143, R-4)
    "src/store/gunlukDonusStore.ts": 1,               # iOS playClaimCeremony 7/14 equipParagon haptic: .medium (Blok 100)
    "src/store/skIlerlemeStore.ts": 1,                # talep başarı (play(.success, haptic: .medium))
    "src/sk/terminal/bilesen/SkAksiyonTusu.tsx": 1,   # aksiyon tuşu (SKBasisMandali .medium)
    "src/sk/paket/SkPaketKarti.tsx": 2,               # OPEN · OPEN GIFT (hapticFeedback(style: .medium))
    "src/sk/paket/SkSandik.tsx": 2,                   # tören başı · sonuç (relic/epic heavy)
    "src/sk/piyasa/ManipKartlari.tsx": 1,             # taraf tuşu (haptic(.medium))
    "src/sk/piyasa/parcalar.tsx": 1,                  # birincil tuş (haptic(.medium))
    "src/sk/kabuk/SkAltNavigator.tsx": 1,             # dünya geçişi yön-ölçekli (Blok 79)
    # Blok 86
    "src/sk/uyanis/ekran/Strike.tsx": 1,              # rövanş (SKUyanisStrikeSahnesi haptic(.medium))
    "src/sk/ekranlar/magaza/AbonelikDurumuEkrani.tsx": 2,  # yönet · planlar (.action, .medium)
    "src/screens/CreateOrderScreen/components/SideToggle.tsx": 2,  # yön seçimi (LongShortSheet .medium)
    # Blok 279 (T6): deneme sinemasının birincil düğmesi (Equip it · Go to Quantum Reforge) — iOS T5
    # `SKDenemeToreni.swift` `SKDenemeDugmesi` `SFXManager.shared.haptic(birincil ? .medium : .light)`
    # (IOS-deneme-269 d673827d). K kaynağı 7ffed752'de yok (T5 sk'ye inmedi): eşleme jest
    # `src/sk/deneme/__tests__/toren.test.tsx` "his" testinde iOS T5 kaynağından okunur.
    "src/sk/deneme/SkDenemeToreni.tsx": 1,
}
# Tür tanımları (çağrı değil) envantere girmez.
TANIM = re.compile(r"(\|\s*'medium'|'medium'\s*\||medium: 'impactMedium')")
HAPTIK_SATIRI = re.compile(r"(\bhis\b|Hissi|fx\.|hisTuru|his:)")

# ═══ Blok 86 · `'light'` / argümansız haptikler + tür envanteri (iOS 7ffed752) ═══
# 145 satır (+ ortak bileşen çağıranları) iOS'a tek tek eşlendi (RN-his-light/DURUM.md).
# K-L: iOS'ta iddia edilen stil (ya da yokluk) kaynağında; R-L: RN rolü; T: envanter.
IOS_L = [
    # LFA kuşanma: basış light (seçici), başarı playEquip(tier) + fire(.success); çıkarma basışı haptiksiz
    ("lfa-kusan-basis-light", I + "Components/LFAGame/LFAItemEquipSection.swift",
     r"hapticFeedback\(\)\s*guard let slot = selectedSlot else \{ return \}\s*lfaVM\.equipItem\(userItemId: item\.id, slot: slot, tier: item\.tierInfo\.tier"),
    ("lfa-cikar-basis-yok", I + "Components/LFAGame/LFAItemEquipSection.swift",
     r"Button\(AppLocale\.t\(\"item\.unequip\"\), role: \.destructive\) \{\s*guard let slot = selectedSlot else \{ return \}\s*lfaVM\.unequipItem"),
    ("lfa-kusan-basari", I + "ViewModel/LFAViewModel.swift",
     r"SFXManager\.shared\.playEquip\(tier: tier \?\? \.standard, itemCode: itemCode\)[\s\S]{0,2400}?HapticManager\.fire\(\.success\)"),
    ("haptic-success-heavy-80", I + "Utils/HapticManager.swift",
     r"case \.success:\s*heavyGenerator\.impactOccurred\(\)\s*DispatchQueue\.main\.asyncAfter\(deadline: \.now\(\) \+ 0\.08\) \{\s*notificationGenerator\.notificationOccurred\(\.success\)"),
    ("playequip-merdiven", I + "Service/SFXManager.swift",
     r"case \.standard:\s*playEnhanced\(ActionSound\.equip, haptic: \.medium\)\s*case \.paragon:\s*playEnhanced\(ActionSound\.equipParagon, haptic: \.heavy\)"
     r"\s*case \.ancient:\s*playEnhanced\(ActionSound\.equipAncient, haptic: \.heavy\)\s*DispatchQueue\.main\.asyncAfter\(deadline: \.now\(\) \+ 0\.15\)[^}]*haptic\(\.successPop\)"
     r"\s*\}\s*case \.primalAncient:\s*playEnhanced\(ActionSound\.equipPrimal, haptic: \.heavy\)\s*DispatchQueue\.main\.asyncAfter\(deadline: \.now\(\) \+ 0\.12\)[^}]*haptic\(\.successPop\)"
     r"\s*\}\s*DispatchQueue\.main\.asyncAfter\(deadline: \.now\(\) \+ 0\.26\)[^}]*haptic\(\.heavy\)"),
    ("playequip-kimlik", I + "Service/SFXManager.swift",
     r"let delay: TimeInterval = \(tier == \.ancient \|\| tier == \.primalAncient\) \? 0\.40 : 0\.30[\s\S]{0,200}?if tier == \.ancient \{ self\.haptic\(\.light\) \}"
     r"[\s\S]{0,200}?if tier == \.primalAncient \{[\s\S]{0,120}?\.now\(\) \+ 0\.75\)[^}]*haptic\(\.successPop\)"),
    ("kimlik-kodlari", I + "Service/SFXManager.swift",
     r"case \"BUSHIDO_ZANSHIN_BLADE\"[\s\S]*case \"TETSU_CORE\""),
    ("lfa-cikar-ses-rigid", I + "ViewModel/LFAViewModel.swift", r"playEnhanced\(ActionSound\.unequip\)\s*HapticManager\.fire\(\.rigid\)"),
    # StreakHub nabzı: onChange(old, new) — nil → değer de çalar; açılışta (onChange ilk değeri görmez) çalmaz
    ("streakhub-onchange", I + "View/Main/Streak/StreakHubView.swift",
     r"\.onChange\(of: signalVM\.signalProgress\?\.currentStreak\) \{ old, new in\s*guard let new, new > 0, old != new else \{ return \}"),
    # geri / kapatma haptiksiz (kanon) · SK itilen ekranda görünür geri tuşu yok
    ("geri-kapatma-kanonu", I + "View/Auth/GuestEntryView.swift", r"his:\[YOK\] — GERİ / KAPATMA"),
    ("sk-itilen-gezinti-gizli", I + "SK/Kabuk/SKKabuk.swift", r"\.toolbar\(\.hidden, for: \.navigationBar\)"),
    ("router-geri-gizli", I + "Routing/MainFlowRouter.swift", r"\.navigationBarBackButtonHidden\(\)"),
    # Uyanış / Eşik / Misafir
    ("strike-rovans-medium", I + "SK/Uyanis/SKUyanisStrikeSahnesi.swift", r"SFXManager\.shared\.haptic\(\.medium\)\s*akis\.rovans\(\)"),
    ("misafir-hesap-secim", I + "View/Auth/GuestEntryView.swift", r"playEnhanced\(\.select, haptic: \.selectionChange\)\s*router\.pushAuthOptions\(\)"),
    ("misafir-yola-cik-custombutton", I + "View/Auth/GuestEntryView.swift", r"CustomButton\(\s*title: isSubmitting"),
    ("iz-belge-light", I + "SK/KaynakIzi/SKIzKodu.swift", r"hapticFeedback\(style: \.light\)\s*SKIzBelgeAcici\.ac\(url\)"),
    ("iz-belge-safari", I + "SK/KaynakIzi/SKIzKodu.swift", r"SFSafariViewController\(url: url\)"),
    ("esik-tamam-light", I + "SK/Esik/SKEsik.swift", r"hapticFeedback\(style: \.light\)\s*kapat\(\)"),
    ("baglanti-iptal-haptiksiz", I + "SK/Uyanis/SKUyanisBaglantiSahnesi.swift", r"Button\(action: kapat\) \{\s*Text\(AppLocale\.t\(\"common\.cancel\"\)\)"),
    ("dogum-tarihi-sistem", I + "View/Auth/AgeGateField.swift", r"DatePicker\("),
    ("onegetsu-tek-heavy", I + "Components/Signal/OnegetsuOverlay.swift",
     r"heavyFeedback\.prepare\(\)\s*if SFXManager\.shared\.hapticEnabled \{ heavyFeedback\.impactOccurred\(\) \}"),
    ("onegetsu-dokunus-light", I + "Components/Signal/OnegetsuOverlay.swift",
     r"func handleTap\(onegetsu: Bool\) \{[^}]*lightFeedback\.impactOccurred\(\)"),
    # Classic emir / piyasa
    ("emir-yon-medium", I + "NewComponents/Terminal/LongShortSheet/LongShortSheet.swift", r"hapticFeedback\(style: \.medium\)\s*isShort = entry\.sideIsShort"),
    ("emir-turu-light", I + "NewComponents/Terminal/LongShortSheet/LongShortSheet.swift", r"hapticFeedback\(\)\s*selectedOrderType = option"),
    ("emir-doldu-success", I + "NewComponents/Terminal/LongShortSheet/LongShortSheet.swift", r"playEnhanced\(ActionSound\.tradeOpen, haptic: \.successPop\)"),
    ("emir-hata-warning", I + "NewComponents/Terminal/LongShortSheet/LongShortSheet.swift",
     r"if hasError \{ SFXManager\.shared\.playEnhanced\(ActionSound\.error, haptic: \.warning\) \}"),
    ("emir-gonder-custombutton", I + "Components/Common/CustomButton.swift", r"Button \{\s*hapticFeedback\(\)\s*action\(\)"),
    # Mağaza / abonelik / ödeme
    ("magaza-terms-privacy-light", I + "View/Main/Purchase/PurchaseScreen.swift",
     r"hapticFeedback\(\)\s*activeSheet = \.terms[\s\S]{0,600}?hapticFeedback\(\)\s*activeSheet = \.privacy"),
    ("magaza-rehber-done-haptiksiz", I + "View/Main/Purchase/PurchaseScreen.swift", r"Button\(AppLocale\.t\(\"common\.done\"\)\) \{\s*dismiss\(\)\s*\}"),
    ("magaza-hata-warning", I + "View/Main/Purchase/PurchaseScreen.swift",
     r"(playEnhanced\(ActionSound\.error, haptic: \.warning\)[\s\S]*?){5}"),
    ("magaza-starter-success", I + "View/Main/Purchase/PurchaseScreen.swift", r"playEnhanced\(ActionSound\.win, haptic: \.successPop\)"),
    ("magaza-iade-sahip-warning", I + "View/Main/Purchase/PurchaseScreen.swift",
     r"if outcome == \.reversed \{\s*purchasingPackKey = nil\s*HapticManager\.fire\(\.warning\)[\s\S]{0,1600}?if outcome == \.alreadyOwned \{[\s\S]{0,300}?HapticManager\.fire\(\.warning\)"),
    ("etkinlik-paket-warning", I + "View/Main/LiveEventDetailView.swift", r"playEnhanced\(ActionSound\.error, haptic: \.warning\)"),
    ("abonelik-yonet-planlar-medium", I + "View/Main/Profile/ProfileSubViews/SubscriptionStatus.swift",
     r"playEnhanced\(\.action, haptic: \.medium\)\s*openSubscriptionManagement\(\)[\s\S]*playEnhanced\(\.action, haptic: \.medium\)\s*router\.pushPurchase\(tab: \.subscriptions\)"),
    ("abonelik-karsilastir-secim", I + "View/Main/Profile/ProfileSubViews/SubscriptionStatus.swift",
     r"playEnhanced\(\.select, haptic: \.selectionChange\)\s*router\.pushTutorials\(\)"),
    # Salon / rehber / dövüş
    ("dojo-hat-secim", I + "NewComponents/Common/WornStateRail.swift", r"guard d\.acikMi else \{ return \}\s*SFXManager\.shared\.playEnhanced\(\.select, haptic: \.selectionChange\)"),
    ("dojo-envanter-secim", I + "View/Main/Identity/DojoHomeView.swift",
     r"playEnhanced\(\.select, haptic: \.selectionChange\)\s*router\.pushInventory\(\)[\s\S]*playEnhanced\(\.select, haptic: \.selectionChange\)\s*router\.pushInventory\(\)"),
    ("dovus-kapi-kopru-secim", I + "View/Main/Games/FightArena/FightBoutView.swift", r"playEnhanced\(\.select, haptic: \.selectionChange\)\s*vm\.clearBout\(\)"),
    ("lfa-rehber-kopru-secim", I + "View/Main/Game/LFATutorialView.swift", r"playEnhanced\(\.select, haptic: \.selectionChange\)\s*dismiss\(\)"),
    ("lfa-mod-secim", I + "Components/LFAGame/LFAPairSelectCard.swift", r"playEnhanced\(\.select, haptic: \.selectionChange\)\s*currentMode = mode"),
    # Blok 563 · LFA Core lento şeridinin 📖 kapısı (`RDLInfoButton`): basış light, sonra el kitabı
    ("dojo-rituel-medium", I + "View/Main/Game/LFAPlayView.swift", r"SFXManager\.shared\.playEnhanced\(ritualSting, haptic: \.medium\)"),
    ("bilgi-dugmesi-light", I + "Components/Tutorial/RDLInfoButton.swift", r"Button \{\s*hapticFeedback\(\)\s*action\(\)"),
    # Ayarlar / ilerleme
    ("istatistik-secim", I + "View/Main/Profile/ProfileSubViews/UserStats.swift", r"playEnhanced\(\.tab, haptic: \.selectionChange\)\s*statsVM\.fetchStatistics"),
    ("grafik-segment-secim", I + "Components/Settings/GraphicsSettingsView.swift", r"guard !on else \{ return \}\s*SFXManager\.shared\.playEnhanced\(\.select, haptic: \.selectionChange\)\s*onPick\(value\)"),
    ("grafik-onayar-secim", I + "Components/Settings/GraphicsSettingsView.swift", r"EffectsSettings\.apply\(q\)\s*SFXManager\.shared\.playEnhanced\(\.select, haptic: \.selectionChange\)"),
    ("grafik-siddet-haptiksiz", I + "Components/Settings/GraphicsSettingsView.swift",
     r"Slider\(value: \$fxIntensity, in: 0\.5\.\.\.1\.3, step: 0\.05\)\s*\.tint\(\.brand\)\s*\.onChange\(of: fxIntensity\) \{ _, _ in\s*markCustom\(\)\s*\}"),
    ("bildirim-yeniden-dene-secim", I + "Components/Settings/NotificationsSettingsView.swift",
     r"Button\(AppLocale\.t\(\"common\.retry\"\)\) \{\s*SFXManager\.shared\.playEnhanced\(\.select, haptic: \.selectionChange\)"),
    ("bildirim-anahtar-izinli-success", I + "Components/Settings/NotificationsSettingsView.swift",
     r"if isSystemPermissionAuthorized \{\s*self\.isBackendPushEnabled = true[^\n]*\n(\s*//[^\n]*\n)*\s*SFXManager\.shared\.playEnhanced\(\.success, haptic: \.successPop\)\s*\} else \{"),
    ("bildirim-primer-izinli-success", I + "Components/Settings/NotificationsSettingsView.swift",
     r"if granted \{[\s\S]{0,400}?self\.isBackendPushEnabled = true\s*(//[^\n]*\s*)*SFXManager\.shared\.playEnhanced\(\.success, haptic: \.successPop\)"),
    ("bildirim-konu-anahtar-haptiksiz", I + "Components/Settings/NotificationsSettingsView.swift", r"Toggle\(\"\", isOn: isOn\)\s*\.labelsHidden\(\)\s*\.tint\(\.brand\)"),
    ("oduller-kapi-secim", I + "View/Main/Profile/ProfileSubViews/RewardsView.swift", r"playEnhanced\(\.select, haptic: \.selectionChange\)\s*if sezonCanli"),
    ("tally-cek-haptiksiz", I + "Components/Tally/TallySeridi.swift", r"his:\[YOK\][^\n]*\n\s*Button \{\s*cekmeIstegi\(dugum\)"),
    ("gunluk-tahsil-red-light", I + "ViewModel/DailyChallengeViewModel.swift", r"play\(\.dismiss, haptic: \.light\)"),
    # Lonca
    ("order-hero-selam", I + "View/Main/OrderHubView.swift",
     r"!Self\.greetedThisSession \{\s*Self\.greetedThisSession = true\s*SFXManager\.shared\.playEnhanced\(sting, haptic: \.light\)"),
    ("order-zafer-milestone", I + "ViewModel/OrdersViewModel.swift", r"isMilestone: true"),
    ("toren-milestone-heavy-L", I + "Components/Animations/AchievementCelebrationOverlay.swift", r"playEnhanced\(worn\.sting, haptic: \.heavy\)"),
    # Piyasa
    ("manip-enstruman-secim", I + "SK/Ekranlar/Manipulation/SKManipulationEkrani.swift", r"SFXManager\.shared\.haptic\(\.selectionChange\)\s*sec\(\)"),
    ("launch-akis-benim-secim", I + "SK/Ekranlar/Launch/SKTokenLaunchEkrani.swift",
     r"SFXManager\.shared\.haptic\(\.selectionChange\)\s*sec\(\)[\s\S]*SFXManager\.shared\.haptic\(\.selectionChange\)\s*model\.sec\(k\.id\)"),
]

IL = "src/components/LFA/OnegetsuIndicator.tsx"
R_L = [
    # LFA kuşanma — iOS LFAViewModel: başarı hissi kancada (üç yol: LoadoutBody · LFAScreen · LfaEquipmentScreen)
    ("fx-agir-basari", "src/sk/fx/fx.ts",
     r"tur === 'agirBasari'[\s\S]{0,200}?trigger\('impactHeavy'[\s\S]{0,200}?trigger\('notificationSuccess'[\s\S]{0,80}?80\)"),
    ("fx-kusanma-merdiven", "src/sk/fx/fx.ts",
     r"const KUSANMA[^=]*= \{\s*STANDARD: \['equip', 'medium'\],\s*PARAGON: \['equipParagon', 'heavy'\],"
     r"\s*ANCIENT: \['equipAncient', 'heavy'\],\s*PRIMAL_ANCIENT: \['equipPrimal', 'heavy'\],[\s\S]*?"
     r"kusanma: \(tier: EsyaKademesi, itemCode\?: string \| null\) => \{\s*const \[s, h\] = KUSANMA\[tier\];\s*sesCal\('eylem', s, h\);"),
    ("fx-kusanma-gecikmeler", "src/sk/fx/fx.ts",
     r"tier === 'ANCIENT'\) sonra\(150, 'success'\)[\s\S]{0,200}?tier === 'PRIMAL_ANCIENT'\) \{\s*sonra\(120, 'success'\);\s*sonra\(260, 'heavy'\);"),
    ("fx-kusanma-kimlik", "src/sk/fx/fx.ts",
     r"KIMLIK_KODLARI\.has\(itemCode\)[\s\S]{0,300}?tier === 'ANCIENT'\) sonra\(400, 'light'\)[\s\S]{0,200}?tier === 'PRIMAL_ANCIENT'\) sonra\(750, 'success'\)"),
    ("lfa-hook-kusan", "src/hook/LFA/lfa.hook.ts",
     r"fx\.kusanma\(kademeBilgisi\(girdi\.level \?\? 0\)\.tier, girdi\.itemCode\);\s*fx\.his\('agirBasari'\);"),
    ("lfa-hook-govde-temiz", "src/hook/LFA/lfa.hook.ts", r"mutationFn: \(\{ userItemId, slot \}: EsyaKusanma\) =>\s*equipItem\(uid!, \{ userItemId, slot, gameSlug: 'lfa' \}\)"),
    ("lfa-hook-cikar", "src/hook/LFA/lfa.hook.ts", r"fx\.eylem\('unequip', 'rigid'\);"),
    ("lfa-yuk-kusan-veri", "src/components/Sheet/LoadoutBody.tsx", r"level: item\.level, itemCode: item\.itemCode"),
    ("lfa-ekran-kusan-veri", "src/screens/LFAScreen/index.tsx", r"level: \w+\.level, itemCode: \w+\.itemCode"),
    ("lfa-donanim-kusan-veri", "src/screens/LfaEquipmentScreen/index.tsx", r"level: item\.level, itemCode: item\.itemCode"),
    ("lfa-yuk-basis-yalniz-kusan", "src/components/Sheet/LoadoutBody.tsx",
     r"if \(isEquipped\) \{(\s*//[^\n]*)*\s*onUnequip\(item\.equippedSlot!\);\s*\} else \{\s*fx\.his\('light'\);"),
    # StreakHub nabzı: iOS onChange — boş → değer çalar, açılıştaki hazır değer çalmaz
    ("streakhub-nabiz-ilk-okuma", "src/sk/ekranlar/ilerleme/StreakHubEkrani.tsx",
     r"const onceki = useRef\(ham\);[\s\S]{0,200}?if \(ham !== undefined && ham > 0 && onceki\.current !== ham\) \{\s*his\('medium'\);"),
    # geri bildirimin dalları
    ("bildirim-anahtar-izinli-success", "src/sk/ekranlar/ayarlar/BildirimAyarlari.tsx",
     r"if \(izin === 'izinli'\) \{\s*pushAyarla\(true\);\s*his\('success'\);"),
    ("bildirim-primer-izinli-success", "src/sk/ekranlar/ayarlar/BildirimAyarlari.tsx",
     r"if \(d === 'izinli'\) \{[\s\S]{0,300}?pushAyarla\(true\);\s*his\('success'\);"),
    ("bildirim-anahtarlar-haptiksiz", "src/sk/ekranlar/ayarlar/BildirimAyarlari.tsx", r"(hisAcik=\{null\}[\s\S]*){4}"),
    ("anahtar-satiri-his-prop", "src/sk/ekranlar/ayarlar/bilesenler.tsx", r"if \(v && hisAcik\) his\(hisAcik\);"),
    ("sessiz-dugme-his-prop", "src/sk/uyanis/ekran/parcalar.tsx", r"if \(hisTuru\) fx\.his\(hisTuru\);"),
    ("strike-rovans-medium", "src/sk/uyanis/ekran/Strike.tsx", r"hisTuru=\"medium\""),
    ("misafir-hesap-secim", "src/sk/uyanis/esik/SkMisafir.tsx", r"hisTuru=\"secim\""),
    ("sessiz-geri-iptal-haptiksiz", "src/sk/uyanis/esik/SkMisafir.tsx", r"hisTuru=\{null\}"),
    ("iz-belge-iptal-haptiksiz", "src/sk/uyanis/iz/SkIzBolumu.tsx", r"hisTuru=\{null\}"),
    ("baglanti-iptal-haptiksiz", "src/sk/uyanis/ekran/Baglanti.tsx", r"hisTuru=\{null\}"),
    ("tally-cek-haptiksiz", "src/sk/ekranlar/ilerleme/TallySeridi.tsx", r"testID=\{`tally-cek-\$\{d\.sira\}`\}\s*hisTuru=\{null\}"),
    ("mdugme-his-prop", "src/sk/ekranlar/magaza/bilesenler.tsx", r"his\(hisTuru\);\s*onPress\(\);"),
    ("gunluk-tahsil-red", "src/sk/ekranlar/ilerleme/durum.ts", r"\} else \{\s*fx\.sistem\('dismiss', 'light'\);"),
    ("order-hero-oturumda-bir", "src/sk/ekranlar/lonca/orders/parcalar.tsx",
     r"if \(!benimOrder \|\| !doktrin\(benimOrder\) \|\| heroSelamlandi\) return;\s*heroSelamlandi = true;\s*his\('light'\);"),
    ("order-zafer-heavy", "src/sk/ekranlar/lonca/orders/parcalar.tsx", r"useEffect\(\(\) => \{\s*his\('heavy'\);[^}]*\}, \[\]\);"),
    ("emir-doldu-success", "src/screens/CreateOrderScreen/hooks/useCreateOrder.ts",
     r"didSubmitRef\.current = false;\s*fx\.his\('success'\);( //[^\n]*)?\s*goBack\(\);"),
    ("emir-hata-uyari", "src/screens/CreateOrderScreen/hooks/useCreateOrder.ts", r"\(error: AppError\) => \{\s*fx\.his\('uyari'\);"),
]
YOK_L = [
    ("streakhub-ilk-okumayi-atlama", "src/sk/ekranlar/ilerleme/StreakHubEkrani.tsx", r"onceki\.current !== undefined &&"),
    ("onegetsu-800ms", IL, r"setInterval\(\(\) => \{\s*fx\.his"),
    ("titresim-deseni", "src/screens/CreateOrderScreen/hooks/useCreateOrder.ts", r"fx\.titresim\("),
]

# T — tür envanteri: `src` altında HER haptik çağrısı (tür başına, dosya başına) onaylı.
# Tür: argümansız `his()` = light · açık tür · `fx.eylem/sistem(ses, tür)` · `hisTuru="x"` · `his: 'x'`
# · `fx.titresim` = desen · `fx.kusanma` = kuşanma merdiveni · değişkenle çağrı = dinamik.
TUR_ADI = r"'(light|medium|heavy|success|uyari|secim|rigid|soft|hata|agirBasari)'"
TUR_DESENI = [
    (re.compile(r"(?<![\w.])his\(\s*\)"), lambda m: "light"),
    (re.compile(r"(?<![\w.])his\(" + TUR_ADI + r"\)"), lambda m: m.group(1)),
    (re.compile(r"(?<![\w.])his\((?!['\s)])[^)]*\)"), lambda m: "dinamik"),
    (re.compile(r"fx\.his\(\s*\)"), lambda m: "light"),
    (re.compile(r"fx\.his\(" + TUR_ADI + r"\)"), lambda m: m.group(1)),
    (re.compile(r"fx\.his\((?!['\s)])[^)]*\)"), lambda m: "dinamik"),
    (re.compile(r"paketHissi\(" + TUR_ADI + r"\)"), lambda m: m.group(1)),
    (re.compile(r"paketHissi\((?!['\s)])[^)]*\)"), lambda m: "dinamik"),
    (re.compile(r"fx\.(?:eylem|sistem)\([^,()]+,\s*" + TUR_ADI + r"\)"), lambda m: m.group(1)),
    (re.compile(r"fx\.titresim\("), lambda m: "desen"),
    (re.compile(r"fx\.kusanma\("), lambda m: "kusanma"),
    (re.compile(r"hisTuru=\"(\w+)\""), lambda m: m.group(1)),
    (re.compile(r"\bhis: " + TUR_ADI), lambda m: m.group(1)),
]
TUM_DISI = ("src/sk/fx/fx.ts", "src/sk/kabuk/his.ts")  # tanım yerleri

TUM = {
    "src/sk/lfa/oyun/AksiyonRayi.tsx": {"heavy": 2, "medium": 1, "success": 1},
    "src/sk/lfa/oyun/DokunmaYuzeyi.tsx": {"heavy": 1, "medium": 1},
    "src/sk/lfa/oyun/kaplama/PatlamaKatmani.tsx": {"dinamik": 1},
    "src/sk/lfa/oyun/kaplama/OmegatsuSonucu.tsx": {"dinamik": 1, "light": 3, "secim": 1, "success": 1},  # Blok 568 sonuç: `kutlamaHaptigi` merdiveni (dinamik) · kolon tıkları + kapanış .light · MUGETSU .successPop  # Blok 569 drop host: 0,18 `.combo`+`.selectionChange` · `onDismiss` `.dismiss`+`.light` (LFAOmegatsuResultHost)
    "src/sk/lfa/oyun/kaplama/EsyaDususu.tsx": {"dinamik": 3, "light": 2},  # Blok 569 ItemDropPopup: `acilisHaptigi` (kart + toast) ve `dikisHaptigi` merdivenleri (dinamik) · `dismissNow` `.light` (kart + toast)
    "src/sk/lfa/oyun/kaplama/drop.ts": {"heavy": 3, "secim": 1, "success": 3},  # Blok 569 `acilisHaptigi` tablosu — ItemDropPopup startAnimation: basic `.selectionChange` · normal/paragon `.successPop` · ancient `.heavy` + 1,2 `.successPop` · primal `.heavy` + 0,7 `.heavy` + 1,4 `.successPop`
    "src/sk/lfa/oyun/kaplama/sonuc.ts": {"heavy": 3, "light": 2, "medium": 1, "secim": 1, "success": 3},  # Blok 568 `kutlamaHaptigi` tablosu — LFAOmegatsuResultHost playTierCelebration + 0,50 selectionChange / 0,85 light  # Blok 568 kademe ilanı `fx.his(ilan.his)` — tür `kademeIlani` (patlama.ts: success · heavy · medium; TierAnnouncerWatcher)
    "src/sk/lfa/oyun/LentoSeridi.tsx": {"light": 1},
    "src/sk/lfa/oyun/kaplama/Toren.tsx": {"medium": 1},  # D4-6 Dōjō ritüeli  # Blok 563 📖 el kitabı (iOS RDLInfoButton hapticFeedback())
    "src/components/LFA/OnegetsuIndicator.tsx": {"heavy": 2, "light": 1},
    "src/components/LFAGame/OverloadButton.tsx": {"light": 1, "success": 1},
    "src/components/LFAGame/TheCore.tsx": {"light": 1},
    "src/components/LFAGame/UpgradeModal.tsx": {"success": 1, "uyari": 1},
    "src/components/Sheet/LoadoutBody.tsx": {"light": 1},
    "src/components/Sheet/UpgradeBody.tsx": {"success": 1, "uyari": 1},
    "src/hook/LFA/lfa.hook.ts": {"agirBasari": 1, "kusanma": 1, "rigid": 1},
    "src/hook/tycoon/tycoon.hook.ts": {"success": 1},  # iOS TycoonViewModel claimed: play(.success, haptic: .successPop); hata haptiksiz (RN Blok 340)
    "src/hook/iap/odemeMerkezi.ts": {"success": 1, "uyari": 3},
    "src/hook/iap/useIAPController.ts": {"uyari": 4},
    "src/screens/ActivityScreen/components/GunlukDonusKarti/index.tsx": {"light": 1},  # iOS DailyReturnActivityCard hapticFeedback() (Blok 100)
    "src/screens/ActivityScreen/components/KahramanKarti/index.tsx": {"light": 2},  # iOS CharacterHeroCard her dokunuş: hapticFeedback() + playEnhanced(.tab, haptic: .light) (Blok 144)
    "src/screens/ActivityScreen/components/TrueMindKarti/index.tsx": {"light": 1},  # iOS TrueMindCard ATTACK SFXManager.play(.tap, haptic: .light) (Blok 147)
    "src/screens/ActivityScreen/components/EkipmanBolumu/index.tsx": {"light": 2},  # iOS LFAEquipmentSection yuva hapticFeedback() + LFABadgeSection soğuk satır hapticFeedback() (+ playEnhanced(.select), hapsiz) (Blok 147)
    "src/screens/ActivityScreen/components/EkstraKartlar/OrderVarligiKarti.tsx": {"light": 1},  # iOS OrderPresenceCard hapticFeedback() + playEnhanced(ActionSound.select) (Blok 158)
    "src/screens/ActivityScreen/components/EkstraKartlar/GunlukGorevKarti.tsx": {"light": 1},  # iOS ActivityExtrasNavSection Daily dokunuşu playEnhanced(.tab, haptic: .light) (Blok 158)
    "src/screens/ActivityScreen/components/EkstraKartlar/OyunModulleriKarti.tsx": {"light": 1},  # iOS GameModulesCard hapticFeedback() (Blok 158)
    "src/screens/ActivityScreen/components/QuestStrip/index.tsx": {"light": 2, "secim": 1},
    "src/screens/CreateOrderScreen/components/OrderTypeToggle.tsx": {"light": 1},
    "src/screens/CreateOrderScreen/components/SideToggle.tsx": {"medium": 2},
    "src/screens/CreateOrderScreen/hooks/useCreateOrder.ts": {"light": 1, "success": 1, "uyari": 1},
    "src/screens/MarketScreen/Action/index.tsx": {"desen": 1},  # ölü yüzey (MarketScreen hiçbir rotada yok) — dokunulmadı
    "src/screens/Profiles/SettingsScreen/components/FeedbackSection.tsx": {"light": 1, "success": 1},
    "src/sk/bilgi/SkBilgiDugmesi.tsx": {"light": 1},
    "src/sk/bilgi/SkBilgiSayfasi.tsx": {"light": 1},
    "src/sk/cuzdan/SkCuzdanHareketleri.tsx": {"light": 1},  # iOS 363 SKUyanisCuzdanHareketleri emptyState kapısı SFXManager.shared.haptic(.light) (RN Blok 364 L2)
    "src/sk/ekran/ekranlar/SkItemTerminal.tsx": {"light": 2},
    "src/sk/ekranlar/ayarlar/BildirimAyarlari.tsx": {"hata": 2, "light": 1, "medium": 1, "secim": 1, "success": 2},
    "src/sk/ekranlar/ayarlar/GrafikAyarlari.tsx": {"secim": 2},
    "src/sk/ekranlar/ayarlar/Istatistik.tsx": {"secim": 1},
    "src/sk/ekranlar/ayarlar/SifreGuncelle.tsx": {"light": 1, "success": 1},
    "src/sk/ekranlar/ayarlar/bilesenler.tsx": {"dinamik": 2},
    "src/sk/ekranlar/defterler/dolap/DolapEkrani.tsx": {"light": 1},
    "src/sk/ekranlar/defterler/gunDefteri/GunDefteriEkrani.tsx": {"light": 1},
    "src/sk/ekranlar/defterler/gunDefteri/WhatRemainsSerit.tsx": {"light": 1},
    "src/sk/ekranlar/defterler/kanit/KanitEkrani.tsx": {"light": 1},
    "src/sk/ekranlar/defterler/kayitSalonu/KayitSalonuEkrani.tsx": {"light": 1},
    "src/sk/ekranlar/defterler/sicil/SicilDetayPerdesi.tsx": {"light": 2},
    "src/sk/ekranlar/defterler/sicil/SicilKaidesi.tsx": {"light": 2},
    "src/sk/ekranlar/ilerleme/GunlukGorevEkrani.tsx": {"medium": 1},
    # Blok 519 · Train — iOS origin/sk 541e291f `SK/Train/*` birebir (successPop → success · warning → uyari · selectionChange → secim)
    "src/sk/ekranlar/train/TrainKoku.tsx": {"light": 3},  # SKTrainKoku cipeGit · pratikTusu · yardimSatiri hapticFeedback(.light)
    "src/sk/ekranlar/train/DersListesi.tsx": {"light": 1},
    "src/sk/ekranlar/train/bilesen.tsx": {"light": 1},  # R-A şeridin okuma düşüşü satırı (SKTurDurumu yenidenSor: SKTrainRolSunum.cal(.karar) = playEnhanced(.action, haptic: .light))  # SKDersListesi süzgeç SFXManager.haptic(.light)
    "src/sk/ekranlar/train/DersOynatici.tsx": {"light": 2, "medium": 1, "success": 1, "uyari": 2},  # action .light · tradeOpen .medium · win .successPop · loss/error .warning · dismiss .light
    "src/sk/ekranlar/train/kalip/KalipSinyal.tsx": {"light": 1, "medium": 1, "secim": 2, "success": 1},  # kaçırma dismiss .light · giriş action .medium · kesme .selectionChange · kabul tradeOpen .successPop
    "src/sk/ekranlar/train/kalip/KalipBolge.tsx": {"light": 1, "medium": 1, "success": 1, "uyari": 1},
    "src/sk/ekranlar/train/kalip/KalipRejim.tsx": {"light": 1, "success": 1, "uyari": 1},  # R-8 · iOS SKKalipRejim.cal → SKTrainRolSunum.cal: doğru okuma win .successPop · yanlış loss .warning · void/ret dismiss .light
    "src/sk/ekranlar/train/kalip/KalipIkili.tsx": {"light": 1, "success": 1, "uyari": 1},  # R-10 · iOS SKKalipIkili.olaylariSoyle: isabet win .successPop · ıska loss .warning · VOID dismiss .light
    "src/sk/ekranlar/train/kalip/DefterMerdiveni.tsx": {"light": 2},  # R-6 · iOS SKDefterMerdiveni dokunuşu + SKTahminSutunu ▲▼ SFXManager.haptic(.light)  # R-4 · SKKalipBolge.cal: değdi tradeOpen .medium · tuttu win .successPop · kırıldı loss .warning · tepkisiz/sınanmadı/void dismiss .light
    "src/sk/ekranlar/train/parcalar/SkSecimCipi.tsx": {"light": 1},  # R-F · iOS SKSecimCipi SFXManager.haptic(.light)
    "src/sk/ekranlar/train/parcalar/SkSegmentSecici.tsx": {"light": 1},  # R-F · iOS SKSegmentSecici haptic(.light)
    "src/sk/ekranlar/train/parcalar/SkKaydirici.tsx": {"light": 2, "secim": 1},  # R-F · iOS SKKaldiracKaydirici surukle + dokun haptic(.light) · katTusu haptic(.selectionChange)
    "src/sk/ekranlar/train/parcalar/SkIkiDokunusTusu.tsx": {"light": 1},  # R-F · iOS SKPiyasaIkincilTus haptic(.light) (P06/P14 LEAVE CAMPAIGN)
    "src/sk/ekranlar/train/kalip/tpSlTur/P12Parcalar.tsx": {"light": 1},  # R-12 · iOS SKP12KararCifti ŞİMDİ KAPAT / TUT basışı SKTrainRolSunum.cal(.karar) = playEnhanced(.action, haptic: .light) — tek `ortak` görünümü, iki tuş
    "src/sk/ekranlar/ilerleme/LfaModSecici.tsx": {"secim": 1},
    "src/sk/ekranlar/ilerleme/OdullerEkrani.tsx": {"secim": 1},
    "src/sk/ekranlar/ilerleme/SkStreakEkrani.tsx": {"light": 6, "medium": 1},
    "src/sk/ekranlar/ilerleme/StreakHubEkrani.tsx": {"medium": 1},
    "src/sk/ekranlar/ilerleme/durum.ts": {"light": 1, "uyari": 1},
    "src/sk/ekranlar/ilerleme/ortak.tsx": {"dinamik": 1, "heavy": 1, "success": 1},
    "src/sk/ekranlar/lonca/clash/ClashLobiEkrani.tsx": {"light": 1, "success": 1},
    "src/sk/ekranlar/lonca/clash/ClashMacEkrani.tsx": {"light": 4},
    "src/sk/ekranlar/lonca/orders/parcalar.tsx": {"heavy": 1, "light": 2},
    "src/sk/ekranlar/lonca/orders/useOrders.ts": {"light": 1},
    "src/sk/ekranlar/lonca/ortakDugme.tsx": {"light": 1},
    "src/sk/ekranlar/magaza/AbonelikDurumuEkrani.tsx": {"medium": 2, "secim": 1},
    "src/sk/ekranlar/magaza/AbonelikSekmesi.tsx": {"light": 1},
    "src/sk/ekranlar/magaza/GoldSekmesi.tsx": {"light": 1},
    "src/sk/ekranlar/magaza/MagazaEkrani.tsx": {"light": 5},
    "src/sk/ekranlar/magaza/bilesenler.tsx": {"dinamik": 1},
    "src/sk/ekranlar/rehber/LfaModBasligi.tsx": {"light": 1, "secim": 1},
    "src/sk/ekranlar/rehber/LfaRehberi.tsx": {"light": 1, "secim": 1},
    "src/sk/ekranlar/rehber/Onboarding.tsx": {"light": 1, "success": 1},
    "src/sk/ekranlar/rehber/RehberHub.tsx": {"light": 1},
    "src/sk/ekranlar/rehber/bilesenler.tsx": {"light": 1},
    "src/sk/ekranlar/salon/DojoEviEkrani.tsx": {"light": 1, "secim": 2},
    "src/sk/ekranlar/salon/DojoKapisiEkrani.tsx": {"light": 2},
    "src/sk/ekranlar/salon/DovusSahnesi.tsx": {"dinamik": 2, "light": 3, "medium": 1, "secim": 1, "soft": 1},
    "src/sk/ekranlar/salon/DurusOdasiEkrani.tsx": {"light": 1, "success": 1},
    "src/sk/ekranlar/salon/OyunSalonuEkrani.tsx": {"light": 2},
    "src/sk/ekranlar/salon/VitrinEkrani.tsx": {"light": 2, "secim": 1, "success": 1},
    "src/sk/ekranlar/sefer/bilesen.tsx": {"dinamik": 1},
    "src/sk/ekranlar/sezon/EtkinlikDetayEkrani.tsx": {"light": 1},
    "src/sk/ekranlar/sezon/EtkinlikTakvimiEkrani.tsx": {"light": 2},
    "src/sk/ekranlar/sezon/HighwayPassEkrani.tsx": {"light": 4, "uyari": 1},  # + misafir kartı (iOS guestRewardNotice hapticFeedback(), Blok 94)
    "src/sk/ekranlar/sezon/PaketRafi.tsx": {"light": 1, "uyari": 1},
    "src/sk/ekranlar/sezon/depo.ts": {"heavy": 4, "uyari": 1},
    "src/sk/ekranlar/sezon/detay.ts": {"uyari": 1},
    "src/sk/ekranlar/sezon/parcalar.tsx": {"dinamik": 1, "light": 1},
    "src/sk/ekranlar/sosyal/DmGelenKutusuEkrani.tsx": {"light": 1},
    "src/sk/ekranlar/sosyal/parcalar.tsx": {"light": 5},
    "src/sk/ekranlar/gunlukDonus/GunlukDonusSahnesi.tsx": {"light": 3},  # iOS DailyReturnSceneHost errorCard Tekrar Dene hapticFeedback() (CLAIM ortak Bas, Blok 100) · Blok 115: HighwayPassProximityNudge tap + CONTINUE/BACK TO THE MAT `playEnhanced(.step, haptic: .light)` (SceneHost:527/533; dönüş Bas hisTuru null — çift his yok)
    "src/sk/hesap/SkOdulDuvari.tsx": {"light": 1},  # iOS SKOdulDuvari hapticFeedback() — daily_challenge ×2 (Blok 97)
    "src/sk/kabuk/SkAltNavigator.tsx": {"dinamik": 1, "light": 1, "secim": 1},
    "src/sk/kabuk/SkCekmece.tsx": {"light": 1},
    "src/sk/kabuk/SkKabukAnahtari.tsx": {"light": 1},
    "src/sk/kabuk/SkRaySatiri.tsx": {"light": 2, "uyari": 1},
    "src/sk/kabuk/SkUstBar.tsx": {"light": 7},
    "src/sk/kabuk/SkYeniKabukKarti.tsx": {"light": 1},
    "src/sk/paket/SkPaketKarti.tsx": {"light": 1, "medium": 2},
    "src/sk/paket/SkPaketSonucu.tsx": {"light": 3},
    "src/sk/paket/SkPaketlerKoku.tsx": {"light": 2},
    "src/sk/paket/SkSandik.tsx": {"dinamik": 1, "medium": 1},
    "src/sk/paket/ortak.tsx": {"dinamik": 1},
    "src/sk/piyasa/LaunchKartlari.tsx": {"secim": 2, "success": 3},
    "src/sk/piyasa/ManipKartlari.tsx": {"light": 1, "medium": 1, "secim": 1},
    "src/sk/piyasa/parcalar.tsx": {"light": 2, "medium": 1},
    "src/sk/terminal/SkIslemGecmisi.tsx": {"light": 1},
    "src/sk/terminal/SkPazarListesi.tsx": {"light": 1},
    "src/sk/terminal/SkPozisyonPaneli.tsx": {"light": 1},
    "src/sk/terminal/bilesen/SkAksiyonTusu.tsx": {"medium": 1},
    "src/sk/terminal/bilesen/SkTerminalBilgi.tsx": {"light": 1},
    "src/sk/terminal/bilesen/temel.tsx": {"light": 1},
    "src/sk/deneme/SkDenemeToreni.tsx": {"light": 1, "medium": 1},  # Blok 279: birincil medium · ikincil light (iOS T5 SKDenemeDugmesi)
    "src/sk/uyanis/ekran/Arcade.tsx": {"light": 1},
    "src/sk/uyanis/ekran/Baglanti.tsx": {"light": 1, "medium": 2},
    "src/sk/uyanis/ekran/Strike.tsx": {"light": 1, "medium": 1},
    "src/sk/uyanis/ekran/parcalar.tsx": {"dinamik": 1, "medium": 1},
    "src/sk/uyanis/esik/SkEsik.tsx": {"light": 4},
    "src/sk/uyanis/esik/SkMisafir.tsx": {"light": 1, "secim": 1},
    "src/sk/uyanis/iz/SkIzBolumu.tsx": {"light": 3},
    "src/sk/uyanis/yasal/YasalUyariKatmani.tsx": {"success": 1},
    "src/store/gunlukDonusStore.ts": {"heavy": 3, "light": 3, "medium": 1, "success": 2, "uyari": 1},  # iOS DailyReturnViewModel: sunum login+light · kapanış light · alreadyClaimed step+light · hata error+warning · playClaimCeremony successPop + 28 (primal heavy · successPop · heavy) · 21 ancient heavy · 7/14 paragon medium (Blok 100)
    "src/store/questStore.ts": {"success": 1, "uyari": 1},
    "src/store/skIlerlemeStore.ts": {"medium": 1},
}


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
    for _, yol, _ in IOS + IOS_L + [(a, y, d) for a, y, d in IOS_YOK]:
        if yol not in onbellek:
            onbellek[yol] = ios(yol)
    if not all(onbellek.values()):
        eksik = [y for y, v in onbellek.items() if not v]
        bitir(OLCULEMEDI, f"{AD}: iOS {IOS_REF} okunamadı ({IOS_KOK}: {', '.join(eksik)}) — ölçülemedi")
    for ad, yol, desen in IOS:
        kural(re.search(desen, onbellek[yol]) is not None, f"K-iOS-{ad}", yol.split("/")[-1])
    for ad, yol, desen in IOS_L:
        kural(re.search(desen, onbellek[yol]) is not None, f"K-iOS-L-{ad}", yol.split("/")[-1])
    for ad, yol, bas in IOS_YOK:
        g = govde(onbellek[yol], bas)
        kural(g is not None and "haptic" not in g.lower(), f"K-iOS-{ad}", yol.split("/")[-1])

    # R — RN rolü
    for ad, yol, desen in R:
        kural(re.search(desen, kod(oku(yol))) is not None, f"R-{ad}", yol)
    for ad, yol, desen in YOK:
        kural(re.search(desen, kod(oku(yol))) is None, f"R-{ad}", yol)
    for ad, yol, desen in R_L:
        kural(re.search(desen, kod(oku(yol))) is not None, f"R-L-{ad}", yol)
    for ad, yol, desen in YOK_L:
        kural(re.search(desen, kod(oku(yol))) is None, f"R-L-{ad}", yol)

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

    # T — tür envanteri
    turler = {}
    for kok, _, dosyalar in os.walk(os.path.join(KOK, "src")):
        for ad in dosyalar:
            if not ad.endswith((".ts", ".tsx")):
                continue
            yol = os.path.relpath(os.path.join(kok, ad), KOK)
            if "__tests__" in yol or yol in TUM_DISI:
                continue
            for s in kod(oku(yol)).splitlines():
                for rx, tur in TUR_DESENI:
                    for m in rx.finditer(s):
                        sayac = turler.setdefault(yol, {})
                        sayac[tur(m)] = sayac.get(tur(m), 0) + 1
    for yol in sorted(set(turler) | set(TUM)):
        bulunan_t, onayli_t = turler.get(yol, {}), TUM.get(yol, {})
        if bulunan_t != onayli_t:
            fark = ", ".join(f"{t} {bulunan_t.get(t, 0)}≠{onayli_t.get(t, 0)}"
                             for t in sorted(set(bulunan_t) | set(onayli_t)) if bulunan_t.get(t, 0) != onayli_t.get(t, 0))
            hatalar.append(f"T-dogrulanmamis-tur ({fark}) · {yol}")

    if hatalar:
        for h in hatalar:
            print(f"  🔴 {h}")
        bitir(KIRMIZI, f"{AD}: {len(hatalar)} kural kırmızı")
    bitir(YESIL, f"{AD}: haptik rolleri iOS {IOS_REF} birebir (medium {sum(ONAYLI.values())} onaylı · "
                 f"{len(IOS) + len(IOS_L) + len(IOS_YOK)} iOS kaynak kuralı · {len(R) + len(YOK) + len(R_L) + len(YOK_L)} RN rol kuralı · "
                 f"{sum(sum(v.values()) for v in TUM.values())} haptik / {len(TUM)} dosya tür envanteri)")


if __name__ == "__main__":
    main()
