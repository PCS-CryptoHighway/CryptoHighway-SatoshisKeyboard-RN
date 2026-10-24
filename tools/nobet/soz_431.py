#!/usr/bin/env python3
"""
SÖZ 431 NÖBETİ — ⓘ kartı düğmeyi ekrandaki adıyla anar · DERSLER KARAR 118 e (+ 91 · 122 c B-3)
(RN Blok 431 `sk-rn-bilgi-431`; RN 428 `lfa.deck.upgrade` TR «YÜKSELT» sonrası; iOS'ta ⓘ ikizi YOK — ölçüldü)

═══ NEDEN ═════════════════════════════════════════════════════════════════
 ControlDeck düğmesi TR'de iki satır okunur: `t('lfa.deck.upgrade')` «YÜKSELT» + sabit «LASERS» (KANONIK, iki
 dilde aynı). Laser ⓘ kartı ise TR'de hâlâ «UPGRADE» ve «"UPGRADE LASERS"» diyordu: oyuncu ekranda olmayan bir
 düğmeyi arar. EN dokunulmaz (EN «UPGRADE LASERS» zaten ekrandaki ad).

═══ YASALAR ═══════════════════════════════════════════════════════════════
  R1 ÇAPA — TR `lfa.laser.info.upgradeTitle` · `upgradeBody` yeni bayt; EN iki satır eski sözünde (461b: EN gövde
     yalnız tırnağı “ ” oldu, KARAR 118 e — `tirnak_461b.py` T2).
  R2 AD — TR ⓘ düğmeyi canlı adlarla anar: kart başlığı ve gövdesi `lfa.deck.upgrade` TR değerini, gövde ayrıca
     ControlDeck alt satır literalini («LASERS») taşır; TR ⓘ'de «UPGRADE» 0. ControlDeck alt satırı değişirse ya da
     `lfa.deck.upgrade` değişirse 🔴 (ad ikisinden ölçülür, sabit yazılmaz).
  R3 TIRNAK — TR ⓘ satırlarında düz " 0, düğme adı “ ” içinde (KARAR 91).
  R5 DEFTER — iOS'ta eşi yok → iki TR satırı onaysız doğdu (yazan çıkaramaz — KARAR 81 c). Onay 99
     (`DENETIM-TR-ONAY-99-RN-2026-10-23.md`, 2 ONAY) → onaylı, bayt `ONAY_99` sha'sıyla çivili. Ters kural: onaylıdan
     düşerse 🔴 · bayt sha'dan saparsa 🔴 · iki defterde 🔴 · çapasız satır 🔴 · defter yok 🔴.
"""
from __future__ import annotations
import hashlib
import json
import os
import pathlib
import re
import sys

BURASI = pathlib.Path(__file__).resolve().parent
KOK = pathlib.Path(os.environ.get("SK_SOZ431_KOK") or BURASI.parents[1])
DEFTER_DIZIN = pathlib.Path(os.environ.get("SK_SOZ431_DEFTER") or BURASI)

LOC = "src/localization/locales"
DECK = "src/components/LFAGame/ControlDeck.tsx"
TR_CAPA = {
    (f"{LOC}/tr.json", "lfa.laser.info.upgradeTitle"): "🔧 YÜKSELT — Lazer Satın Al",
    (f"{LOC}/tr.json", "lfa.laser.info.upgradeBody"): "Alt paneldeki “YÜKSELT LASERS” düğmesine bas → lazer mağazası açılır. 10 farklı lazer kademesi mevcut. Her lazer satın aldığında maliyeti %15 artar. Kombo harcayarak lazer satın alırsın — yatırım yap ki daha hızlı kazanasın.",
}
ONAY_99 = {"lfa.laser.info.upgradeTitle": "281d1f4e3424", "lfa.laser.info.upgradeBody": "0f1ecab9e983"}
EN_CAPA = {
    (f"{LOC}/en.json", "lfa.laser.info.upgradeTitle"): "🔧 UPGRADE — Buy Lasers",
    (f"{LOC}/en.json", "lfa.laser.info.upgradeBody"): "Press the “UPGRADE LASERS” button on the bottom panel → the laser shop opens. There are 10 different laser tiers. Each laser you buy raises its cost by 15%. You buy lasers by spending combo — invest so you can earn faster.",
}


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


