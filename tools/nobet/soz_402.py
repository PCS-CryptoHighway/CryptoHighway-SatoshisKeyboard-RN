#!/usr/bin/env python3
"""
SÖZ 402 NÖBETİ — KARAR 120 RN dilimi · DERSLER KARAR 120 a · b · d (+ 57 d · 59 b · 118 a/e/f)
(RN Blok 402 `sk-rn-soz-402`; not `KARAR-NOTU-120-COPY-TECHIZAT-2026-10-22.md` §1 · §2 · §4;
 iOS eşi Blok 395 `soz_395_guard` (sk f3821ffa, onay 88))

═══ NEDEN ═════════════════════════════════════════════════════════════════
 (a) Aynı Copy/Boost Scroll iki motoru besler: CH teçhizatında Copy +9'a kadar, Boost +%5/scroll; SK
 klavyesinde ve Quantum Reforge Master'ında Copy her adımda, tek Boost %100. RN tabloları iOS'tan üretilir
 (`magaza/dil/cikar.mjs`); iOS 395 baytı RN'ye inmemişti. (b) equipment/gear/loadout rolünün TR sözü
 «teçhizat»; RN'de «kuşam», «kurulum» ve TR ekranda İngilizce «LOADOUT» kalmıştı (A7: iki sabit literal +
 onları anan ⓘ). (d) «Her upgrade»: RN'de 0 (ikizler zaten «yükseltme»); geri dönerse 🔴.

═══ YASALAR ═══════════════════════════════════════════════════════════════
  R1 ÇAPA — iOS f3821ffa'dan üretilen TR 7 + EN 5 değer bayt bayt (magaza · rehber · sefer `dil/`);
     A7 anahtarı `lfa.loadout.title` EN «LOADOUT» · TR «TEÇHİZAT» (= iOS `EQUIPMENT` TR); ⓘ
     `lfa.laser.info.loadoutTitle/Body` TR yeni bayt (118 e: cümle düğmeyi ekrandaki adıyla anar).
  R2 MOTOR — beş scroll satırı iki motoru adıyla söyler: TR «teçhizat» + «klavye», EN "equipment" +
     "keyboard"; EN'de bozuk "(x +" 0.
  R3 SÖZ — RN TR tabloları + ⓘ TR aynası: «donanım» 0 · «kuşam» 0 · «kuşanım» 0 · EN'i equipment/gear/
     loadout diyen değerde «kurulum» 0 · «Her upgrade» 0 · TR değerde büyük harf LOADOUT/EQUIPMENT/GEAR 0.
     Server'ın Sefer satırları iOS 415 (`sk` d3d45916) aynasıyla üretilir: A4 `sefer.reject.bought` (Server
     400 `satinAlinmisRetTr`, onay 90) · `sefer.empty` TR + EN (Server 417 `bosDurumTr/En`, KARAR 124, onay 98).
  R1b SERVER — bu satırlar Server `sefer.icerik.ts` alanlarıyla bayt bayt (kök `SK_SOZ402_SERVER` → `../Server`;
     okunamazsa 🔴 ölçülemedi).
  R4 LİTERAL — `ControlDeck.tsx` · `LoadoutBody.tsx` başlığı `t('lfa.loadout.title')`; JSX'te düz
     `>LOADOUT<` 0.
  R5 DEFTER — 10-22 kuralı: iOS'ta onaylı satırla bayt-eşit RN satırı (`soz402_onayli.txt`) deftere
     düşmez (A4: Server baytı, onay 90 ONAY — aynı kural); iOS'ta eşi olmayan yeni TR satırı onaysız deftere doğar
     (yazan çıkaramaz — KARAR 81 c). Onay 92 (`DENETIM-TR-ONAY-92-RN-2026-10-23.md`) ⓘ iki satırı ONAY'ladı →
     onaylı defterde, baytı `ONAY_92` sha'sıyla çivili; bayt değişirse satır onaysıza döner. Ters kural: satır iki defterde birden 🔴 · onaylı satır onaysıza dönerse 🔴 ·
     çapasız defter satırı 🔴 · çapa satırı iki defterde de yoksa 🔴.
  V1 VAKUM — TR değer ≥ 3000 · ⓘ TR yaprak ≥ 1000.
"""
from __future__ import annotations
import json
import os
import pathlib
import hashlib
import re
import sys

