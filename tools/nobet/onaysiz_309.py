"""Blok 309 (K3 · KARAR 106 · onay 30 D-3/D-4) onaysız TR satırları — LFA Classic/Mini bilgi kartı gövdeleri Server
künyesiyle (`kunye.katalog.ts › DAL_KAYDI`) hizalandı; «limit» → «tavan» (KARAR 57), «Fire eşyası» → «Fire Master eşyası»
(KARAR 105 e). Onay başka göz (KARAR 81 c): satırı defterden silerken bu kümeden de AYNI commit'te çıkarır.
"""
BEKLENEN_309 = frozenset({
    "lfa.classic.info.cpsMasterBody",
    "lfa.classic.info.fireBody",
    "lfa.classic.info.mugetsuBody",
    "lfa.mini.info.cpsBody",
})