def defter_oku(ad: str, bulgu: list[str]) -> set[tuple[str, str]]:
    f = DEFTER_DIZIN / ad
    if not f.exists():
        bulgu.append(f"R5 {ad} yok (ölçülemedi, temiz değil)")
        return set()
    s = set()
    for satir in f.read_text(encoding="utf-8").splitlines():
        if satir.strip() and not satir.startswith("#"):
            p = satir.split("\t")
            if len(p) != 2:
                bulgu.append(f"R5 {ad} satırı 2 sütun değil: {satir[:60]}")
                continue
            s.add((p[0], p[1]))
    return s


def main() -> int:
    bulgu: list[str] = []
    tr, en = tablo(f"{LOC}/tr.json"), tablo(f"{LOC}/en.json")
    for capa, t in ((TR_CAPA, tr), (EN_CAPA, en)):
        for (g, k), bek in capa.items():
            if t.get(k) != bek:
                bulgu.append(f"R1 {g}:{k} «{(t.get(k) or '—')[:60]}» ≠ «{bek[:60]}»")

    # R2 — ad ekrandan ölçülür
    deck = (KOK / DECK).read_text(encoding="utf-8") if (KOK / DECK).exists() else ""
    m = re.search(r"upgradeSubLabel\}>([^<{]+)</Text>", deck)
    ust = tr.get("lfa.deck.upgrade")
    if not deck or not m or not ust or "t('lfa.deck.upgrade')" not in deck:
        bulgu.append(f"R2 düğme adı ölçülemedi ({DECK} alt satır literali / lfa.deck.upgrade) — temiz değil")
    else:
        tam = f"{ust} {m.group(1).strip()}"
        baslik = tr.get("lfa.laser.info.upgradeTitle", "")
        govde = tr.get("lfa.laser.info.upgradeBody", "")
        if ust not in baslik:
            bulgu.append(f"R2 upgradeTitle düğme adını «{ust}» taşımıyor «{baslik[:50]}»")
        if f"“{tam}”" not in govde:
            bulgu.append(f"R2 upgradeBody düğmeyi ekrandaki tam adıyla anmıyor «“{tam}”» (KARAR 118 e)")
    for k in ("lfa.laser.info.upgradeTitle", "lfa.laser.info.upgradeBody"):
        v = tr.get(k, "")
        if "UPGRADE" in v:
            bulgu.append(f"R2 TR {k} «UPGRADE» (ekranda YÜKSELT)")
        # R3
        if '"' in v:
            bulgu.append(f"R3 TR {k} düz \" (KARAR 91: “ ”)")

    # R5
    onaysiz = defter_oku("soz431_onaysiz_tr.txt", bulgu)
    onayli = defter_oku("soz431_onayli.txt", bulgu)
    for a in sorted(onaysiz & onayli):
        bulgu.append(f"R5 {a[1]} hem onaysız hem onaylı — ters kural")
    for a in sorted(onayli & set(TR_CAPA)):
        if a[1] not in ONAY_99:
            bulgu.append(f"R5 {a[1]} iOS'ta eşi yok ve onay 99'da değil; onaylıya yazan taşıyamaz (KARAR 81 c)")
        elif hashlib.sha256(tr.get(a[1], "").encode()).hexdigest()[:12] != ONAY_99[a[1]]:
            bulgu.append(f"R5 {a[1]} baytı onay 99 sha'sından sapıyor — onaylı kalamaz")
    for a in sorted(set(TR_CAPA) - onayli):
        if a[1] in ONAY_99:
            bulgu.append(f"R5 {a[1]} onay 99 ONAY'ladı; onaylı defterde olmalı")
    for a in sorted((onaysiz | onayli) - set(TR_CAPA)):
        bulgu.append(f"R5 çapasız defter satırı {a[0]}\t{a[1]}")
    for a in sorted(set(TR_CAPA) - onaysiz - onayli):
        bulgu.append(f"R5 {a[1]} iki defterde de yok (yazan çıkaramaz)")

    ozet = f"çapa TR {len(TR_CAPA)} + EN {len(EN_CAPA)} · onaylı {len(onayli)} · onaysız {len(onaysiz)}"
    if bulgu:
        for b in bulgu:
            print("🔴", b)
        print(f"🔴 soz_431: {len(bulgu)} bulgu [{ozet}]")
        return 1
    print(f"✅ soz_431: ⓘ düğmeyi ekrandaki adıyla anar (“{tam}”) · UPGRADE 0 · düz \" 0 (onay 99 2/2) [{ozet}]")
    return 0


if __name__ == "__main__":
    sys.exit(main())
