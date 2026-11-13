"""X151 (2026-11-13; Onay 278) onaysız TR satırları — açık kaynak lisansları sayfasının başlığı ve tek giriş
cümlesi. RN-yerli `locales` (Classic ayarlar «Gizlilik ve Politikalar» satırı + sayfa başlığı; SK çekmecesi
LICENSES satırından da aynı sayfa açılır). Lisans metinleri İngilizce kalır, defterde değildir. Onay başka göz
(KARAR 81 c): satırı defterden silerken bu kümeden de AYNI commit'te çıkarır.
"""
BEKLENEN_X151 = frozenset({
    "settingsScreen.legal.licenses",
    "openSourceLicenses.intro",
})
