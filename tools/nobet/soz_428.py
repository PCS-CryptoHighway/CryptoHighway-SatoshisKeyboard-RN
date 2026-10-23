#!/usr/bin/env python3
"""
SÖZ 428 NÖBETİ — KARAR 122 RN dilimi · DERSLER KARAR 122 (c) B-1 · B-3 · B-4 (+ 59 d · 59 d′)
(RN Blok 428 `sk-rn-baslik-428`; not `KARAR-NOTU-122-BASLIK-AILELERI-2026-10-23.md` §4; iOS eşi Blok 403)

═══ NEDEN ═════════════════════════════════════════════════════════════════
 TR ekranda sabit İngilizce başlık: LFA HUD / yükseltme sheet / mini ekran «COMBO» (mekanik söz KOMBO, 59 d),
 ControlDeck düğmesi «UPGRADE» (düğme fiili Yükselt), grafik çizgisi «ENTRY · LIQ · TRAIL». Cins isim oyuncunun
 diline çevrilir; bayt yeni üretilmez, ikiz anahtardan gelir.

═══ YASALAR ═══════════════════════════════════════════════════════════════
  B1 KOMBO — dört dosyada düz `>COMBO<` 0, başlık `t('lfa.hud.combo')`; `lfa.hud.combo` EN «COMBO» · TR «KOMBO» =
     ikiz RN `clash.card.combo` (lonca, iOS'tan üretilir) = iOS `laser.hud.combo`. 59 d′: rehber merdiven basamak
     adları `◇  COMBO  ◇` · `◇  HIGH COMBO  ◇` EN kalır (sayı ≥ 2; KOMBO'ya çevrilirse 🔴).
  B3 YÜKSELT — ControlDeck düz `>UPGRADE<` 0, düğme `t('lfa.deck.upgrade')` EN «UPGRADE» · TR «YÜKSELT». İkiz
     (iOS `Upgrade` · RN `settingsScreen.premium.upgradeCta`) «Yükselt» küçük harfli; stilde büyütme yasak
     (`tr_bicim` b_ham_stil · KARAR 110 e) → büyük harf bayt yeni → onaysız doğdu; onay 93
     (`DENETIM-TR-ONAY-93-RN-2026-10-23.md`) ONAY → onaylı, bayt `ONAY_93` sha'sıyla çivili. Ölçü: TR bayt =
     ikizin TR büyük harfi (i/ı yok) ve upgradeLabel'da textTransform 0.
  B4 GRAFİK — `cizgiler.ts` poz.entry/liq/trail başlığı `tT('sk.terminal.poz.entry|liq|trail')`; 'ENTRY' · 'LIQ' ·
     'TRAIL' literali 0; terminal TR tablosu giriş · lik · izleyen stop (iOS'tan üretilir).
  B5 KANONIK — `tools/ch-dil/sabitDize.ts` KANONIK'te COMBO ve UPGRADE yok (TR'de farklı söz; geri girerse literal
     sessiz geçer).
  R5 DEFTER — yeni TR satırları ikizle bayt-eşit → `soz428_onayli.txt` (10-22 kuralı); `soz428_onaysiz_tr.txt` boş.
     Ters kural: satır iki defterde 🔴 · onaylı satır onaysıza dönerse 🔴 · çapasız satır 🔴 · defter yok 🔴.
"""
from __future__ import annotations
import hashlib
import json
import os
import pathlib
import re
import sys

BURASI = pathlib.Path(__file__).resolve().parent
KOK = pathlib.Path(os.environ.get("SK_SOZ428_KOK") or BURASI.parents[1])
DEFTER_DIZIN = pathlib.Path(os.environ.get("SK_SOZ428_DEFTER") or BURASI)

LOC = "src/localization/locales"
LONCA = "src/sk/ekranlar/lonca/dil"
TERM = "src/sk/terminal/dil"
KOMBO_DOSYA = ("src/components/LFAGame/HUD.tsx", "src/components/LFAGame/UpgradeModal.tsx",
               "src/components/Sheet/UpgradeBody.tsx", "src/screens/LFAMiniScreen/index.tsx")
