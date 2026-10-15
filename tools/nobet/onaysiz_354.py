"""Blok 354 (KARAR 114 b; Denetim `DENETIM-ROL-SOZU-4-2026-10-16` §B.3 · §L L3) onaysız TR satırları — Realize All onay
gövdesi count = 1 dalında «tüm» yok («{{count}} açık pozisyonunu»), count ≥ 2 «{{count}} açık pozisyonun tümünü» (düğme
«Tümünü Kapat» ile aynı söz; KARAR 104 c «kapat» korunur). RN-yerli `locales`. Onay başka göz (KARAR 81 c): satırı
defterden silerken bu kümeden de AYNI commit'te çıkarır.
"""
BEKLENEN_354 = frozenset({
    "realizeSheet.explanationOne",
    "realizeSheet.explanationOther",
})
