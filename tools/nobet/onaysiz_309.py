"""Blok 309 (K3 · KARAR 106 · onay 30 D-3/D-4) onaysız TR satırları — LFA Classic/Mini bilgi kartı gövdeleri Server
künyesiyle (`kunye.katalog.ts › DAL_KAYDI`) hizalandı; «limit» → «tavan» (KARAR 57), «Fire eşyası» → «Fire Master eşyası»
(KARAR 105 e). Onay başka göz (KARAR 81 c): satırı defterden silerken bu kümeden de AYNI commit'te çıkarır.
"""
# Onay 35 (DENETIM-TR-ONAY-35-RN-2026-10-15, başka göz): cpsMasterBody ONAY → çıktı; 3 DÜZELT yeni metinle kalır (onay 36).
# Onay 36 (DENETIM-TR-ONAY-36-RN-2026-10-15, başka göz): 3/3 ONAY → küme boş.
BEKLENEN_309 = frozenset({
    "lfa.classic.info.cpsMasterBody",  # Blok 299 eki: Server 310 künye APS cümlesi (+%100 / APS, tavan)
})