DECK = "src/components/LFAGame/ControlDeck.tsx"
CIZGI = "src/sk/terminal/grafik/cizgiler.ts"
REHBER = "src/sk/ekranlar/rehber/icerik.ts"
KANONIK = "tools/ch-dil/sabitDize.ts"

# (dosya, anahtar) → (ikiz dosya, ikiz anahtar, beklenen bayt)
TR_CAPA = {
    (f"{LOC}/tr.json", "lfa.hud.combo"): (f"{LONCA}/tr.json", "clash.card.combo", "KOMBO"),
}
# İkizle bayt-eşit olmayan yeni TR satırı (büyük harf) — onay 93 ONAY (sha256[:12]); bayt saparsa 🔴.
RN_TR = {(f"{LOC}/tr.json", "lfa.deck.upgrade"): "YÜKSELT"}
ONAY_93 = {"lfa.deck.upgrade": "94411e47dd3c"}
IKIZ_BUYUK = {(f"{LOC}/tr.json", "lfa.deck.upgrade"): (f"{LOC}/tr.json", "settingsScreen.premium.upgradeCta")}
EN_CAPA = {
    (f"{LOC}/en.json", "lfa.hud.combo"): (f"{LONCA}/en.json", "clash.card.combo", "COMBO"),
    (f"{LOC}/en.json", "lfa.deck.upgrade"): (f"{LOC}/en.json", "lfa.deck.upgrade", "UPGRADE"),
}
GRAFIK = {"poz.entry": ("sk.terminal.poz.entry", "giriş"), "poz.liq": ("sk.terminal.poz.liq", "lik"),
          "poz.trail": ("sk.terminal.poz.trail", "izleyen stop")}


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


