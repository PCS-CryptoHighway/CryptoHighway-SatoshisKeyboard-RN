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

# Blok 369 ek (orkestra KARARI; KARAR 116 eki f–g · onay 72 §D-2): eşya türü relic TR'de RELIC — Tally beş satırı
# «relik» → RELIC (iOS `sk-ios-unvan-369` 8788cee5 baytı, `ilerleme/kaynak/cikar.mjs` ile üretildi). Onay 74 okur.
# Onay 74 (DENETIM-TR-ONAY-74-RELIC-TUR-2026-10-22 §A, başka göz): 3 ONAY → defterden silindi, ONAY_369_L4'e geçti.
# 2 DÜZELT (tally.channel «her RELIC» · the-long-wall «birçok relic», iOS 9a979aae baytı) yeni değerle defterde → onay 75.
# Onay 75 (DENETIM-TR-ONAY-75-RELIC-2026-10-22 §A, başka göz): 2/2 ONAY → defterden silindi, ONAY_369_L4'e geçti.
# Blok 369'un RN'de onay bekleyen satırı kalmadı.
BEKLENEN_369_L4 = frozenset()
ONAY_369_L4 = frozenset({
    "src/sk/ekranlar/ilerleme/dil/tr.json:tally.source.relic",
    "src/sk/ekranlar/ilerleme/dil/tr.json:tally.sigil.the-shelf.desc",
    "src/sk/ekranlar/ilerleme/dil/tr.json:tally.sigil.the-patient-hand.desc",
    "src/sk/ekranlar/ilerleme/dil/tr.json:tally.channel",
    "src/sk/ekranlar/ilerleme/dil/tr.json:tally.sigil.the-long-wall.desc",
})
