#!/usr/bin/env python3
"""Servis yolları ↔ Server `openapi.json` paritesi (ANDROID-MIMARI-NOTU §5 B1).

RN'nin REST çağrılarındaki her yol, Server'ın OpenAPI belgesinde bulunmalı.
Belge Server'da üretilir (S-A1: `npm run openapi`, commit'lenmez); yeri:
`SK_OPENAPI` ortam değişkeni → yoksa kardeş klasörlerde
`../Server-android/openapi.json`, `../Server/openapi.json`. Belge yoksa ⚪.

Bilinen kırık yollar (`borc.json › yol_paritesi.bilinen_onekler`, sahibi A-1)
🟠 borç sayılır; başka her eşleşmeyen yol 🔴.
"""
import glob
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, BORC, bitir, borc, izlenen_dosyalar  # noqa: E402

aday = [os.environ.get("SK_OPENAPI", "")] + [
    os.path.join(KOK, "..", d, "openapi.json") for d in ("Server-android", "Server")
]
belge = next((p for p in aday if p and os.path.isfile(p)), None)
if not belge:
    bitir(OLCULEMEDI, "yol_paritesi: openapi.json yok (S-A1 üretir; SK_OPENAPI ile yol verilebilir)")

spec = json.load(open(belge, encoding="utf-8"))
on_ek = ""
for s in spec.get("servers", []) or []:
    m = re.match(r"^(?:https?://[^/]+)?(/[^?#]*)", s.get("url", ""))
    if m and m.group(1) != "/":
        on_ek = m.group(1).rstrip("/")
        break


def normal(yol):
    yol = re.sub(r"^\$\{API_URL\}", "", yol)
    yol = yol.split("?")[0]
    yol = re.sub(r"(?<!/)\$\{[^}]*\}$", "", yol)  # sondaki sorgu şablonu
    yol = re.sub(r"\$\{[^}]*\}", "{}", yol)
    yol = re.sub(r"\{[^}]*\}|:[A-Za-z_]\w*", "{}", yol)
    if not yol.startswith("/"):
        yol = "/" + yol
    return yol.rstrip("/") or "/"


sunucu = {normal(p) for p in spec.get("paths", {})}
if on_ek:
    sunucu |= {normal(on_ek + p) for p in spec.get("paths", {})}
if not sunucu:
    bitir(OLCULEMEDI, f"yol_paritesi: {belge} içinde yol yok")

CAGRI = re.compile(
    r"\.(?:get|post|put|patch|delete)\s*(?:<[^()]*?>)?\s*\(\s*([`'\"])([^`'\"]*)\1"
    r"|fetch\(\s*([`'\"])(\$\{API_URL\}[^`'\"]*)\3"
)
istemci = {}
for yol in izlenen_dosyalar("src"):
    if not yol.endswith((".ts", ".tsx")):
        continue
    metin = open(os.path.join(KOK, yol), encoding="utf-8", errors="replace").read()
    if "apiClient" not in metin and "ApiClient" not in metin and "API_URL" not in metin:
        continue
    for m in CAGRI.finditer(metin):
        ham = m.group(2) if m.group(2) is not None else m.group(4)
        if "/" not in ham or "://" in ham or ham.startswith("${BINANCE"):
            continue
        no = metin.count("\n", 0, m.start()) + 1
        istemci.setdefault(normal(ham), []).append(f"{yol}:{no}")

eksik = {p: y for p, y in istemci.items() if p not in sunucu}
bilinen = tuple(borc("yol_paritesi").get("bilinen_onekler", []))
yeni = {p: y for p, y in eksik.items() if not p.startswith(bilinen)}
for p, y in sorted(eksik.items()):
    etiket = "🔴" if p in yeni else "🟠"
    print(f"   {etiket} {p}  ← {y[0]}{' +' + str(len(y) - 1) if len(y) > 1 else ''}")
ozet = f"{len(istemci)} istemci yolu · sunucuda yok {len(eksik)} ({os.path.relpath(belge, KOK)})"
if yeni:
    bitir(KIRMIZI, f"yol_paritesi: {ozet} · bilinen-dışı {len(yeni)}")
if eksik:
    bitir(BORC, f"yol_paritesi: {ozet} · hepsi bilinen borç (sahibi: {borc('yol_paritesi').get('sahip')})")
bitir(YESIL, f"yol_paritesi: {ozet}")
