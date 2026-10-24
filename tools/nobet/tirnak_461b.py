#!/usr/bin/env python3
"""
TIRNAK 461b NÖBETİ — Laser ⓘ düğmeyi “ ” içinde anar · DERSLER KARAR 118 e (+ 91)
(RN Blok 461b `sk-rn-ayna-461b`; KUYRUK B563-1; iOS'ta ⓘ ikizi YOK — ölçüldü: `THE CORE`/`OVERLOAD` iOS strings 0)

═══ NEDEN ═════════════════════════════════════════════════════════════════
 KARAR 118 e: çift tırnak her dilde “ ” (komut örneğindeki düz " kalır; ⓘ gövdesi komut örneği değildir).
 Blok 431 yalnız TR `upgradeBody`yi düzeltti; EN `tapBody` · `upgradeBody` · `overloadBody` ve TR `tapBody` ·
 `overloadBody` hâlâ düz " taşıyordu.

═══ YASALAR ═══════════════════════════════════════════════════════════════
  T1 TIRNAK — `lfa.laser.info.*` EN + TR: düz " 0.
  T2 ÇAPA — beş satır yeni baytında (yalnız işaret değişti; söz aynı), düğme adı “ ” içinde.
  T3 DEFTER — iOS'ta eşi yok → iki TR satırı onaysız doğdu (yazan çıkaramaz — KARAR 81 c). Onay 111 → ikisi
     `tirnak461b_onayli.txt` + `ONAY` sha'sı; onaysız 0. Ters kural: onaylı ama sha'sız 🔴 · sha'dan sapan 🔴 · iki defterde 🔴 ·
     çapasız satır 🔴 · defterde yok 🔴 · defter yok 🔴.
"""
from __future__ import annotations
import hashlib
import json
import os
import pathlib
import sys

BURASI = pathlib.Path(__file__).resolve().parent
KOK = pathlib.Path(os.environ.get("SK_TIRNAK461B_KOK") or BURASI.parents[1])
DEFTER_DIZIN = pathlib.Path(os.environ.get("SK_TIRNAK461B_DEFTER") or BURASI)

LOC = "src/localization/locales"
ONEK = "lfa.laser.info."
EN_CAPA = {
    "lfa.laser.info.tapBody": "Each time you tap the “THE CORE” component in the middle, your combo counter goes up by CPT (Combo Per Tap). Default CPT = 1. This value increases as you buy CPT-type lasers. Floating text numbers appear at the tap position.",
    "lfa.laser.info.upgradeBody": "Press the “UPGRADE LASERS” button on the bottom panel → the laser shop opens. There are 10 different laser tiers. Each laser you buy raises its cost by 15%. You buy lasers by spending combo — invest so you can earn faster.",
    "lfa.laser.info.overloadBody": "Hold the red “OVERLOAD” button on the bottom panel for 1.5 seconds. The whole game resets — lasers, combo, everything — and a new cycle begins. Nothing is paid out: the laser game is a local idle loop and virtual $ comes only from the server: LFA Ultimate and Laser Yield.",
}
TR_CAPA = {
    "lfa.laser.info.tapBody": "Ortadaki “THE CORE” bileşenine her dokunduğunda kombo sayacın CPT (vuruş başına kombo) kadar artar. Varsayılan CPT = 1'dir. CPT tipi lazerler satın aldıkça bu değer artar. Dokunduğun yerde uçan rakamlar görünür.",
    "lfa.laser.info.overloadBody": "Alt paneldeki kırmızı “OVERLOAD” düğmesini 1,5 saniye basılı tut. Tüm oyun sıfırlanır — lazerler, kombo, her şey — ve yeni bir döngü başlar. Hiçbir ödeme yapılmaz: lazer oyunu yerel bir idle döngüsüdür, sanal $ yalnız sunucudan gelir: LFA Ultimate ve Laser Verimi.",
}
AD = {"lfa.laser.info.tapBody": "“THE CORE”", "lfa.laser.info.upgradeBody": "“UPGRADE LASERS”", "lfa.laser.info.overloadBody": "“OVERLOAD”"}
# Onay 111 (DENETIM-TR-ONAY-111-RN-461B-TIRNAK-2026-10-24.md, 5/5 ONAY): TR sha256[:12]. EN 3 bayt da onaylı
# (tapBody 56db28f5a781 · upgradeBody e1bf9d1d870d · overloadBody 50bb6e5e6ee8) ve EN_CAPA'da bayt bayt çivili.
ONAY: dict[str, str] = {"lfa.laser.info.tapBody": "44b36a681006", "lfa.laser.info.overloadBody": "3673d2092413"}


