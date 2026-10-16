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

# Onay 70 §L L3 (orkestra KARARI; KARAR 57 d · 116 c): relic'e takılı TR ek — iOS `sk-ios-unvan-369` 2adcc493 baytı. Onay 71 okur.
# Onay 71 (DENETIM-TR-ONAY-71-RELIC-2026-10-16 §A, başka göz): 3/3 ONAY → defterden silindi, ONAY_369_L3'e geçti.
BEKLENEN_369_L3 = frozenset()
ONAY_369_L3 = frozenset({
    "src/sk/ekranlar/salon/dil/tr.json:dojo.worn.empty",
    "src/sk/ekranlar/ilerleme/dil/tr.json:a11y.relics.owned#one",
    "src/sk/ekranlar/ilerleme/dil/tr.json:a11y.relics.owned#other",
})
