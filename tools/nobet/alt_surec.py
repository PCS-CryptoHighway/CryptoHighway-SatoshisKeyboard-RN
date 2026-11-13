#!/usr/bin/env python3
"""Testte süresiz alt süreç yok (X222; X218 emsali `tools/jest/altSurec.ts`).

Jest'in koştuğu ya da yüklediği dosyalar (`__tests__/` altı, `*.test.*`,
`tools/jest/**`, `tools/ch-dil/**`) `child_process`i ÇALIŞAN biçimde almaz:
`import … from 'child_process'` · `require('child_process')` ·
`jest.requireActual('child_process')` · `import('child_process')` (her biri
`node:` önekiyle de). Alt süreç yalnız `tools/jest/altSurec.ts` üzerinden
çağrılır: 120 sn + SIGKILL, girdisiz çağrıda stdin `ignore`; takılan çağrı testi
KIRMIZI bitirir, jest kilidi rehin kalmaz (11-13: satır içi python 56 dk asılı).
Serbest: yardımcının kendisi ve yalnız tip alan `import type … from 'child_process'`.
Taranan dosya 0 ise ⚪ (vakum yeşil sayılmaz). Mutasyon: `alt_surec_mutasyon.py`.
"""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KIRMIZI, KOK, OLCULEMEDI, bitir, izlenen_dosyalar, tavanla  # noqa: E402

YARDIMCI = "tools/jest/altSurec.ts"
MOD = r"""['"](?:node:)?child_process['"]"""
DESENLER = {
    "import": re.compile(r"(?m)^[ \t]*import\s+(?!type\s)[^;'\"]*?\bfrom\s+" + MOD),
    "require": re.compile(r"\b(?:require|requireActual|requireMock)\s*\(\s*" + MOD + r"\s*\)"),
    "dinamik import": re.compile(r"\bimport\s*\(\s*" + MOD + r"\s*\)"),
}
# Kapsam çivisi: bunlardan biri taramadan düşerse kapsam daralmıştır (sessiz yeşil yok).
ZORUNLU = (
    "tools/ch-dil/sabitDize.ts",
    "tools/jest/__tests__/kardesRef.test.ts",
    "src/sk/ekranlar/train/__tests__/p02.test.tsx",
    "__tests__/acik-kaynak/lisanslar.test.tsx",
)
UZANTI = (".ts", ".tsx", ".js", ".jsx", ".cjs", ".mjs")


def kapsamda(yol):
    if yol == YARDIMCI or not yol.endswith(UZANTI):
        return False
    return (
        "/__tests__/" in f"/{yol}"
        or ".test." in os.path.basename(yol)
        or yol.startswith(("tools/jest/", "tools/ch-dil/"))
    )


if not os.path.isfile(os.path.join(KOK, YARDIMCI)):
    bitir(OLCULEMEDI, f"alt_surec: {YARDIMCI} yok — sınırlı yardımcı olmadan ölçülemez")
dosyalar = [y for y in izlenen_dosyalar("src", "__tests__", "tools", "App.tsx", "index.js") if kapsamda(y)]
if not dosyalar:
    bitir(OLCULEMEDI, "alt_surec: taranacak test dosyası bulunamadı (vakum)")
dusen = [z for z in ZORUNLU if z not in dosyalar]
if dusen:
    bitir(KIRMIZI, f"alt_surec: kapsam daraldı, taranmayan: {', '.join(dusen)}")
isabet = []
for yol in dosyalar:
    with open(os.path.join(KOK, yol), encoding="utf-8", errors="replace") as f:
        s = f.read()
    for ad, desen in DESENLER.items():
        for m in desen.finditer(s):
            isabet.append(f"{yol}:{s.count(chr(10), 0, m.start()) + 1} · {ad} (child_process doğrudan; tools/jest/altSurec kullan)")
for i in isabet:
    print(f"   {i}")
print(f"   taranan: {len(dosyalar)} dosya")
tavanla("alt_surec", len(isabet), "doğrudan alt süreç")