BURASI = pathlib.Path(__file__).resolve().parent
KOK = pathlib.Path(os.environ.get("SK_SOZ402_KOK") or BURASI.parents[1])
DEFTER_DIZIN = pathlib.Path(os.environ.get("SK_SOZ402_DEFTER") or BURASI)

MAG = "src/sk/ekranlar/magaza/dil"
REH = "src/sk/ekranlar/rehber/dil"
SEF = "src/sk/ekranlar/sefer/dil"
LOC = "src/localization/locales"
BILGI_TR = "src/sk/bilgi/icerik-tr"
LITERAL = ("src/components/LFAGame/ControlDeck.tsx", "src/components/Sheet/LoadoutBody.tsx")

# iOS f3821ffa (Blok 395) baytı — RN'de `uret`/`cikar` ile üretildi, elle yazılmadı.
IOS_TR = {
    (f"{MAG}/tr.json", "guide.forge.i4"): "Copy Scroll feda eşyasının yerine geçer: klavyede ve Quantum Reforge Master'ında her adımda; teçhizatta yalnız Standard'da +9'a kadar — Paragon geçişi ve üstü gerçek feda ister.",
    (f"{MAG}/tr.json", "subs.basic.fp4"): "3x Copy Scroll (feda yerine geçer: klavyede her adım, teçhizatta +9'a kadar)",
    (f"{MAG}/tr.json", "guide.forge.i3"): "Boost Scroll: teçhizatta her biri +%5 başarı şansı (en çok +%25); klavyede ve Quantum Reforge Master'ında tek Boost Scroll şansı %100 yapar.",
    (f"{MAG}/tr.json", "subs.basic.fp3"): "3x Boost Scroll (teçhizatta her biri +%5, klavyede %100 başarı)",
    (f"{MAG}/tr.json", "purchase.starter.item2"): "3x Boost Scroll (teçhizatta her biri +%5, klavyede %100 başarı)",
    (f"{MAG}/tr.json", "subs.basic.fp2"): "Reforge'a hazır 1 taban teçhizat",
    (f"{REH}/tr.json", "lfa.tut.nav.equip.sub"): "Rozet yuvaları ve teçhizat",
    (f"{SEF}/tr.json", "sefer.a11y.send"): "Sefere yolla. Dönene kadar teçhizatından çıkar.",
    # A7: iOS `"EQUIPMENT" = "TEÇHİZAT"` (Blok 382, onay 82) ile bayt-eşit.
    (f"{LOC}/tr.json", "lfa.loadout.title"): "TEÇHİZAT",
}
# Server'ın satırları (iOS 415 d3d45916 aynası; Server `sk` a1f56094): A4 400 `satinAlinmisRetTr` (56072f9890fe, onay 90) ·
# `sefer.empty` 417 `bosDurumTr` (bd509ec9ddc8) / `bosDurumEn` (050ffc249bb3), onay 98 ONAY.
SERVER_TR = {
    (f"{SEF}/tr.json", "sefer.reject.bought"): "Satın alınmış teçhizat sefere girmez. Yalnız kazandığın gider.",
    (f"{SEF}/tr.json", "sefer.empty"): "Sefere yollayacak teçhizat yok. Yol yalnız kazandığını alır: LFA'da düşen ya da tablonun ödediği teçhizat.",
}
SERVER_EN = {
    (f"{SEF}/en.json", "sefer.empty"): "Nothing to send out yet. The road takes only what you won — gear dropped in LFA, or gear the board paid you.",
}
# RN anahtarı → Server `sefer.icerik.ts` alanı.
SERVER_ALAN = {"sefer.reject.bought": ("satinAlinmisRetTr",), "sefer.empty": ("bosDurumTr", "bosDurumEn")}
SERVER_KAYNAK = "src/features/sefer/sefer.icerik.ts"
# iOS'ta eşi olmayan RN satırı (ⓘ) — onay 92 ONAY (sha256[:12]); başka göz okudu, bayt bu sha'dan saparsa 🔴.
RN_TR = {
    (f"{LOC}/tr.json", "lfa.laser.info.loadoutTitle"): "🎒 TEÇHİZAT — Eşya Yuvaları",
    (f"{LOC}/tr.json", "lfa.laser.info.loadoutBody"): "3 eşya yuvası var — sunucudaki LFA yuvaların. LFA Classic de aynı yuvaları okur. Bir yuvaya dokun, TEÇHİZAT listesi açılır: eşyaları orada kuşan ya da çıkar. Her eşyanın kendi cümlesi o listedeki kartında durur.",
}
ONAYLI_TR = {**IOS_TR, **SERVER_TR}
ONAY_92 = {"lfa.laser.info.loadoutTitle": "c80112e71135", "lfa.laser.info.loadoutBody": "bc21d8c252de"}
TR_CAPA = {**ONAYLI_TR, **RN_TR}
EN_CAPA = {
    (f"{MAG}/en.json", "guide.forge.i4"): "Copy Scrolls replace the sacrifice item: on keyboards and Quantum Reforge Masters at every step; on equipment only on Standard, up to +9 — the Paragon step and above need a real sacrifice.",
    (f"{MAG}/en.json", "subs.basic.fp4"): "3x Copy Scroll (replaces the sacrifice: every step on keyboards, up to +9 on equipment)",
    (f"{MAG}/en.json", "guide.forge.i3"): "Boost Scrolls: +5% success chance each on equipment (max +25%); on keyboards and Quantum Reforge Masters one Boost Scroll makes it 100%.",
    (f"{MAG}/en.json", "subs.basic.fp3"): "3x Boost Scroll (+5% each on equipment, 100% on keyboards)",
    (f"{MAG}/en.json", "purchase.starter.item2"): "3x Boost Scroll (+5% each on equipment, 100% on keyboards)",
    (f"{LOC}/en.json", "lfa.loadout.title"): "LOADOUT",
    **SERVER_EN,
}
MOTOR = ("guide.forge.i4", "subs.basic.fp4", "guide.forge.i3", "subs.basic.fp3", "purchase.starter.item2")

