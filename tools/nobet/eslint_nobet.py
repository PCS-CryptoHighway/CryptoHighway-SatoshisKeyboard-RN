#!/usr/bin/env python3
"""ESLint: hata ve uyarı ayrı sayılır, ikisinin de hedefi 0 (`--max-warnings 0`).

Bugünkü sayılar borçtur (borc.json); tavan aşılırsa 🔴. Kural dosyası
(.eslintrc.js) gevşetilerek yeşile boyanmaz.
"""
import json
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, KIRMIZI, OLCULEMEDI, YESIL, BORC, bitir, borc  # noqa: E402

r = subprocess.run(
    ["npx", "--no-install", "eslint", ".", "-f", "json"],
    cwd=KOK, capture_output=True, text=True,
)
try:
    rapor = json.loads(r.stdout)
except ValueError:
    print(r.stderr[-2000:])
    bitir(OLCULEMEDI, "eslint: çıktı okunamadı (node_modules kurulu mu?)")
hata = sum(x["errorCount"] for x in rapor)
uyari = sum(x["warningCount"] for x in rapor)
kurallar = {}
for x in rapor:
    for m in x["messages"]:
        k = ("E " if m["severity"] == 2 else "W ") + str(m.get("ruleId"))
        kurallar[k] = kurallar.get(k, 0) + 1
for k, v in sorted(kurallar.items(), key=lambda kv: -kv[1]):
    print(f"   {v:>4} {k}")

hukum = []
for ad, sayi in (("eslint_hata", hata), ("eslint_uyari", uyari)):
    tavan = borc(ad).get("tavan", 0)
    if sayi > tavan:
        hukum.append((KIRMIZI, f"{ad} {sayi} > tavan {tavan}"))
    elif sayi > 0:
        hukum.append((BORC, f"{ad} {sayi} (tavan {tavan}{', düşür' if sayi < tavan else ''})"))
metin = f"eslint: {hata} hata · {uyari} uyarı · {len(rapor)} dosya"
if any(k == KIRMIZI for k, _ in hukum):
    bitir(KIRMIZI, metin + " — " + "; ".join(m for _, m in hukum))
if hukum:
    bitir(BORC, metin + " — " + "; ".join(m for _, m in hukum) + f" (sahibi: {borc('eslint_hata').get('sahip')})")
bitir(YESIL, metin)
