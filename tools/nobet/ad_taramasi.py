#!/usr/bin/env python3
"""Kişisel ad taraması (proje CLAUDE.md §6).

Adlar bu depoya YAZILMAZ — kuralın kendisi taramayı kırmızıya düşürmesin.
Kaynak sırası: `AD_TARAMASI` ortam değişkeni (CI gizli değişkeni) → yerel
`git config sk.adtaramasi` (versiyonlanmaz). Boşlukla ayrılmış sözcükler,
büyük/küçük harf duyarsız. Kaynak yoksa ⚪ ölçülemedi (yeşil değil).
İzlenen her dosya ve sahnelenmiş (staged) içerik taranır; yalnız dosya adı basılır.
"""
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir  # noqa: E402

adlar = os.environ.get("AD_TARAMASI", "").split()
if not adlar:
    adlar = subprocess.run(
        ["git", "config", "--get", "sk.adtaramasi"], cwd=KOK,
        capture_output=True, text=True,
    ).stdout.split()
if not adlar:
    bitir(OLCULEMEDI, "ad_taramasi: ad listesi yok (AD_TARAMASI ya da `git config sk.adtaramasi`)")

bulunan = set()
for kapsam in ([], ["--cached"]):
    arg = ["git", "grep", "-I", "-l", "-i", *kapsam]
    for ad in adlar:
        arg += ["-e", ad]
    r = subprocess.run(arg, cwd=KOK, capture_output=True, text=True)
    bulunan.update(p for p in r.stdout.splitlines() if p)

if bulunan:
    for p in sorted(bulunan):
        print(f"   isabet: {p}")
    bitir(KIRMIZI, f"ad_taramasi: {len(bulunan)} dosyada isabet — commit/push atılmaz")
bitir(YESIL, f"ad_taramasi: 0 isabet ({len(adlar)} sözcük, çalışma ağacı + index)")
