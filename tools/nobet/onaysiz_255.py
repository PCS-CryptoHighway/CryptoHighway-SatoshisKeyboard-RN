"""Blok 255 (KARAR 94 eşya · 95 al ve sat · 96 feda) onaysız TR satırları — metni Blok 250 denetimi
(DENETIM-ESYA-ISLEM-YUZEY-2026-10-15 §A-2 · §B · §C) önerdi, Blok 255 tabloya yazdı; onay başka göz (KARAR 81 c).
Onay satırı defterden silerken bu kümeden de AYNI commit'te çıkarır. Biçim: `anahtar` (locales/tr.json) ya da
`dosya:anahtar` (SK katalogu; bu satırlar iOS'tan üretilir, `tools/dil-ustune.mjs` iOS'tan önce uygular).
`walletScreen.ownedItems` Blok 233 kümesinde de durur (233'ün "Ögelerin" metni üstüne tek yazım).
"""
_R = "src/sk/ekranlar/rehber/dil/tr.json:"
# Onay 16 (DENETIM-TR-ONAY-16-RN §L, Blok 275): son 3 satır ONAY → küme boş.
BEKLENEN_255 = frozenset()
