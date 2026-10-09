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


def kardes_kaynak(ad):
    """Kardeş depo kaynağı — JS `tools/jest/kardesRef.js › kardesKaynak` ile TEK KURAL (Blok 162).

    iOS kök `SK_IOS_KOK` → `SK_IOS_DIR` → ../IOS · ref `SK_IOS_REF`;
    Server kök `SK_SERVER_DIR` → `SK_AYNA_SERVER` → ../Server · ref `SK_SERVER_REF`;
    ref yoksa `origin/sk`. Göreli yol depo kökünden. Döner: {"kok": …, "ref": …}.
    """
    kurallar = {
        "IOS": (("SK_IOS_KOK", "SK_IOS_DIR"), "SK_IOS_REF", "IOS"),
        "Server": (("SK_SERVER_DIR", "SK_AYNA_SERVER"), "SK_SERVER_REF", "Server"),
    }
    koklar, ref_adi, klasor = kurallar[ad]
    env = next((os.environ[n] for n in koklar if os.environ.get(n)), None)
    kok = os.path.normpath(os.path.join(KOK, env)) if env else os.path.normpath(os.path.join(KOK, "..", klasor))
    return {"kok": kok, "ref": os.environ.get(ref_adi) or "origin/sk"}
