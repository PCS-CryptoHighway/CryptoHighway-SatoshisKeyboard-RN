#!/usr/bin/env python3
"""Blok 255 eki 2 (onay 13 istek 3 · orkestra KARARI, KARAR 57 aynı rol aynı söz): kaldıraç uyarısının "oyun" satırı.

  K1 `leverageWarning.line2` EN + TR = iOS 253 `market.leverage.liveVirtual` (36b8fec8) baytı, önünde RN madde imi "• ".
     iOS kökü filo env'inden (`ortak.kardes_kaynak('IOS')`); ref iOS 253 pin'i 36b8fec8 (253 iOS `sk`ye inmeden
     `origin/sk`de bu anahtar yok; pin taşınır, terminal ⓘ aynası gibi). `.strings` + `.stringsdict` (`other`) birlikte
     okunur. Okunamazsa ⚪ ölçülemedi.
  K2 EN yazım: `src/localization/locales/en.json` değerlerinde "acoount" · "succesful" 0 (bileşen adı `OrSeperator`
     iç ad, kodda; bu nöbet yalnız oyuncu metnine bakar).
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, cogul_metinleri, cogul_yolu, kardes_kaynak  # noqa: E402

AD = "kaldirac_soz"
IOS_REF = "36b8fec8"
ANAHTAR = "market.leverage.liveVirtual"
IMI = "• "
YAZIM = re.compile(r"acoount|succesful", re.I)


def ios_deger(dil):
    kok = kardes_kaynak("IOS")["kok"]
    env = {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}

    def oku(yol):
        r = subprocess.run(["git", "-C", kok, "show", f"{IOS_REF}:{yol}"], capture_output=True, text=True, env=env)
        return r.stdout if r.returncode == 0 else None

    yol = f"CryptoHighway/Localization/{dil}.lproj/Localizable.strings"
    duz = oku(yol)
    if duz is None:
        return None
    tablo = {m.group(1): m.group(2) for m in re.finditer(r'^"((?:[^"\\]|\\.)*)"\s*=\s*"((?:[^"\\]|\\.)*)";', duz, re.M)}
    tablo.update(cogul_metinleri(oku(cogul_yolu(yol)) or ""))
    return tablo.get(ANAHTAR)


def yapraklar(d, yol=""):
    if isinstance(d, dict):
        for k, v in d.items():
            yield from yapraklar(v, f"{yol}.{k}" if yol else k)
    elif isinstance(d, list):
        for i, v in enumerate(d):
            yield from yapraklar(v, f"{yol}[{i}]")
    elif isinstance(d, str):
        yield yol, d


kirmizi = []
for dil in ("en", "tr"):
    with open(os.path.join(KOK, f"src/localization/locales/{dil}.json"), encoding="utf-8") as f:
        tablo = dict(yapraklar(json.load(f)))
    beklenen = ios_deger(dil)
    if beklenen is None:
        bitir(OLCULEMEDI, f"{AD}: iOS {IOS_REF} {dil} `{ANAHTAR}` okunamadı (SK_IOS_KOK)")
    if tablo.get("leverageWarning.line2") != IMI + beklenen:
        kirmizi.append(f"K1 {dil}: leverageWarning.line2 «{tablo.get('leverageWarning.line2')}» ≠ iOS «{IMI}{beklenen}»")
    if dil == "en":
        for k, v in tablo.items():
            if YAZIM.search(v):
                kirmizi.append(f"K2 en: {k} yazım hatası «{YAZIM.search(v).group(0)}»")

if kirmizi:
    for k in kirmizi:
        print(f"   {k}")
    bitir(KIRMIZI, f"{AD}: {len(kirmizi)} ihlal")
bitir(YESIL, f"{AD}: leverageWarning.line2 EN+TR = iOS {IOS_REF} `{ANAHTAR}` · en.json acoount/succesful 0")
