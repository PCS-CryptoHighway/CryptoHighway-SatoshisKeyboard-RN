"""Blok 334 (onay 40 D-3 · KARAR 110 c · 104; onay 42 §C d · KARAR 91) onaysız TR satırları — realize rolünde
«Gerçekleşen kâr» → «Sonuçlanmış kâr» (RN-yerli `locales` 2), «GERÇEKLEŞEN İŞLEM» → «SONUÇLANMIŞ İŞLEM» (piyasa tablosu,
iOS'tan üretilir, `tools/dil-ustune.mjs` üstüne yazar) ve sefer.empty «LFA’da» → «LFA'da» (Server 2bd2c66a ile bayt bayt;
`dil-ustune`). Onay başka göz (onay 44, KARAR 81 c): satırı defterden silerken bu kümeden de AYNI commit'te çıkarır.
"""
BEKLENEN_334 = frozenset({
    "realizeSheet.explanationOne",
    "realizeSheet.explanationOther",
    "src/sk/piyasa/dil/tr.json:sk.m3.piyasa.board.bos",
    "src/sk/ekranlar/sefer/dil/tr.json:sefer.empty",
})
