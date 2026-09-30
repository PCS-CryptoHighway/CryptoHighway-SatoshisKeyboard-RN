#!/usr/bin/env python3
"""Canlı dil: prototip/sahte veri artığı olmamalı (plan §0.3 "her şey gerçek").

`SIMULATED`/`PROTOTYPE` etiketleri, `FAKE_`/`MOCK_`/`DUMMY_` sabitleri,
"demo" ve "mock/fake/dummy data" ifadeleri uygulama kodunda 0 olmalı.
("simulation game" gibi oyunu anlatan cümleler kapsam dışı.)
"""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, YESIL, KIRMIZI, bitir, izlenen_dosyalar  # noqa: E402

BUYUK = re.compile(r"\b(?:SIMULATED|PROTOTYPE|FAKE_[A-Z_]+|MOCK_[A-Z_]+|DUMMY_[A-Z_]+)\b")
KUCUK = re.compile(r"\bdemo\b|demo mode|mock ?data|fake ?data|dummy ?data", re.I)
isabet = []
for yol in izlenen_dosyalar("src", "App.tsx", "index.js"):
    if not yol.endswith((".ts", ".tsx", ".js", ".jsx", ".json")):
        continue
    with open(os.path.join(KOK, yol), encoding="utf-8", errors="replace") as f:
        for no, satir in enumerate(f, 1):
            if BUYUK.search(satir) or KUCUK.search(satir):
                isabet.append(f"{yol}:{no}")
if isabet:
    for i in isabet:
        print(f"   {i}")
    bitir(KIRMIZI, f"simulated_yok: {len(isabet)} isabet")
bitir(YESIL, "simulated_yok: 0 isabet")
