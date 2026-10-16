"""Blok 369 (onay 66 §D-1; KARAR-NOTU-369-UNVAN-2026-10-16 · KARAR 116 taslağı) onaysız TR satırları — kahraman unvanı
`src/sk/ekranlar/ilerleme/dil/tr.json` (iOS `sk-ios-unvan-369` 682fa4b0 baytı, `ilerleme/kaynak/cikar.mjs` ile üretildi).
Onay başka göz (KARAR 81 c): satırı defterden silerken bu kümeden ONAY_369'a AYNI commit'te taşır. Nöbet `unvan_369.py` U6.
"""
# Onay 70 (DENETIM-TR-ONAY-70-UNVAN-2026-10-16 §A, başka göz): 2/2 ONAY → defterden silindi, ONAY_369'a geçti.
BEKLENEN_369 = frozenset()
ONAY_369 = frozenset({
    "src/sk/ekranlar/ilerleme/dil/tr.json:hero.epithet.streak",
    "src/sk/ekranlar/ilerleme/dil/tr.json:hero.epithet.collector",
})
