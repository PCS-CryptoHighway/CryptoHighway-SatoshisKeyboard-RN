#!/usr/bin/env python3
"""Gizli değer taraması: parola/anahtar DESENİ izlenen dosyalarda ve index'te.

Değer asla basılmaz; yalnız dosya:satır ve desen adı. İstisnalar dar ve
gerekçeli (aşağıda). Bilinen tarihsel sızıntı (imza parolaları git
GEÇMİŞİNDE) bu nöbetin kapsamı dışıdır: upload key reset Reader'da.
"""
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, YESIL, KIRMIZI, bitir, izlenen_dosyalar  # noqa: E402

DESENLER = {
    "ozel_anahtar": re.compile(r"-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY"),
    "imza_parolasi": re.compile(r"MYAPP_UPLOAD_(?:STORE|KEY)_PASSWORD\s*[=:]\s*\S"),
    "aws_anahtar": re.compile(r"\bAKIA[0-9A-Z]{16}\b"),
    "github_jeton": re.compile(r"\bgh[pousr]_[A-Za-z0-9]{36,}\b"),
    "slack_jeton": re.compile(r"\bxox[abprs]-[A-Za-z0-9-]{10,}"),
    "stripe_canli": re.compile(r"\b[sr]k_live_[A-Za-z0-9]{16,}"),
    "google_api_anahtari": re.compile(r"\bAIza[0-9A-Za-z_-]{35}\b"),
    "servis_hesabi": re.compile(r'"type"\s*:\s*"service_account"'),
}
# İstisnalar: (dosya, desen) — gerekçesiyle.
ISTISNA = {
    # Firebase istemci anahtarı istemciye gömülmek için vardır; koruması
    # Google Cloud'da paket adı + SHA-1 kısıtıdır (not §5 B7, Reader).
    ("android/app/google-services.json", "google_api_anahtari"),
}
YASAK_DOSYA = re.compile(r"(?:^|/)(?:\.env|.*\.jks|.*\.keystore|.*\.p12|.*\.pem)$")
IZINLI_DOSYA = {"android/app/debug.keystore"}  # RN şablonunun herkese açık hata ayıklama anahtarı

bulgu = []
for yol in izlenen_dosyalar():
    if YASAK_DOSYA.search(yol) and yol not in IZINLI_DOSYA:
        bulgu.append(f"{yol}: izlenmemesi gereken dosya türü")
        continue
    tam = os.path.join(KOK, yol)
    try:
        with open(tam, "rb") as f:
            ham = f.read()
    except OSError:
        continue
    if b"\0" in ham[:8000]:
        continue
    metin = ham.decode("utf-8", "replace")
    for no, satir in enumerate(metin.splitlines(), 1):
        for ad, d in DESENLER.items():
            if d.search(satir) and (yol, ad) not in ISTISNA:
                bulgu.append(f"{yol}:{no}: {ad}")

# Sahnelenmiş ama henüz commit'lenmemiş eklemeler (çalışma ağacından farklı olabilir).
fark = subprocess.run(
    ["git", "diff", "--cached", "-U0", "--no-color"], cwd=KOK,
    capture_output=True, text=True,
).stdout
dosya = None
for satir in fark.splitlines():
    if satir.startswith("+++ b/"):
        dosya = satir[6:]
    elif satir.startswith("+") and not satir.startswith("+++"):
        for ad, d in DESENLER.items():
            if d.search(satir) and (dosya, ad) not in ISTISNA:
                bulgu.append(f"{dosya} (index): {ad}")

if bulgu:
    for b in sorted(set(bulgu)):
        print(f"   {b}")
    bitir(KIRMIZI, f"gizli_deger: {len(set(bulgu))} isabet")
bitir(YESIL, f"gizli_deger: 0 isabet ({len(DESENLER)} desen, {len(ISTISNA)} gerekçeli istisna)")
