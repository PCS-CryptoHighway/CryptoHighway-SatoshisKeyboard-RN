"""Blok 259 (KARAR 97) onaysız TR satırları — SK Terminal grafiğinin OFFLINE katmanı. Yazan Blok 259; onay başka göz
(KARAR 81 c). 259 deftersiz tabanda (9a504742) doğdu, defter birleşim 1022'de RN biçimine (`dosya:anahtar`) girdi.
Blok 379: `sonGorulen` iOS 258'den aynalanır (`ayna.mjs` → `dil/tr.json`, düz tablo) ve `yerli.json`dan kalktı; üç yaş
birimi iOS'ta anahtarsız (`SKGecenSure.kisa`) → `yerli.json` `tr` altında kalır. Dört satır da defterde, onay 80 okur.
Onay satırı defterden silerken bu kümeden de AYNI commit'te çıkarır.
"""
YERLI_259 = "src/sk/terminal/dil/yerli.json"
AYNA_259 = "src/sk/terminal/dil/tr.json"
BEKLENEN_259 = frozenset({
    f"{AYNA_259}:sk.terminal.grafik.sonGorulen",
    f"{YERLI_259}:sk.terminal.grafik.yas.sn",
    f"{YERLI_259}:sk.terminal.grafik.yas.dk",
    f"{YERLI_259}:sk.terminal.grafik.yas.saDk",
})


def tr_tablosu(yol: str, veri: dict) -> dict:
    """`yerli.json` iki dillidir (`tr` altı); ayna `dil/tr.json` düz tablodur."""
    return veri.get("tr", {}) if yol == YERLI_259 else veri
