"""Blok 259 (KARAR 97) TR satırları — SK Terminal grafiğinin OFFLINE katmanı. Yazan Blok 259; onay başka göz
(KARAR 81 c). 259 deftersiz tabanda (9a504742) doğdu, defter birleşim 1022'de RN biçimine (`dosya:anahtar`) girdi.
Blok 379: `sonGorulen` iOS 258'den aynalanır (`ayna.mjs` → `dil/tr.json`, düz tablo) ve `yerli.json`dan kalktı; üç yaş
birimi iOS'ta anahtarsız (`SKGecenSure.kisa`) → `yerli.json` `tr` altında kalır.
"""
# Onay 80 (DENETIM-TR-ONAY-80-RN-2026-10-22 §A, başka göz): 4/4 ONAY → defterden silindi, ONAY_259'a geçti (ters kural:
# anahtar deftere dönerse 🔴 · tablo çividen saparsa 🔴; `sonGorulen` çivisi iOS 07948ab5 baytı). Blok 259'un bekleyeni yok.
YERLI_259 = "src/sk/terminal/dil/yerli.json"
AYNA_259 = "src/sk/terminal/dil/tr.json"
BEKLENEN_259 = frozenset()
ONAY_259 = {
    f"{AYNA_259}:sk.terminal.grafik.sonGorulen": "ÇEVRİMDIŞI · son görülen %@ · %@ önce",
    f"{YERLI_259}:sk.terminal.grafik.yas.sn": "%d sn",
    f"{YERLI_259}:sk.terminal.grafik.yas.dk": "%d dk",
    f"{YERLI_259}:sk.terminal.grafik.yas.saDk": "%d sa %@ dk",
}


def tr_tablosu(yol: str, veri: dict) -> dict:
    """`yerli.json` iki dillidir (`tr` altı); ayna `dil/tr.json` düz tablodur."""
    return veri.get("tr", {}) if yol == YERLI_259 else veri