DISARI = re.compile(r"(^|/)(node_modules|\.git|android|ios|build|coverage|Arsiv|karne|tools|__tests__|__mocks__)(/|$)|\.test\.")
SOZ = re.compile(r"(?<![\wçğıöşü])(donanım|kuşam|kuşanım)")
KURULUM = re.compile(r"(?<![\wçğıöşü])kurulum")
ROL_EN = re.compile(r"(?i)\b(equipment|gear|loadout)\b")
EN_GORUNUR = re.compile(r"(?<![A-Za-z_.])(LOADOUT|EQUIPMENT|GEAR)(?![A-Za-z_])")
JSX_LIT = re.compile(r">\s*LOADOUT\s*<")


def kucuk(s: str) -> str:
    return s.replace("İ", "i").replace("I", "ı").lower()


def yapraklar(o, yol=""):
    if isinstance(o, dict):
        for a, v in o.items():
            yield from yapraklar(v, f"{yol}.{a}" if yol else a)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            yield from yapraklar(v, f"{yol}[{i}]")
    elif isinstance(o, str):
        yield yol, o


def oku(goreli: str) -> dict[str, str]:
    f = KOK / goreli
    if not f.exists():
        return {}
    try:
        return dict(yapraklar(json.loads(f.read_text(encoding="utf-8"))))
    except Exception:
        return {}


def tr_tablolari() -> list[str]:
    out = []
    for kok, dizinler, dosyalar in os.walk(KOK):
        rel = os.path.relpath(kok, KOK)
        rel = "" if rel == "." else rel
        dizinler[:] = sorted(d for d in dizinler if not DISARI.search((rel + "/" + d).lstrip("/") + "/"))
        for ad in sorted(dosyalar):
            g = (rel + "/" + ad).lstrip("/")
            if ad == "tr.json" and g.startswith("src/") and not DISARI.search(g):
                out.append(g)
    return out


