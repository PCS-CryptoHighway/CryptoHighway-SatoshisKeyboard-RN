"""Blok 299 eki (KARAR 105 e · Denetim 33 `DENETIM-TR-ONAY-33-IOS-2026-10-15` §E-1) onaysız TR satırları — rehber
tablosunda bitişik «RefineMaster» → «Refine Master» (iOS 296 sözü bayt bayt; `tools/dil-ustune.mjs` iOS'tan önce
uygular). Onay başka göz (KARAR 81 c): satırı defterden silerken bu kümeden de AYNI commit'te çıkarır.
Biçim `dosya:anahtar` (rehber iOS'tan üretilir).
"""
_R = "src/sk/ekranlar/rehber/dil/tr.json:"
BEKLENEN_299 = frozenset({
    _R + "forge.tut.gate.desc",
    _R + "forge.tut.gate.row.title",
    _R + "forge.tut.gate.title",
    _R + "tier.tut.rule.refinemaster.desc",
    _R + "tier.tut.rule.refinemaster.title",
})
