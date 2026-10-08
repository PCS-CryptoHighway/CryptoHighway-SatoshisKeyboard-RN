#!/usr/bin/env python3
"""Uyanış aynası ↔ kaynaklar (A-8).

`tools/sk-uyanis/ayna.mjs --dogrula` yeniden üretir ve karşılaştırır:
  · src/sk/uyanis/dil/{en,tr}.json        ← iOS SKUyanis.strings + sk.iz.* + misafir anahtarları
  · src/sk/uyanis/yasal/disclaimer.ayna.json ← Server disclaimer.config.ts (HUKUKİ METİN, bayt bayt)
  · src/sk/uyanis/iz/sayfalar.json        ← iOS SKKaynakIziSayfalari.swift
Ayrıca EN↔TR anahtar eşitliği ve yasal yedekte Jupiter/PAXG maddesi.
Kaynak klasörü yoksa ⚪ ölçülemedi (yeşil değil).
"""
import json
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir  # noqa: E402

# `SK_IOS_KOK` / `SK_AYNA_SERVER`: kardeş çalışma ağacı geride kaldığında kök (ayna.mjs aynı adları okur).
for kardes, ortam in (("IOS", "SK_IOS_KOK"), ("Server", "SK_AYNA_SERVER")):
    if not os.path.isdir(os.environ.get(ortam) or os.path.join(os.path.dirname(KOK), kardes)):
        bitir(OLCULEMEDI, f"sk_uyanis_ayna: {kardes} reposu yok, ayna ölçülemedi")

r = subprocess.run(["node", os.path.join(KOK, "tools", "sk-uyanis", "ayna.mjs"), "--dogrula"],
                   cwd=KOK, capture_output=True, text=True)
if r.returncode == 2:
    bitir(OLCULEMEDI, "sk_uyanis_ayna: kaynak dosya bulunamadı")
kirmizi = []
if r.returncode != 0:
    kirmizi += [s for s in (r.stderr or r.stdout).strip().splitlines() if s]

kat = os.path.join(KOK, "src/sk/uyanis")
en = json.load(open(os.path.join(kat, "dil/en.json"), encoding="utf-8"))
tr = json.load(open(os.path.join(kat, "dil/tr.json"), encoding="utf-8"))
if set(en) ^ set(tr):
    kirmizi.append(f"dil EN↔TR {len(set(en) ^ set(tr))} fark")
yasal = json.load(open(os.path.join(kat, "yasal/disclaimer.ayna.json"), encoding="utf-8"))
if "not affiliated with Jupiter" not in yasal["en"]["firstLaunch"]["body"] or "PAXG" not in yasal["tr"]["firstLaunch"]["body"]:
    kirmizi.append("yasal yedekte Jupiter/PAXG maddesi yok")

if kirmizi:
    for k in kirmizi:
        print(f"   {k}")
    bitir(KIRMIZI, f"sk_uyanis_ayna: {len(kirmizi)} fark — `node tools/sk-uyanis/ayna.mjs` koş (kaynak değiştiyse)")
bitir(YESIL, f"sk_uyanis_ayna: iOS/Server ↔ RN birebir · dil {len(en)}/{len(tr)} · yasal metin bayt bayt")
