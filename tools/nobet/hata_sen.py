#!/usr/bin/env python3
"""KARAR 92 (TR/EN onay okuması 6 §B-2, Blok 232): oyuncuya yazılan hata cümlesi TR'de "sen".

  S1 `src/localization/locales/tr.json` — anahtar yolu "error" içeren her TR satırında "siz" hitabı 0:
     emir -(y)In (deneyin · girin · yapın · seçin · edin · dokunun · bağlayın · sürdürün · tamamlayın ·
     oynayın · izleyin) · iyelik -nIz · fiil -sInIz.
  S2 KARAR 81 (c): RN onaysız defteri `tools/i18n/onaysiz_tr.txt` — her satır tabloda bayt bayt; defterin
     anahtar kümesi BEKLENEN ile aynı (onay = ayrı oturum satırı siler VE BEKLENEN'i aynı commit'te günceller).
  S3 aynı rol (§B-1): salon `fight.gate.stanceChamber` TR "STANCE CHAMBER" 0.
Hukuki satırlar (ör. `registration.final.footer`) hata yolu değildir; bu nöbetin kapsamı dışında (Reader).
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, YESIL, KIRMIZI, bitir  # noqa: E402
from onaysiz_233 import BEKLENEN_233  # noqa: E402 — Blok 233 satırları (metin_sen T3 bayt bayt bakar)
from onaysiz_255 import BEKLENEN_255  # noqa: E402 — Blok 255 satırları (esya_rn E4 bayt bayt bakar)
from onaysiz_259 import BEKLENEN_259  # noqa: E402 — Blok 259 grafik OFFLINE katmanı (yerli.json; birleşim 1022)
from onaysiz_272 import BEKLENEN_272  # noqa: E402 — Blok 272 satırları (esya_rn E6 bayt bayt bakar)
from onaysiz_299 import BEKLENEN_299  # noqa: E402 — Blok 299 eki rehber satırları (esya_rn E6 bayt bayt bakar)
from onaysiz_309 import BEKLENEN_309  # noqa: E402 — Blok 309 bilgi kartı gövdeleri (esya_rn E6 bayt bayt bakar)
from onaysiz_320 import BEKLENEN_320  # noqa: E402 — Blok 320 düşüş + Açık/Sonuçlanmış PNL (esya_rn E7 bayt bayt bakar)
from onaysiz_343 import BEKLENEN_343  # noqa: E402 — Blok 343 KARAR 94 item kalanı (esya_rn E10 bayt bayt bakar)
from onaysiz_341 import BEKLENEN_341  # noqa: E402 — Blok 341 KARAR 113 ilan + harvest (esya_rn E9 bayt bayt bakar)
from onaysiz_334 import BEKLENEN_334  # noqa: E402 — Blok 334 sonuçlanmış kâr + sefer düz kesme (esya_rn E8 bayt bayt bakar)
from onaysiz_354 import BEKLENEN_354  # noqa: E402 — Blok 354 KARAR 114 b Realize All count = 1 (esya_rn E12 bayt bayt bakar)
from onaysiz_364 import BEKLENEN_364, BEKLENEN_364_L2  # noqa: E402 — Blok 364 KARAR 115 S4 cüzdan geçmişi etiketleri (cuzdan_gecmisi H6 bayt bayt bakar)
from onaysiz_338 import BEKLENEN_338  # noqa: E402 — Blok 338 LFA Laser bilgi kartı (laser_etki N5 bayt bayt bakar)
from onaysiz_340 import BEKLENEN_340  # noqa: E402 — Blok 340 (KARAR 112): Laser Verimi kartı; bayt bayt laser_hasat N5 (onay başka göz)
from onaysiz_369 import BEKLENEN_369, BEKLENEN_369_L3, BEKLENEN_369_L4  # noqa: E402 — Blok 369 kahraman unvanı (unvan_369 U4/U6 bayt bayt bakar)
from onaysiz_x151 import BEKLENEN_X151  # noqa: E402 — X151 açık kaynak lisansları başlık + giriş (Onay 278)

AD = "hata_sen"
TR = "src/localization/locales/tr.json"
DEFTER = "tools/i18n/onaysiz_tr.txt"
SALON = "src/sk/ekranlar/salon/dil/tr.json"
SIZ = re.compile(
    r"\b(?:deneyin|girin|yapın|seçin|edin|dokunun|bağlayın|sürdürün|tamamlayın|oynayın|izleyin)\b"
    r"|\w(?:nız|niz|nuz|nüz)\b|\w(?:sınız|siniz|sunuz|sünüz)\b",
    re.I,
)
# Blok 232: R1–R27 (Blok 226 yazdı) + R28 (Blok 232 yazdı). Onay satırı silerken buradan da çıkarır.
# Blok 234 (DENETIM-TR-ONAY-7 §A): 25/28 ONAY → defterden ve buradan silindi; kalan 3 DÜZELT yeni metinle (onay başka göz).
# Blok 255 eki (DENETIM-TR-ONAY-11-RN §A #1–3): o 3 satır ONAY → defterden ve buradan silindi; küme boş.
BEKLENEN = set()


def oku(yol):
    with open(os.path.join(KOK, yol), encoding="utf-8") as f:
        return f.read()


def yapraklar(dugum, yol=""):
    if isinstance(dugum, dict):
        for k, v in dugum.items():
            yield from yapraklar(v, f"{yol}.{k}" if yol else k)
    elif isinstance(dugum, str):
        yield yol, dugum


kirmizi = []
tablo = dict(yapraklar(json.loads(oku(TR))))

# S1
hata = [k for k in tablo if "error" in k.lower()]
for k in hata:
    m = SIZ.search(tablo[k])
    if m:
        kirmizi.append(f"{TR}: {k} \"siz\" hitabı «{m.group(0)}» (KARAR 92 → sen)")

# S2
defter = {}
for satir in oku(DEFTER).splitlines():
    if not satir or satir.startswith("#"):
        continue
    anahtar, deger = satir.split("\t", 1)
    defter[anahtar] = json.loads(deger)
for k, v in defter.items():
    if ":" in k:  # `dosya:anahtar` — SK katalogu (Blok 233), metin_sen T3 ölçer
        continue
    if tablo.get(k) != v:
        kirmizi.append(f"{DEFTER}: {k} tablodaki TR ile bayt bayt değil")
if set(defter) != BEKLENEN | BEKLENEN_233 | BEKLENEN_255 | BEKLENEN_259 | BEKLENEN_272 | BEKLENEN_299 | BEKLENEN_309 | BEKLENEN_320 | BEKLENEN_334 | BEKLENEN_338 | BEKLENEN_340 | BEKLENEN_341 | BEKLENEN_343 | BEKLENEN_354 | BEKLENEN_364 | BEKLENEN_364_L2 | BEKLENEN_369 | BEKLENEN_369_L3 | BEKLENEN_369_L4 | BEKLENEN_X151:
    fark = sorted(set(defter) ^ (BEKLENEN | BEKLENEN_233 | BEKLENEN_255 | BEKLENEN_259 | BEKLENEN_272 | BEKLENEN_299 | BEKLENEN_309 | BEKLENEN_320 | BEKLENEN_334 | BEKLENEN_338 | BEKLENEN_340 | BEKLENEN_341 | BEKLENEN_343 | BEKLENEN_354 | BEKLENEN_364 | BEKLENEN_364_L2 | BEKLENEN_369 | BEKLENEN_369_L3 | BEKLENEN_369_L4 | BEKLENEN_X151))
    kirmizi.append(f"{DEFTER}: anahtar kümesi BEKLENEN'den farklı ({', '.join(fark)})")

# S3
if "STANCE CHAMBER" in json.loads(oku(SALON)).get("fight.gate.stanceChamber", ""):
    kirmizi.append(f"{SALON}: fight.gate.stanceChamber TR \"STANCE CHAMBER\" (§B-1 → DURUŞ ODASI)")

if kirmizi:
    for k in kirmizi:
        print(f"   {k}")
    bitir(KIRMIZI, f"{AD}: {len(kirmizi)} ihlal")
bitir(YESIL, f"{AD}: {len(hata)} TR hata satırında \"siz\" 0 (KARAR 92) · onaysız defter {len(defter)} satır bayt bayt · salon DURUŞ ODASI")
