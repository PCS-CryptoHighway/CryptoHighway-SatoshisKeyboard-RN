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
BEKLENEN_272 = frozenset({
    "lfa.items.CPS_MASTER.statLabel",  # ek 12 (onay 24 §D-2): «Maks. CPT Tavanı»
    # Blok 297 (KARAR 105 a · b): LFA Classic bilgi kartı başlıkları kodsuz + «Omegatsu Master» (EN = TR)
    "lfa.classic.info.fireTitle",
    "lfa.classic.info.ultimateTitle",
    "lfa.classic.info.cpsMasterTitle",
    "lfa.classic.info.mugetsuTitle",
    "lfa.items.MUGETSU_MASTER.name",
    "lfa.items.APS_MASTER.name",  # Blok 297 ek (Mimari 298 §3): CPS_MASTER = Server APS_MASTER
})
