"""Blok 233 (SOR-S RN, KARAR 92) onaysız TR satırları — denetim DENETIM-SOR-S-RN-2026-10-15 §A §B §C §V §E
metnini Blok 230 (denetim) önerdi, Blok 233 tabloya yazdı; onay başka göz (KARAR 81 c). Onay satırı defterden
silerken bu kümeden de AYNI commit'te çıkarır. Biçim: `anahtar` (locales/tr.json) ya da `dosya:anahtar` (SK katalogu).
"""
BEKLENEN_233 = frozenset({
    "inventory.empty.description",
})
