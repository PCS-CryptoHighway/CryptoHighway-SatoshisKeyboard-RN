"""Blok 272 (KARAR 98 dokun/vuruş · 99 düğme · 100 yuva · 102 iç ad 0) onaysız TR satırları — metni Denetim 270
(DENETIM-ROL-SOZU-2026-10-15 §A–§E) önerdi; §A satırlarını Blok 272 yazdı. Onay başka göz (KARAR 81 c).
Onay satırı defterden silerken bu kümeden de AYNI commit'te çıkarır. Biçim: `anahtar` (locales/tr.json) ya da
`dosya:anahtar` (rehber; iOS'tan üretilir, `tools/dil-ustune.mjs` iOS'tan önce uygular).
"""
_R = "src/sk/ekranlar/rehber/dil/tr.json:"
# Onay 19 (DENETIM-TR-ONAY-19-RN-2026-10-15): kalan 30 satır ONAY → küme boş.
# Onay 22 (DENETIM-TR-ONAY-22-RN-2026-10-15): ek 5'in 2 satırı ONAY → küme boş.
# Onay 23 (DENETIM-TR-ONAY-23-RN-2026-10-15): ek 7 rehber 2 + Blok 283 11 satır ONAY → küme boş.
# Onay 24 (DENETIM-TR-ONAY-24-RN-2026-10-15): ek 10 item_stats 3 satır ONAY → küme boş.
# Onay 30 (2026-10-15, DENETIM-TR-ONAY-30-RN-2026-10-15, başka göz): 6 ONAY → silindi; fireTitle DÜZELT «🔥 Fire Master» → kalır (onay 31).
# Onay 31 (2026-10-15, DENETIM-TR-ONAY-31-RN-2026-10-15, başka göz): fireTitle «🔥 Fire Master» ONAY → küme boş.
BEKLENEN_272 = frozenset()
