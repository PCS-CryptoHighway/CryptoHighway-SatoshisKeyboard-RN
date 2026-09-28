"""Nöbetlerin ortak sözleşmesi.

Çıkış kodları (tools/nobetler.sh bunlara göre özetler):
  0 🟢 yeşil · 1 🔴 kırmızı (yeni/tavan aşıldı) · 2 ⚪ ölçülemedi · 3 🟠 borç
⚪ ve 🟠 YEŞİL DEĞİLDİR; yalnız push'u durdurmazlar.
Hiçbir nöbet eşleşen DEĞERİ basmaz: yalnız dosya:satır ve desen adı.
"""
import json
import os
import subprocess
import sys

YESIL, KIRMIZI, OLCULEMEDI, BORC = 0, 1, 2, 3
KOK = subprocess.run(
    ["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True
).stdout.strip() or os.getcwd()


def borc(ad):
    with open(os.path.join(KOK, "tools/nobet/borc.json"), encoding="utf-8") as f:
        return json.load(f).get(ad, {})


def izlenen_dosyalar(*desen):
    cikti = subprocess.run(
        ["git", "ls-files", "-z", "--", *desen],
        cwd=KOK, capture_output=True, text=True,
    ).stdout
    return [p for p in cikti.split("\0") if p]


def bitir(kod, mesaj):
    isaret = {YESIL: "🟢", KIRMIZI: "🔴", OLCULEMEDI: "⚪", BORC: "🟠"}[kod]
    print(f"{isaret} {mesaj}")
    sys.exit(kod)


def tavanla(ad, sayi, birim, sahip_ek=""):
    """Borç tavanına göre hüküm: 0 → 🟢 · ≤ tavan → 🟠 · > tavan → 🔴."""
    b = borc(ad)
    tavan = b.get("tavan")
    if sayi == 0:
        bitir(YESIL, f"{ad}: 0 {birim}")
    if tavan is None:
        bitir(KIRMIZI, f"{ad}: {sayi} {birim} (borç kaydı yok)")
    if sayi > tavan:
        bitir(KIRMIZI, f"{ad}: {sayi} {birim} > tavan {tavan} — YENİ kırmızı eklendi")
    ek = f" · tavanı {sayi}e düşür (borc.json)" if sayi < tavan else ""
    bitir(BORC, f"{ad}: {sayi} {birim} (tavan {tavan}; sahibi: {b.get('sahip', '?')}){ek}{sahip_ek}")
