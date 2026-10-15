#!/usr/bin/env python3
"""Deneme geçiş vektörü iOS ile BAYT BAYT aynı (Blok 268 · T4; iOS ikizi Blok 267).

RN `src/sk/deneme/__vektor__/gecis.json` = iOS `tools/numbers/deneme_gecis_vektor.json`.
İki istemci aynı girdiden aynı geçişi üretir; vektör ayrışırsa biri öbürünün kuralını
sınamıyordur. iOS kökü sırasıyla: `SK_DENEME_VEKTOR_IOS` · `SK_IOS_KOK` · `../IOS`.
Kök yoksa ya da iOS dosyası henüz o kökte yoksa (iOS 267 sk'ye inmedi) ⚪ ölçülemedi —
yeşil SAYILMAZ. Dosya var ve farklıysa 🔴.
"""
import hashlib
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, KIRMIZI, OLCULEMEDI, YESIL, bitir  # noqa: E402

RN = os.path.join(KOK, "src/sk/deneme/__vektor__/gecis.json")
IOS_YOL = "tools/numbers/deneme_gecis_vektor.json"
adaylar = [os.environ.get("SK_DENEME_VEKTOR_IOS"), os.environ.get("SK_IOS_KOK"), os.path.join(KOK, "..", "IOS")]
kok = next((a for a in adaylar if a), None)
if not os.path.exists(RN):
    bitir(KIRMIZI, "deneme_vektor: RN vektörü yok (src/sk/deneme/__vektor__/gecis.json)")
if not kok or not os.path.isdir(kok):
    bitir(OLCULEMEDI, "deneme_vektor: iOS kökü yok (SK_DENEME_VEKTOR_IOS / SK_IOS_KOK)")
ios = os.path.join(kok, IOS_YOL)
if not os.path.exists(ios):
    bitir(OLCULEMEDI, f"deneme_vektor: iOS kökünde {IOS_YOL} yok ({os.path.basename(os.path.normpath(kok))}; iOS Blok 267 inmedi)")


def ozet(p):
    with open(p, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


r, i = ozet(RN), ozet(ios)
if r != i:
    bitir(KIRMIZI, f"deneme_vektor: RN {r[:16]} ≠ iOS {i[:16]} ({os.path.basename(os.path.normpath(kok))}) — iOS dosyasını bayt bayt kopyala")
bitir(YESIL, f"deneme_vektor: RN = iOS bayt bayt ({r[:16]}, {os.path.basename(os.path.normpath(kok))})")
