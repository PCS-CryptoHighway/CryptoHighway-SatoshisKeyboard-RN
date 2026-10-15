"""Blok 255 (KARAR 94 eşya · 95 al ve sat · 96 feda) onaysız TR satırları — metni Blok 250 denetimi
(DENETIM-ESYA-ISLEM-YUZEY-2026-10-15 §A-2 · §B · §C) önerdi, Blok 255 tabloya yazdı; onay başka göz (KARAR 81 c).
Onay satırı defterden silerken bu kümeden de AYNI commit'te çıkarır. Biçim: `anahtar` (locales/tr.json) ya da
`dosya:anahtar` (SK katalogu; bu satırlar iOS'tan üretilir, `tools/dil-ustune.mjs` iOS'tan önce uygular).
`walletScreen.ownedItems` Blok 233 kümesinde de durur (233'ün "Ögelerin" metni üstüne tek yazım).
"""
_R = "src/sk/ekranlar/rehber/dil/tr.json:"
BEKLENEN_255 = frozenset({
    "walletScreen.ownedItems",
    "walletScreen.noItems",
    "lfa.loadout.loadingItems",
    "lfa.loadout.noItems",
    "lfa.loadout.noItemsHint",
    "lfa.equipment.equippedItems",
    "lfa.equipment.setItems",
    "lfa.equipment.notOwnedDescription",
    "lfa.classic.itemsTitle",
    "lfa.classic.info.slotsTitle",
    "lfa.classic.info.slotsBody",
    "lfa.classic.info.goalBody",
    "lfa.laser.info.loadoutTitle",
    "lfa.laser.info.loadoutBody",
    "lfa.laser.info.storeBody",
    "lfa.mini.info.cpsBody",
    "lfa.mini.info.claimBody",
    "caravan.header.subtitle",
    "caravan.tab.items",
    "caravan.empty",
    "lockScreen.modules.nfts",
    # Blok 255 eki (onay 11 §L): defter dışı aynı rol — "öge" 7 · "trade yap" 2; metni 255 yazdı (denetimde yok)
    "onboarding.description1",
    "item.empty.title",
    "terminal.sheet.purchaseSuccess",
    "terminal.sheet.insufficientFundsPrice",
    "openMerchant.errors.unknown",
    "caravan.searchItems",
    "profileScreen.sales.empty_state",
    "profileScreen.inventory.empty",
    "walletScreen.barbell.learnBody",
    "src/sk/ekranlar/salon/dil/tr.json:identity.piecesHeld",
    "src/sk/ekranlar/defterler/dil/tr.json:proving.correction.rate",
    _R + "forge.tut.fail.burned.title",
    _R + "forge.tut.hero.desc",
    _R + "forge.tut.path.math.desc",
    _R + "forge.tut.rate.sacrifice.title",
    _R + "forge.tut.rate.sacrifice.desc",
    _R + "tier.tut.ancient.desc",
    _R + "tier.tut.rule.ancient.desc",
    _R + "subsTut.premium.note",
})
