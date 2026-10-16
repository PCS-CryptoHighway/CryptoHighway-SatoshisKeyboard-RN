"""Blok 364 (KARAR 115 S4; `KARAR-NOTU-CUZDAN-GECMISI-2026-10-16.md` §4.3 · §7) onaysız TR satırları — cüzdan
geçmişi etiketleri `src/sk/cuzdan/dil/tr.json` (RN-yerli; `SK_*` + `LFA_HARVEST` sözleri web Blok 360
`account.json` ile bayt bayt, öneksiz türler kaynağın adıyla). Onay başka göz (KARAR 81 c): satırı
defterden silerken bu kümeden de AYNI commit'te çıkarır. Nöbet `cuzdan_gecmisi.py` H6 bayt bayt bakar.
"""
# Onay 67 (DENETIM-TR-ONAY-67-RN-2026-10-16 §A, başka göz): 73/73 ONAY → çıktı. Küme boş; onaylı TR değerler iOS
# origin/sk-ios-gecmis-363 8041f2a3 `ONAY63` + `ONAY64` çivisinde — `cuzdan_gecmisi.py` H6 ters kuralı bayt bayt bakar.
BEKLENEN_364 = frozenset()

# Blok 364 L2 (onay 67 §L L2 a): ACTIVITY boş hâli dört parça — yeni RN anahtarları, değer iOS 363 ONAY63 baytı.
# Onay başka göz: satırı defterden silerken bu kümeden de AYNI commit'te çıkarır.
# Onay 69 (DENETIM-TR-ONAY-69-RN-2026-10-16 §A, başka göz): 3/3 ONAY → çıktı. Küme boş; onaylı TR değerler iOS ONAY63
# çivisinde — `cuzdan_gecmisi.py` H6 ters kuralı bayt bayt bakar.
BEKLENEN_364_L2 = frozenset()