def defter_oku(ad: str, bulgu: list[str]) -> set[tuple[str, str]]:
    f = DEFTER_DIZIN / ad
    if not f.exists():
        bulgu.append(f"R5 {ad} yok (ölçülemedi, temiz değil)")
        return set()
    s: set[tuple[str, str]] = set()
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
    tablolar = {g: oku(g) for g in tr_tablolari()}
    tr_sayi = sum(len(t) for t in tablolar.values())

    # R1
    for (g, k), bek in TR_CAPA.items():
        v = tablolar.get(g, {}).get(k)
        if v != bek:
            bulgu.append(f"R1 TR {g}:{k} «{(v or '—')[:60]}» ≠ «{bek[:60]}»")
    en_cache: dict[str, dict[str, str]] = {}
    for (g, k), bek in EN_CAPA.items():
        v = en_cache.setdefault(g, oku(g)).get(k)
        if v != bek:
            bulgu.append(f"R1 EN {g}:{k} «{(v or '—')[:60]}» ≠ «{bek[:60]}»")

    # R1b
    sk = pathlib.Path(os.environ.get("SK_SOZ402_SERVER") or KOK.parent / "Server") / SERVER_KAYNAK
    st = sk.read_text(encoding="utf-8") if sk.exists() else ""
    server_capa = {**SERVER_TR, **SERVER_EN}
    for (g, k), bek in server_capa.items():
        alan = next(a for a in SERVER_ALAN[k] if a.endswith("En" if g.endswith("en.json") else "Tr"))
        sm = re.search(alan + r"""\s*:\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")""", st)
        if not sm:
            bulgu.append(f"R1b Server {sk} {alan} okunamadı (ölçülemedi, temiz değil)")
        elif (sm.group(1) if sm.group(1) is not None else sm.group(2)) != bek:
            bulgu.append(f"R1b Server {alan} «{(sm.group(1) or sm.group(2))[:60]}» ≠ RN çapası «{bek[:60]}»")

    # R2
    mag_tr, mag_en = tablolar.get(f"{MAG}/tr.json", {}), en_cache.setdefault(f"{MAG}/en.json", oku(f"{MAG}/en.json"))
    for k in MOTOR:
        t, e = kucuk(mag_tr.get(k, "")), mag_en.get(k, "")
        if "teçhizat" not in t or "klavye" not in t:
            bulgu.append(f"R2 TR {k} iki motoru adıyla söylemiyor (teçhizat + klavye) «{t[:60]}»")
        if not re.search(r"(?i)\bequipment\b", e) or not re.search(r"(?i)\bkeyboards?\b", e):
            bulgu.append(f"R2 EN {k} iki motoru adıyla söylemiyor (equipment + keyboard) «{e[:60]}»")
        if "(x +" in e:
            bulgu.append(f"R2 EN {k} bozuk «(x +»")

    # R3
    for g, t in tablolar.items():
        en_t = en_cache.setdefault(g[: -len("tr.json")] + "en.json", oku(g[: -len("tr.json")] + "en.json"))
        for k, v in t.items():
            kv = kucuk(v)
            if SOZ.search(kv):
                bulgu.append(f"R3 {g}:{k} «{SOZ.search(kv).group(1)}» → «{v[:70]}» (KARAR 120 b: teçhizat)")
            if KURULUM.search(kv) and ROL_EN.search(en_t.get(k, "")):
                bulgu.append(f"R3 {g}:{k} teçhizat rolünde «kurulum» → «{v[:70]}»")
            if "her upgrade" in kv:
                bulgu.append(f"R3 {g}:{k} «Her upgrade» (KARAR 120 d: yükseltme)")
            m = EN_GORUNUR.search(v)
            if m:
                bulgu.append(f"R3 {g}:{k} TR'de İngilizce «{m.group(1)}» görünür → «{v[:70]}» (KARAR 120 b: TEÇHİZAT)")
    for k in SERVER_ALAN:
        if "parça" in kucuk(tablolar.get(f"{SEF}/tr.json", {}).get(k, "")):
            bulgu.append(f"R3 {k} «parça» (Server «teçhizat»)")
    bilgi = 0
    for f in sorted((KOK / BILGI_TR).glob("*.json")):
        for yol, v in yapraklar(json.loads(f.read_text(encoding="utf-8"))):
            bilgi += 1
            kv = kucuk(v)
            if SOZ.search(kv) or "her upgrade" in kv:
                bulgu.append(f"R3 ⓘ {f.name} {yol} «{v[:70]}» (Server aynası: Server dilimi gerekir)")

    # R4
    for g in LITERAL:
        f = KOK / g
        src = f.read_text(encoding="utf-8") if f.exists() else ""
        if not src:
            bulgu.append(f"R4 {g} yok (ölçülemedi, temiz değil)")
            continue
        if JSX_LIT.search(src):
            bulgu.append(f"R4 {g} düz «LOADOUT» literali (TR ekranda İngilizce) → t('lfa.loadout.title')")
        if "t('lfa.loadout.title')" not in src:
            bulgu.append(f"R4 {g} başlığı t('lfa.loadout.title') değil")

    # R5
    onaysiz = defter_oku("soz402_onaysiz_tr.txt", bulgu)
    onayli = defter_oku("soz402_onayli.txt", bulgu)
    for a in sorted(onaysiz & onayli):
        bulgu.append(f"R5 {a[1]} hem onaysız hem onaylı — ters kural")
    for a in sorted(onaysiz & set(ONAYLI_TR)):
        bulgu.append(f"R5 {a[1]} iOS/Server'da onaylı bayt-eşit satır onaysız deftere düştü — ters kural (10-22)")
    for a in sorted(onayli & set(RN_TR)):
        if a[1] not in ONAY_92:
            bulgu.append(f"R5 {a[1]} iOS'ta eşi yok ve onay 92'de değil; onaylıya yazan taşıyamaz (KARAR 81 c)")
        elif hashlib.sha256(RN_TR[a].encode()).hexdigest()[:12] != ONAY_92[a[1]]:
            bulgu.append(f"R5 {a[1]} baytı onay 92 sha'sından sapıyor — onaylı kalamaz")
    for a in sorted(set(RN_TR) - onayli):
        if a[1] in ONAY_92:
            bulgu.append(f"R5 {a[1]} onay 92 ONAY'ladı; onaylı defterde olmalı")
    for a in sorted((onaysiz | onayli) - set(TR_CAPA)):
        bulgu.append(f"R5 çapasız defter satırı {a[0]}\t{a[1]}")
    for a in sorted(set(TR_CAPA) - onaysiz - onayli):
        bulgu.append(f"R5 {a[1]} iki defterde de yok (yazan çıkaramaz)")

    # V1
    if tr_sayi < 3000 or bilgi < 1000:
        bulgu.append(f"V1 VAKUM TR değer {tr_sayi} (≥3000) · ⓘ TR yaprak {bilgi} (≥1000)")

    ozet = (f"TR tablo {len(tablolar)} · TR değer {tr_sayi} · ⓘ yaprak {bilgi} · çapa TR {len(TR_CAPA)} + EN {len(EN_CAPA)} · "
            f"Server {len(SERVER_TR)} · onaylı {len(onayli)} · onaysız {len(onaysiz)}")
    if bulgu:
        for b in bulgu:
            print("🔴", b)
        print(f"🔴 soz_402: {len(bulgu)} bulgu [{ozet}]")
        return 1
    print(f"✅ soz_402: scroll iki motor adıyla · teçhizat (DONANIM/kuşam/Kuşanım/kurulum/LOADOUT 0) · "
          f"lfa.loadout.title · onaylı {len(onayli)} · onaysız {len(onaysiz)} (onay 92 2/2) [{ozet}]")
    return 0


if __name__ == "__main__":
    sys.exit(main())
