"""Blok 272 (KARAR 98 dokun/vuruş · 99 düğme · 100 yuva · 102 iç ad 0) onaysız TR satırları — metni Denetim 270
(DENETIM-ROL-SOZU-2026-10-15 §A–§E) önerdi; §A satırlarını Blok 272 yazdı. Onay başka göz (KARAR 81 c).
Onay satırı defterden silerken bu kümeden de AYNI commit'te çıkarır. Biçim: `anahtar` (locales/tr.json) ya da
`dosya:anahtar` (rehber; iOS'tan üretilir, `tools/dil-ustune.mjs` iOS'tan önce uygular).
"""
_R = "src/sk/ekranlar/rehber/dil/tr.json:"
# Onay 19 (DENETIM-TR-ONAY-19-RN-2026-10-15): kalan 30 satır ONAY → küme boş.
# Onay 22 (DENETIM-TR-ONAY-22-RN-2026-10-15): ek 5'in 2 satırı ONAY → küme boş.
# Onay 23 (DENETIM-TR-ONAY-23-RN-2026-10-15): ek 7 rehber 2 + Blok 283 11 satır ONAY → küme boş.
BEKLENEN_272 = frozenset({
    # ek 10 (onay 23 §D-1): Reforge stat etiketi, iOS stat.* karşılığı yok
    "item_stats.refine_cap",
    "item_stats.leverage_multiplier",
    "item_stats.phase_multiplier_bonus",
})
