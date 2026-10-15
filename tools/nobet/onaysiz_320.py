"""Blok 320 (KARAR 110 L2 · Denetim 316 `DENETIM-ROL-SOZU-2-2026-10-16` §B (b) · §C (b)) onaysız TR satırları —
loot rolündeki "drop" + TR ek → «düşüş / düşüşler / düşüşü» (29 satır; iOS'tan üretilen tablolarda `tools/dil-ustune.mjs`
üstüne yazar, RN-yerli `locales` elle) · Unrealized/Realized PNL → «Açık PNL» / «Sonuçlanmış PNL» (3 satır, KARAR 101 genişler).
Aynı satırlarda "item" → «eşya» (KARAR 94; rehber `lfa.tut.rates.*`). Onay başka göz (KARAR 81 c): satırı defterden
silerken bu kümeden de AYNI commit'te çıkarır. Biçim: SK tablosu `dosya:anahtar`, CH i18next yalnız anahtar.
"""
BEKLENEN_320 = frozenset({
    # Onay 40 (DENETIM-TR-ONAY-40-RN-2026-10-15, başka göz): 30 ONAY çıktı (aynı commit); 2 DÜZELT yeni metinle kalır.
    "src/sk/ekranlar/defterler/dil/tr.json:dayLedger.day.capFull.hxp",
    "src/sk/ekranlar/sezon/dil/tr.json:highway.earn.capReached",
})