def yapraklar(o, yol=""):
    if isinstance(o, dict):
        for a, v in o.items():
            yield from yapraklar(v, f"{yol}.{a}" if yol else a)
    elif isinstance(o, str):
        yield yol, o


def tablo(g: str) -> dict[str, str]:
    f = KOK / g
    try:
        return dict(yapraklar(json.loads(f.read_text(encoding="utf-8")))) if f.exists() else {}
    except Exception:
        return {}


def defter_oku(ad: str, bulgu: list[str]) -> set[str]:
    f = DEFTER_DIZIN / ad
    if not f.exists():
        bulgu.append(f"T3 {ad} yok (ölçülemedi, temiz değil)")
        return set()
    s = set()
    for satir in f.read_text(encoding="utf-8").splitlines():
        if satir.strip() and not satir.startswith("#"):
            p = satir.split("\t")
            if len(p) != 2 or p[0] != f"{LOC}/tr.json":
                bulgu.append(f"T3 {ad} satırı `{LOC}/tr.json<TAB>anahtar` değil: {satir[:60]}")
                continue
            s.add(p[1])
    return s


def main() -> int:
    bulgu: list[str] = []
    tablolar = {"en": tablo(f"{LOC}/en.json"), "tr": tablo(f"{LOC}/tr.json")}
    for dil, t in tablolar.items():
        info = {k: v for k, v in t.items() if k.startswith(ONEK)}
        if not info:
            bulgu.append(f"T1 {dil}: {ONEK}* yok (ölçülemedi, temiz değil)")
        for k, v in sorted(info.items()):
            if '"' in v:
                bulgu.append(f"T1 {dil} {k}: düz \" (KARAR 118 e: “ ”)")
    for dil, capa in (("en", EN_CAPA), ("tr", TR_CAPA)):
        for k, bek in capa.items():
            v = tablolar[dil].get(k)
            if v != bek:
                bulgu.append(f"T2 {dil} {k} «{(v or '—')[:60]}» ≠ çapa «{bek[:60]}»")
            elif AD[k] not in v:
                bulgu.append(f"T2 {dil} {k}: düğme adı “ ” içinde değil")

    onaysiz = defter_oku("tirnak461b_onaysiz_tr.txt", bulgu)
    onayli = defter_oku("tirnak461b_onayli.txt", bulgu)
    for k in sorted(onaysiz & onayli):
        bulgu.append(f"T3 {k} hem onaysız hem onaylı — ters kural")
    for k in sorted(onayli & set(TR_CAPA)):
        if k not in ONAY:
            bulgu.append(f"T3 {k} onay sha'sı yok; onaylıya yazan taşıyamaz (KARAR 81 c)")
        elif hashlib.sha256(tablolar["tr"].get(k, "").encode()).hexdigest()[:12] != ONAY[k]:
            bulgu.append(f"T3 {k} baytı onay sha'sından sapıyor — onaylı kalamaz")
    for k in sorted(set(TR_CAPA) - onayli):
        if k in ONAY:
            bulgu.append(f"T3 {k} onaylandı; onaylı defterde olmalı")
    for k in sorted((onaysiz | onayli) - set(TR_CAPA)):
        bulgu.append(f"T3 çapasız defter satırı {k}")
    for k in sorted(set(TR_CAPA) - onaysiz - onayli):
        bulgu.append(f"T3 {k} iki defterde de yok (yazan çıkaramaz)")

    ozet = f"çapa EN {len(EN_CAPA)} + TR {len(TR_CAPA)} · onaylı {len(onayli)} · onaysız {len(onaysiz)}"
    if bulgu:
        for b in bulgu:
            print("🔴", b)
        print(f"🔴 tirnak_461b: {len(bulgu)} bulgu [{ozet}]")
        return 1
    print(f"✅ tirnak_461b: Laser ⓘ düz \" 0 · düğme adı “ ” içinde [{ozet}]")
    return 0


if __name__ == "__main__":
    sys.exit(main())
