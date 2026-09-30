#!/usr/bin/env python3
"""EN ↔ TR anahtar paritesi (src/localization/locales/{en,tr}.json).

Her yaprak anahtar iki dilde de var olmalı. (SK kataloğu Server'dan gelince
`sk.*` çakışma denetimi buraya eklenir — ANDROID-MIMARI-NOTU §3.2.)
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir  # noqa: E402


def yapraklar(d, on=""):
    for k, v in d.items():
        yol = f"{on}.{k}" if on else k
        if isinstance(v, dict):
            yield from yapraklar(v, yol)
        elif isinstance(v, list):
            yield from yapraklar({str(i): x for i, x in enumerate(v)}, yol)
        else:
            yield yol


kat = os.path.join(KOK, "src/localization/locales")
try:
    en = set(yapraklar(json.load(open(os.path.join(kat, "en.json"), encoding="utf-8"))))
    tr = set(yapraklar(json.load(open(os.path.join(kat, "tr.json"), encoding="utf-8"))))
except (OSError, ValueError) as hata:
    bitir(OLCULEMEDI, f"i18n_parite: katalog okunamadı ({hata})")
if not en:
    bitir(OLCULEMEDI, "i18n_parite: EN kataloğu boş")
yalniz_en, yalniz_tr = sorted(en - tr), sorted(tr - en)
for k in yalniz_en[:20]:
    print(f"   yalnız EN: {k}")
for k in yalniz_tr[:20]:
    print(f"   yalnız TR: {k}")
if yalniz_en or yalniz_tr:
    bitir(KIRMIZI, f"i18n_parite: {len(yalniz_en)} yalnız-EN · {len(yalniz_tr)} yalnız-TR")
bitir(YESIL, f"i18n_parite: {len(en)} anahtar, EN↔TR 0 fark")
