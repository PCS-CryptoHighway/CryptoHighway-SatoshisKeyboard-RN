#!/usr/bin/env python3
"""Uygulama kodunda dış CDN / Binance doğrudan adresi olmamalı.

Fiyat Server'dan gelir (`market:price_update`), grafik ve ikonlar yerel
asset'tir (ANDROID-MIMARI-NOTU §3.3, §5 B2). Borç: A-2 kapatır.
"""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, izlenen_dosyalar, tavanla  # noqa: E402

DESEN = re.compile(
    r"unpkg\.com|cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|"
    r"(?:api|stream|data-api|fapi)\.binance\.(?:com|vision)|binance\.vision"
)
isabet = []
for yol in izlenen_dosyalar("src", "App.tsx", "index.js"):
    if not yol.endswith((".ts", ".tsx", ".js", ".jsx", ".json", ".html")):
        continue
    with open(os.path.join(KOK, yol), encoding="utf-8", errors="replace") as f:
        for no, satir in enumerate(f, 1):
            if DESEN.search(satir):
                isabet.append(f"{yol}:{no}")
for i in isabet:
    print(f"   {i}")
tavanla("cdn_yok", len(isabet), "isabet")
