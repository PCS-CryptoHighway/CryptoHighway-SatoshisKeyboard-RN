"""Blok 272 (KARAR 98 dokun/vuruş · 99 düğme · 100 yuva · 102 iç ad 0) onaysız TR satırları — metni Denetim 270
(DENETIM-ROL-SOZU-2026-10-15 §A–§E) önerdi; §A satırlarını Blok 272 yazdı. Onay başka göz (KARAR 81 c).
Onay satırı defterden silerken bu kümeden de AYNI commit'te çıkarır. Biçim: `anahtar` (locales/tr.json) ya da
`dosya:anahtar` (rehber; iOS'tan üretilir, `tools/dil-ustune.mjs` iOS'tan önce uygular).
"""
_R = "src/sk/ekranlar/rehber/dil/tr.json:"
BEKLENEN_272 = frozenset({
    "lfa.screen.perClick",
    "lfa.screen.tap",
    "lfa.screen.slot",
    "lfa.mini.info.clickTitle",
    "lfa.mini.info.clickBody",
    "lfa.mini.info.claimBody",
    "lfa.mini.clicks",
    "lfa.mini.info.storeTitle",
    "lfa.mini.info.storeBody",
    "lfa.classic.info.storeTitle",
    "lfa.classic.info.storeBody",
    "lfa.laser.info.goalBody",
    "lfa.laser.info.tapTitle",
    "lfa.laser.info.tapBody",
    "lfa.laser.info.cpsBody",
    "lfa.laser.info.upgradeBody",
    "lfa.laser.info.cptLasersTitle",
    "lfa.laser.info.overloadBody",
    "lfa.laser.info.loadoutBody",
    "lfa.laser.info.storeTitle",
    "lfa.laser.info.storeBody",
    "lfa.upgrade.perTap",
    "lfa.loadout.slotN",
    "lfa.loadout.equippedCount",
    "lfa.items.ITM_104.description",
    "lfa.items.CPS_MASTER.description",
    "lfa.items.MUGETSU_MASTER.description",
    "lfa.items.MUGETSU_MASTER.statLabel",
    "lfa.items.statFire",
    "lfa.items.statMugetsu",
    "lfa.card.instantClick",
    "activity.showcaseSlot",
    "activity.instantComboDescription",
    "activity.lfaCard.click",
    "terminalPro.selectPair",  # ek: onay 15 §L D-3
    "iap.subs.sheet.featureTerminalTitle",  # ek: onay 15 §L D-4
    _R + "forge.tut.gate.desc",
    _R + "forge.tut.transparency.rate.desc",
    _R + "tier.tut.rule.max.desc",
    _R + "lfa.tut.chain.ulti.d",
    _R + "lfa.tut.chain.omeg.d",
    _R + "lfa.tut.flow.s2.d",
    _R + "lfa.tut.flow.s3.d",
})
