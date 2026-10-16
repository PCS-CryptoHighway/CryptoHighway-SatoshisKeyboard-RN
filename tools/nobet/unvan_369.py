#!/usr/bin/env python3
"""KAHRAMAN UNVANI — RN Blok 369 (onay 66 §D-1; KARAR-NOTU-369-UNVAN-2026-10-16, KARAR 116 taslağı).

Activity kahraman kartının unvan ailesi (`hero.epithet.*`, `KahramanKarti/kahraman.ts` › ustalık sicili)
RN ilerleme tablosunda iOS'tan gelir. TR'de iki satır yarım kalmıştı: «KEEPER · ALEV» · «KEEPER · RELIC»
(EN "KEEPER OF THE FLAME" · "KEEPER OF RELICS"); kardeşleri TR tamlama (ZİNCİRİN USTASI · QUANTUM REFORGE
ELİ · KASANIN EFENDİSİ). Karar: aile TR'de tek dil, tek biçim; keeper = koruyucu (KARAR 59 g), unvanda
hep nesnesiyle; İngilizce kalan terim (QUANTUM REFORGE · RELIC) eksiz (KARAR 57 d).

  U0 VAKUM — EN ve TR'de unvan ailesi aynı 5 anahtar; değilse ⚪.
  U1 İNGİLİZCE ARTIK — TR unvanda EN unvan sözü (KEEPER · OF · THE · MASTER · LORD · HAND …) 0.
  U2 BİÇİM — TR unvanda «·» 0.
  U3 EK — İngilizce kalan söze TR ek 0 (kesmeli ya da bitişik).
  U4 ÇAPA — iki onarılan satır karar notundaki baytla birebir.
  U5 iOS — iki satır iOS `Localizable.strings` ile bayt bayt (kök/ref filo env'i; okunamazsa ⚪).
  U6 DEFTER — onarılan satırlar onay okunana dek `tools/i18n/onaysiz_tr.txt`te ve BEKLENEN_369'da
     (`tools/nobet/onaysiz_369.py`); onaylanan satır ONAY_369'a geçer, deftere dönerse 🔴 (ters kural).
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, kardes_kaynak, cogul_metinleri, cogul_yolu  # noqa: E402
from onaysiz_369 import BEKLENEN_369, ONAY_369  # noqa: E402

AD = "unvan_369"
DIL = "src/sk/ekranlar/ilerleme/dil/{dil}.json"
DEFTER = "tools/i18n/onaysiz_tr.txt"
IOS_TR = "CryptoHighway/Localization/tr.lproj/Localizable.strings"
ONEK = "hero.epithet."
AILE = {"combat", "streak", "forge", "wealth", "collector"}
KALAN = {"QUANTUM", "REFORGE", "RELIC"}
CAPA = {
    "hero.epithet.streak": "ALEVİN KORUYUCUSU",
    "hero.epithet.collector": "RELIC KORUYUCUSU",
}
TR_HARF = "A-Za-zÇĞİÖŞÜçğıöşü"


def tablo(dil):
    with open(os.path.join(KOK, DIL.format(dil=dil)), encoding="utf-8") as f:
        return {k: v for k, v in json.load(f).items() if k.startswith(ONEK)}


def ios_tr():
    k = kardes_kaynak("IOS")
    r = subprocess.run(["git", "-C", k["kok"], "show", f"{k['ref']}:{IOS_TR}"],
                       capture_output=True, text=True)
    if r.returncode != 0:
        return None, f"{k['kok']} @ {k['ref']}"
    out = {}
    for m in re.finditer(r'^[ \t]*"((?:[^"\\]|\\.)*)"[ \t]*=[ \t]*"((?:[^"\\]|\\.)*)"[ \t]*;', r.stdout, re.M):
        out[m.group(1)] = m.group(2)
    # Çoğul tablo da açılır (cogul_okuyucu C1): unvan ailesi bugün düz, çoğula taşınırsa U5 yine okur.
    c = subprocess.run(["git", "-C", k["kok"], "show", f"{k['ref']}:{cogul_yolu(IOS_TR)}"],
                       capture_output=True, text=True)
    if c.returncode == 0:
        out.update(cogul_metinleri(c.stdout))
    return out, f"{os.path.basename(k['kok'])} @ {k['ref']}"


def defter():
    out = {}
    yol = os.path.join(KOK, DEFTER)
    if not os.path.isfile(yol):
        return out
    for s in open(yol, encoding="utf-8").read().splitlines():
        if not s.strip() or s.startswith("#"):
            continue
        p = s.split("\t")
        if len(p) == 2:
            try:
                out[p[0]] = json.loads(p[1])
            except ValueError:
                out[p[0]] = p[1]
    return out


def main():
    try:
        en, tr = tablo("en"), tablo("tr")
    except (OSError, ValueError) as e:
        bitir(OLCULEMEDI, f"{AD}: ilerleme tablosu okunamadı — {e}")
    bek = {ONEK + a for a in AILE}
    if set(en) != bek or set(tr) != bek:
        bitir(OLCULEMEDI, f"{AD} (U0): unvan ailesi EN {sorted(en)} · TR {sorted(tr)} ≠ {sorted(bek)}")
    artik = set()
    for v in en.values():
        artik.update(re.findall(r"[A-Z]+", v))
    artik -= KALAN
    if len(artik) < 5:
        bitir(OLCULEMEDI, f"{AD} (U1): EN unvan sözleri {sorted(artik)} — vakum")

    bulgu = []
    for k, v in sorted(tr.items()):
        for soz in re.findall(rf"[{TR_HARF}]+", v):
            if soz.upper() in artik:
                bulgu.append(f"U1 {k} «{v}»: İngilizce artık «{soz}» (KARAR 57 · 116)")
        if "·" in v:
            bulgu.append(f"U2 {k} «{v}»: «·» ayırıcı — aile tamlamadır")
        for terim in KALAN:
            if re.search(rf"\b{terim}(?:['\u2019]|[{TR_HARF}])", v):
                bulgu.append(f"U3 {k} «{v}»: İngilizce «{terim}» Türkçe ek almış (KARAR 57 d)")
    for k, b in CAPA.items():
        if tr.get(k) != b:
            bulgu.append(f"U4 {k} «{tr.get(k)}» ≠ çapa «{b}» (KARAR-NOTU-369 §5)")

    ios, kaynak = ios_tr()
    if ios is None:
        bitir(OLCULEMEDI, f"{AD} (U5): iOS tablosu okunamadı ({kaynak})")
    for k in CAPA:
        if ios.get(k) != tr.get(k):
            bulgu.append(f"U5 {k} RN «{tr.get(k)}» ≠ iOS «{ios.get(k)}» ({kaynak})")

    d = defter()
    tam = {f"{DIL.format(dil='tr')}:{k}": k for k in CAPA}
    for satir in sorted(BEKLENEN_369):
        k = tam.get(satir)
        if k is None:
            bulgu.append(f"U6 BEKLENEN_369 tanımsız satır {satir}")
        elif satir not in d:
            bulgu.append(f"U6 {satir} onaysız defterde yok (KARAR 81 c)")
        elif d[satir] != tr.get(k):
            bulgu.append(f"U6 {satir} defter «{d[satir]}» ≠ tablo «{tr.get(k)}»")
    for satir in sorted(ONAY_369 & set(d)):
        bulgu.append(f"U6 onaylı {satir} deftere döndü — ters kural (KARAR 81 c)")
    for satir in sorted(set(tam) - BEKLENEN_369 - ONAY_369):
        bulgu.append(f"U6 {satir} ne BEKLENEN ne ONAY kümesinde")

    if bulgu:
        print("\n".join("   🔴 " + b for b in bulgu))
        bitir(KIRMIZI, f"{AD}: {len(bulgu)} bulgu (kahraman unvanı TR)")
    bitir(YESIL, f"{AD}: 5/5 unvan · İngilizce artık 0 · «·» 0 · EN söze ek 0 · çapa 2/2 · iOS {kaynak} bayt bayt · "
                 f"defter {len(BEKLENEN_369)} bekliyor")


if __name__ == "__main__":
    main()