def oku(g: str) -> str:
    f = KOK / g
    return f.read_text(encoding="utf-8") if f.exists() else ""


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
    for capa in (TR_CAPA, EN_CAPA):
        for (g, k), (ig, ik, bek) in capa.items():
            v, iv = tablo(g).get(k), tablo(ig).get(ik)
            if v != bek:
                bulgu.append(f"B1/B3 {g}:{k} «{v or '—'}» ≠ «{bek}»")
            if iv != bek:
                bulgu.append(f"B1/B3 ikiz {ig}:{ik} «{iv or '—'}» ≠ «{bek}» (ikiz değişti, yeniden ölç)")

    for (g, k), bek in RN_TR.items():
        v = tablo(g).get(k)
        ig, ik = IKIZ_BUYUK[(g, k)]
        iv = tablo(ig).get(ik) or ""
        if v != bek:
            bulgu.append(f"B3 {g}:{k} «{v or '—'}» ≠ «{bek}»")
        if "i" in iv.lower() or iv.replace("ü", "Ü").upper() != bek:
            bulgu.append(f"B3 ikiz {ik} «{iv}» büyük harfi «{bek}» değil (ikiz değişti, yeniden ölç)")

    # B1
    for g in KOMBO_DOSYA:
        src = oku(g)
        if not src:
            bulgu.append(f"B1 {g} yok (ölçülemedi, temiz değil)")
            continue
        if re.search(r">\s*COMBO\s*<", src):
            bulgu.append(f"B1 {g} düz «COMBO» literali (TR ekranda İngilizce) → t('lfa.hud.combo')")
        if "t('lfa.hud.combo')" not in src:
            bulgu.append(f"B1 {g} başlığı t('lfa.hud.combo') değil")
    reh = oku(REHBER)
    if reh.count("◇  COMBO  ◇") + reh.count("◇  HIGH COMBO  ◇") < 2 or "◇  KOMBO  ◇" in reh:
        bulgu.append(f"B1 59 d′ istisnası: {REHBER} merdiven basamak adları EN kalmalı (`◇  COMBO  ◇` · `◇  HIGH COMBO  ◇`)")

    # B3
    deck = oku(DECK)
    if not deck:
        bulgu.append(f"B3 {DECK} yok (ölçülemedi, temiz değil)")
    else:
        if re.search(r">\s*UPGRADE\s*<", deck):
            bulgu.append(f"B3 {DECK} düz «UPGRADE» literali → t('lfa.deck.upgrade')")
        if "t('lfa.deck.upgrade')" not in deck:
            bulgu.append(f"B3 {DECK} düğmesi t('lfa.deck.upgrade') değil")
        if re.search(r"textTransform:\s*'uppercase'", deck):
            bulgu.append(f"B3 {DECK} stilde büyütme (KARAR 110 e; büyük harf baytta)")

    # B4
    cz = oku(CIZGI)
    tr_t = tablo(f"{TERM}/tr.json")
    if not cz:
        bulgu.append(f"B4 {CIZGI} yok (ölçülemedi, temiz değil)")
    for kimlik, (anahtar, bek) in GRAFIK.items():
        if cz and not re.search(rf"id: '{re.escape(kimlik)}'[^}}]*baslik: tT\('{re.escape(anahtar)}'\)", cz):
            bulgu.append(f"B4 {CIZGI} {kimlik} başlığı tT('{anahtar}') değil")
        if tr_t.get(anahtar) != bek:
            bulgu.append(f"B4 {TERM}/tr.json {anahtar} «{tr_t.get(anahtar) or '—'}» ≠ «{bek}»")
    for lit in ("'ENTRY'", "'LIQ'", "'TRAIL'"):
        if lit in cz:
            bulgu.append(f"B4 {CIZGI} {lit} literali (TR grafikte İngilizce)")

    # B5
    kn = oku(KANONIK)
    m = re.search(r"export const KANONIK = new Set\(\[(.*?)\]\);", kn, re.S)
    if not m:
        bulgu.append(f"B5 {KANONIK} KANONIK okunamadı (ölçülemedi, temiz değil)")
    else:
        for s in ("COMBO", "UPGRADE"):
            if f"'{s}'" in m.group(1):
                bulgu.append(f"B5 KANONIK '{s}' taşıyor (TR'de farklı söz; düz literal sessiz geçer)")

    # R5
    onaysiz = defter_oku("soz428_onaysiz_tr.txt", bulgu)
    onayli = defter_oku("soz428_onayli.txt", bulgu)
    for a in sorted(onaysiz & onayli):
        bulgu.append(f"R5 {a[1]} hem onaysız hem onaylı — ters kural")
    for a in sorted(onaysiz & set(TR_CAPA)):
        bulgu.append(f"R5 {a[1]} ikizle bayt-eşit onaylı satır onaysız deftere düştü — ters kural (10-22)")
    for a in sorted(onayli & set(RN_TR)):
        if a[1] not in ONAY_93:
            bulgu.append(f"R5 {a[1]} ikizle bayt-eşit değil ve onay 93'te değil; onaylıya yazan taşıyamaz (KARAR 81 c)")
        elif hashlib.sha256((tablo(a[0]).get(a[1]) or "").encode()).hexdigest()[:12] != ONAY_93[a[1]]:
            bulgu.append(f"R5 {a[1]} baytı onay 93 sha'sından sapıyor — onaylı kalamaz")
    for a in sorted(set(RN_TR) - onayli):
        if a[1] in ONAY_93:
            bulgu.append(f"R5 {a[1]} onay 93 ONAY'ladı; onaylı defterde olmalı")
    for a in sorted((onaysiz | onayli) - set(TR_CAPA) - set(RN_TR)):
        bulgu.append(f"R5 çapasız defter satırı {a[0]}\t{a[1]}")
    for a in sorted((set(TR_CAPA) | set(RN_TR)) - onayli - onaysiz):
        bulgu.append(f"R5 {a[1]} iki defterde de yok")

    ozet = f"KOMBO {len(KOMBO_DOSYA)} dosya · YÜKSELT 1 · grafik {len(GRAFIK)} · onaylı {len(onayli)} · onaysız {len(onaysiz)}"
    if bulgu:
        for b in bulgu:
            print("🔴", b)
        print(f"🔴 soz_428: {len(bulgu)} bulgu [{ozet}]")
        return 1
    print(f"✅ soz_428: TR'de COMBO/UPGRADE/ENTRY·LIQ·TRAIL literali 0 · ikiz bayt · 59 d′ merdiven EN [{ozet}]")
    return 0


if __name__ == "__main__":
    sys.exit(main())
