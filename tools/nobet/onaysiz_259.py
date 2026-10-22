"""Blok 259 (KARAR 97) onaysız TR satırları — SK Terminal grafiğinin OFFLINE katmanı, `src/sk/terminal/dil/yerli.json`
(`tr` altı düz anahtar). Yazan Blok 259; onay başka göz (KARAR 81 c). 259 deftersiz tabanda (9a504742) doğdu, defter
birleşim 1022'de RN biçimine (`dosya:anahtar`) girdi. Onay satırı defterden silerken bu kümeden de AYNI commit'te çıkarır.
"""
YERLI_259 = "src/sk/terminal/dil/yerli.json"
BEKLENEN_259 = frozenset({
    f"{YERLI_259}:sk.terminal.grafik.sonGorulen",
    f"{YERLI_259}:sk.terminal.grafik.yas.sn",
    f"{YERLI_259}:sk.terminal.grafik.yas.dk",
    f"{YERLI_259}:sk.terminal.grafik.yas.saDk",
})
