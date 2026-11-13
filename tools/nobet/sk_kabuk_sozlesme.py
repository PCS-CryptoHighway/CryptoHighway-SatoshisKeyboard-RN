#!/usr/bin/env python3
"""SK kabuk sözleşmesi ↔ iOS (A-10, ANDROID-MIMARI-NOTU §2.1: `SKDunya.swift` tek kaynak).

Üç üretilmiş dosya kaynağıyla YENİDEN karşılaştırılır (üreticinin `--dogrula`sı):
  · src/sk/kabuk/sozlesme/skDunya.json  ← IOS SKYol/SKDunya/SKCekmeceIcerigi.swift + Ekranlar/SKRayKoku.swift
  · src/sk/kabuk/dil/{en,tr}.json        ← IOS Localizable.strings (`sk.*`, kabuk önekleri)
  · src/sk/bilgi/{icerik,icerik-tr}/*    ← Server craft + boş kök grupları + IOS kabuk (AYNA.json sha256)
Ayrıca EN↔TR düz dil tablosu 0 fark. Kaynak klasörü yoksa ⚪ ölçülemedi (yeşil değil).
"""
import json
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, ios_koku  # noqa: E402

# iOS kökü `ortak.ios_koku` (RN 357): `SK_KABUK_IOS_KOK` → `SK_IOS_KOK` → (`SK_AYNA_IOS`) → yoksa ⚪; sessiz kardeş klasör yok.
# `SK_KABUK_IOS_KOK` (RN-cekmece 2026-10-08, dar öncelik): yalnız BU nöbetin iOS kökü — kabuk sözleşmesi
# iOS `sk-k6-birlesim-6`dan üretildi, öteki aynalar (uyanış, rehber) hâlâ `sk`yi okur; tek env ikisini
# birden çevirince onlar sahte 🔴 verir. Açık istisna: birlesim-6 `sk`ye inince bu değişken verilmez.
IOS_KOK = ios_koku("SK_KABUK_IOS_KOK")
IOS = os.path.join(IOS_KOK, "CryptoHighway", "SK", "Kabuk")
if not os.path.isdir(IOS):
    bitir(OLCULEMEDI, "sk_kabuk_sozlesme: IOS reposu yok, iOS ↔ JSON ölçülemedi")

kirmizi = []
for betik in ("sozlesme-cikar.mjs", "dil-cikar.mjs", "bilgi-ayna.mjs"):
    r = subprocess.run(["node", os.path.join(KOK, "tools", "sk-kabuk", betik), "--dogrula", "--ios", IOS_KOK],
                       cwd=KOK, capture_output=True, text=True)
    if r.returncode == 2:
        bitir(OLCULEMEDI, f"sk_kabuk_sozlesme: {betik} kaynak bulamadı")
    if r.returncode != 0:
        kirmizi.append(f"{betik}: {(r.stderr or r.stdout).strip().splitlines()[-1]}")

kat = os.path.join(KOK, "src/sk/kabuk/dil")
try:
    en = json.load(open(os.path.join(kat, "en.json"), encoding="utf-8"))
    tr = json.load(open(os.path.join(kat, "tr.json"), encoding="utf-8"))
except (OSError, ValueError) as hata:
    bitir(OLCULEMEDI, f"sk_kabuk_sozlesme: dil tablosu okunamadı ({hata})")
fark = set(en) ^ set(tr)
if fark:
    kirmizi.append(f"dil EN↔TR {len(fark)} fark")

sayim = json.load(open(os.path.join(KOK, "src/sk/kabuk/sozlesme/skDunya.json"), encoding="utf-8"))["sayim"]
# Plan §0.3 sayımı, iOS `sk` @ abf0592b (sk-kabuk2, 2026-09-30): FORGE çipi QUANTUM
# REFORGE'a birleşti (M2 D1) → 60 çip; yol 60 + M1-E 2 + M3 9 + M4 7 = 78;
# iOS a8bb2aa0 (I4-K2, RN-7): + kabuk 2 yüzeyleri 6 = 84.
# iOS sk-k6-birlesim-6 56e37b73 (RN-cekmece, D-a + K6 Train): + dailyQuests + 4 Train kökü = 89.
# iOS sk-k6-birlesim-6 b814c396 (sk-streak-anatomi 9a1a34fe; sk-rn-sk-streak): + skStreak = 90.
# iOS sk-x151-lisans 8a6f1916 (X151, LOOK › SETTINGS › LICENSES): + openSourceLicenses = 91.
if sayim != {"dunya": 5, "pil": 5, "ray": 9, "cip": 60, "yol": 91}:
    kirmizi.append(f"sayım plan §0.3 değil: {sayim}")

if kirmizi:
    for k in kirmizi:
        print(f"   {k}")
    bitir(KIRMIZI, f"sk_kabuk_sozlesme: {len(kirmizi)} fark — üreticileri koş (tools/sk-kabuk/*.mjs)")
bitir(YESIL, f"sk_kabuk_sozlesme: iOS ↔ JSON birebir · {sayim['cip']} çip · dil {len(en)}/{len(tr)} · ⓘ aynası eş")
