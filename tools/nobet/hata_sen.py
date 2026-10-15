#!/usr/bin/env python3
"""KARAR 92 (TR/EN onay okuması 6 §B-2, Blok 232): oyuncuya yazılan hata cümlesi TR'de "sen".

  S1 `src/localization/locales/tr.json` — anahtar yolu "error" içeren her TR satırında "siz" hitabı 0:
     emir -(y)In (deneyin · girin · yapın · seçin · edin · dokunun · bağlayın · sürdürün · tamamlayın ·
     oynayın · izleyin) · iyelik -nIz · fiil -sInIz.
  S2 KARAR 81 (c): RN onaysız defteri `tools/i18n/onaysiz_tr.txt` — her satır tabloda bayt bayt; defterin
     anahtar kümesi BEKLENEN ile aynı (onay = ayrı oturum satırı siler VE BEKLENEN'i aynı commit'te günceller).
  S3 aynı rol (§B-1): salon `fight.gate.stanceChamber` TR "STANCE CHAMBER" 0.
Hukuki satırlar (ör. `registration.final.footer`) hata yolu değildir; bu nöbetin kapsamı dışında (Reader).
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, YESIL, KIRMIZI, bitir  # noqa: E402
from onaysiz_233 import BEKLENEN_233  # noqa: E402 — Blok 233 satırları (metin_sen T3 bayt bayt bakar)

AD = "hata_sen"
TR = "src/localization/locales/tr.json"
DEFTER = "tools/i18n/onaysiz_tr.txt"
SALON = "src/sk/ekranlar/salon/dil/tr.json"
SIZ = re.compile(
    r"\b(?:deneyin|girin|yapın|seçin|edin|dokunun|bağlayın|sürdürün|tamamlayın|oynayın|izleyin)\b"
    r"|\w(?:nız|niz|nuz|nüz)\b|\w(?:sınız|siniz|sunuz|sünüz)\b",
    re.I,
)
# Blok 232: R1–R27 (Blok 226 yazdı) + R28 (Blok 232 yazdı). Onay satırı silerken buradan da çıkarır.
BEKLENEN = {
    "signin.errors.auth.invalidEmail", "signin.errors.auth.weakPassword", "signin.errors.auth.tooManyRequests",
    "signin.errors.auth.network", "signin.errors.auth.requiresRecentLogin",
    "forgotPasswordFlow.result.error.description", "verifyOtp.errors.backend.unknown",
    "resetpassword.errors.backend.unknown", "errors.auth.unknown", "errors.auth.invalidEmail",
    "errors.auth.weakPassword", "errors.auth.tooManyRequests", "errors.auth.network",
    "errors.auth.requiresRecentLogin", "errors.backend.unknown", "errors.backend.validation",
    "errors.backend.internal", "errors.backend.limitReached", "errors.backend.insufficientFundsUsd",
    "storyboard.username.error", "openMerchant.errors.priceRequired", "openMerchant.errors.quantityTooHigh",
    "openMerchant.errors.unknown", "action.errors.selectPair", "action.errors.enterQuantity",
    "trades.harvest.error.message", "trades.empty.error", "changepassword.common.unknown_error",
}


def oku(yol):
    with open(os.path.join(KOK, yol), encoding="utf-8") as f:
        return f.read()


def yapraklar(dugum, yol=""):
    if isinstance(dugum, dict):
        for k, v in dugum.items():
            yield from yapraklar(v, f"{yol}.{k}" if yol else k)
    elif isinstance(dugum, str):
        yield yol, dugum


kirmizi = []
tablo = dict(yapraklar(json.loads(oku(TR))))

# S1
hata = [k for k in tablo if "error" in k.lower()]
for k in hata:
    m = SIZ.search(tablo[k])
    if m:
        kirmizi.append(f"{TR}: {k} \"siz\" hitabı «{m.group(0)}» (KARAR 92 → sen)")

# S2
defter = {}
for satir in oku(DEFTER).splitlines():
    if not satir or satir.startswith("#"):
        continue
    anahtar, deger = satir.split("\t", 1)
    defter[anahtar] = json.loads(deger)
for k, v in defter.items():
    if ":" in k:  # `dosya:anahtar` — SK katalogu (Blok 233), metin_sen T3 ölçer
        continue
    if tablo.get(k) != v:
        kirmizi.append(f"{DEFTER}: {k} tablodaki TR ile bayt bayt değil")
if set(defter) != BEKLENEN | BEKLENEN_233:
    fark = sorted(set(defter) ^ (BEKLENEN | BEKLENEN_233))
    kirmizi.append(f"{DEFTER}: anahtar kümesi BEKLENEN'den farklı ({', '.join(fark)})")

# S3
if "STANCE CHAMBER" in json.loads(oku(SALON)).get("fight.gate.stanceChamber", ""):
    kirmizi.append(f"{SALON}: fight.gate.stanceChamber TR \"STANCE CHAMBER\" (§B-1 → DURUŞ ODASI)")

if kirmizi:
    for k in kirmizi:
        print(f"   {k}")
    bitir(KIRMIZI, f"{AD}: {len(kirmizi)} ihlal")
bitir(YESIL, f"{AD}: {len(hata)} TR hata satırında \"siz\" 0 (KARAR 92) · onaysız defter {len(defter)} satır bayt bayt · salon DURUŞ ODASI")
