"""Blok 255 (KARAR 94 eşya · 95 al ve sat · 96 feda) onaysız TR satırları — metni Blok 250 denetimi
(DENETIM-ESYA-ISLEM-YUZEY-2026-10-15 §A-2 · §B · §C) önerdi, Blok 255 tabloya yazdı; onay başka göz (KARAR 81 c).
Onay satırı defterden silerken bu kümeden de AYNI commit'te çıkarır. Biçim: `anahtar` (locales/tr.json) ya da
`dosya:anahtar` (SK katalogu; bu satırlar iOS'tan üretilir, `tools/dil-ustune.mjs` iOS'tan önce uygular).
`walletScreen.ownedItems` Blok 233 kümesinde de durur (233'ün "Ögelerin" metni üstüne tek yazım).
"""
_R = "src/sk/ekranlar/rehber/dil/tr.json:"
BEKLENEN_255 = frozenset({
    # Blok 255 eki (onay 11 §L): defter dışı aynı rol — "öge" 7 · "trade yap" 2; metni 255 yazdı (denetimde yok)
    "caravan.searchItems",
    "profileScreen.sales.empty_state",
    # Blok 255 eki 3 (onay 12 §L "..." deseni): aynı rol, üç nokta → tek karakter "…"; yazan 255 → onay başka göz
    "common.searchPlaceholder",
    "common.network.description",
    "common.network.reconnecting",
    "common.loading",
    "forgotPasswordFlow.otp.verifying",
    "registration.otp.verifying",
    "registration.name.placeholder",
    "terminalPro.loadingOrderBook",
    "terminalPro.searchPairs",
    "action.calculating",
    "caravan.ad.loading",
    "iap.subs.sheet.checking",
    "iap.subs.sheet.loadingPlans",
    "iap.subs.sheet.featureTerminalBody",  # aynı rol: "trading ve bid işlemleri" → işlem · teklif
    # Blok 255 eki 4 (onay 15 §B · §L): emir defteri etiketi Bid/Ask → Alış/Satış; yazan 255 → onay 16 başka göz
    "terminalPro.bidShort",
    "terminalPro.askShort",
})
