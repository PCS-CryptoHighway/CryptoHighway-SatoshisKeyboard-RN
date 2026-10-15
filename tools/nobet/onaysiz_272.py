"""Blok 272 (KARAR 98 dokun/vuruş · 99 düğme · 100 yuva · 102 iç ad 0) onaysız TR satırları — metni Denetim 270
(DENETIM-ROL-SOZU-2026-10-15 §A–§E) önerdi; §A satırlarını Blok 272 yazdı. Onay başka göz (KARAR 81 c).
Onay satırı defterden silerken bu kümeden de AYNI commit'te çıkarır. Biçim: `anahtar` (locales/tr.json) ya da
`dosya:anahtar` (rehber; iOS'tan üretilir, `tools/dil-ustune.mjs` iOS'tan önce uygular).
"""
_R = "src/sk/ekranlar/rehber/dil/tr.json:"
# Onay 19 (DENETIM-TR-ONAY-19-RN-2026-10-15): kalan 30 satır ONAY → küme boş.
# Onay 22 (DENETIM-TR-ONAY-22-RN-2026-10-15): ek 5'in 2 satırı ONAY → küme boş.
BEKLENEN_272 = frozenset({
    # ek 7: iOS 266 aynası (KARAR 104 a)
    _R + "lfa.tut.forge.path.d",
    _R + "tier.tut.rule.paragon.desc",
    # Blok 283: RefinementScreen Türkçesi (iOS forge.* karşılığı harf uyarlamalı ya da yok; KARAR 102)
    "refinement.success",
    "refinement.successDesc",
    "refinement.failed",
    "refinement.errorDesc",
    "refinement.noItemsBackend",
    "refinement.loading",
    "refinement.level",
    "refinement.chance",
    "refinement.costUsd",
    "refinement.costGold",
    "item_stats.mugetsu_multiplier",
})
