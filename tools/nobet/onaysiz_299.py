"""Blok 299 eki (KARAR 105 e · Denetim 33 `DENETIM-TR-ONAY-33-IOS-2026-10-15` §E-1) onaysız TR satırları — rehber
tablosunda bitişik «RefineMaster» → «Refine Master» (iOS 296 sözü bayt bayt; `tools/dil-ustune.mjs` iOS'tan önce
uygular). Onay başka göz (KARAR 81 c): satırı defterden silerken bu kümeden de AYNI commit'te çıkarır.
Biçim `dosya:anahtar` (rehber iOS'tan üretilir).
"""
_R = "src/sk/ekranlar/rehber/dil/tr.json:"
# Onay 31 (2026-10-15, DENETIM-TR-ONAY-31-RN-2026-10-15, başka göz): 5/5 ONAY (iOS 296 57e731e9 bayt bayt) → küme boş.
BEKLENEN_299 = frozenset()
