#!/usr/bin/env python3
"""CANLI DİL (Reader 2026-10-06, plan §0.3 "Canlı dil"; Server `tests/sk/canli-dil.test.ts` ikizi).

Reader aynen: "Live Data - Virtual $ yazacaktı, bayat fiyat ne dostum simülasyondan
daha iğrenç bir kelime · canlı ve gerçek dünyada olduklarını hissetmeleri gerekiyor."

Oyuncuya giden RN metninde "simulated / simulation / simülasyon / simüle / demo /
stale / bayat / replayed price / SIM rozeti / · sim eki" kalmaz; ne olduğu söylenir
(Live Data · Virtual $ / Canlı veri · Sanal $, IN-GAME / OYUN İÇİ, · virtual $ / · sanal $).
"asla X değil" inkâr cümlesi de kurulmaz (kelimeyi yine okutur) — desen onu da yakalar.

Ne taranır — OYUNCU DİZESİ, kod adı değil:
  · JSON: her dize değeri (src/**, istisnalar aşağıda).
  · TS/TSX/JS: yorumlar ayıklanır; dize sabitleri ('…', "…", `…`) + JSX metni.
    `staleTime`, `BAYATLIK_MS`, `bayatsaOku` gibi kod adları dize değildir, taranmaz.
İstisnalar (gerekçeli, dar):
  · `__tests__/`, `*.test.*` — test kendi yasak sözünü anar.
  · `src/services/__contract__/` — sunucu sözleşme defteri (inşaatçı notu, ekrana düşmez).
  · ⓘ `urun` · `kararRef` alanları — inşaatçı notu; `SkBilgiKatalog.ts` ve
    `terminal/bilgi/katalog.ts` tipte taşımaz (Server nöbetiyle aynı istisna).

Rol kuralı (Server ile aynı): "Live Data · Virtual $" çipi yalnız dört biçimde
(Live Data · Virtual $ · LIVE DATA · VIRTUAL $ · Canlı veri · Sanal $ · CANLI VERİ · SANAL $);
slogan parçası geçen dize kanonik sloganı birebir taşır.
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, YESIL, KIRMIZI, bitir, izlenen_dosyalar  # noqa: E402

# TR büyük harf ayrıca: Python re.I "İ"yi "i"ye katlamaz (Server 2026-10-07 dersi).
YASAK = re.compile(
    r"simulat|simülasyon|simulasyon|simüle|\bsimule|SİMÜL|SIMÜL|\bdemo\b|\bstale\b|bayat|BAYAT"
    r"|replayed price|tekrar oynatılmış|· ?sim\b",
    re.I,
)
# SIM rozeti büyük harfle (→ IN-GAME / OYUN İÇİ); küçük "sim" çeviri anahtarında
# kod adıdır (`pro.sim.watermark`), oyuncuya gitmez.
SIM_ROZET = re.compile(r"\bSIM\b")
CIP = re.compile(r"live data · virtual \$|canl[ıiIİ] ver[iİI] · sanal \$", re.I)
CIP_IZINLI = {"Live Data · Virtual $", "LIVE DATA · VIRTUAL $", "Canlı veri · Sanal $", "CANLI VERİ · SANAL $"}
SLOGAN = ("Live Data · Virtual Money · Real Discipline", "Canlı Veri · Sanal Para · Gerçek Disiplin")
SLOGAN_PARCASI = re.compile(r"real discipline|gerçek disiplin|virtual money ·|sanal para ·", re.I)
ATLA_ANAHTAR = {"urun", "kararRef"}


def disarida(yol):
    return "__tests__/" in yol or ".test." in yol or yol.startswith("src/services/__contract__/")


def json_dizeleri(o, yol, out):
    if isinstance(o, str):
        out.append((yol, o))
    elif isinstance(o, list):
        for i, v in enumerate(o):
            json_dizeleri(v, f"{yol}[{i}]", out)
    elif isinstance(o, dict):
        for k, v in o.items():
            if k not in ATLA_ANAHTAR:
                json_dizeleri(v, f"{yol}.{k}", out)


def kod_dizeleri(metin, jsx):
    """Yorumsuz kod: dize sabitleri (satır no ile) + JSX metni (yalnız .tsx/.jsx). Küçük bir JS sözcükleyicisi."""
    out, kod, i, n, satir = [], [], 0, len(metin), 1
    while i < n:
        c = metin[i]
        if c == "\n":
            satir += 1
        if metin.startswith("//", i):
            j = metin.find("\n", i)
            i = n if j < 0 else j
            continue
        if metin.startswith("/*", i):
            j = metin.find("*/", i + 2)
            j = n if j < 0 else j + 2
            satir += metin.count("\n", i, j)
            kod.append("\n" * metin.count("\n", i, j))
            i = j
            continue
        if c in "'\"`":
            j, bas = i + 1, satir
            while j < n and metin[j] != c:
                if metin[j] == "\\":
                    j += 1
                elif metin[j] == "\n":
                    if c != "`":
                        break
                    satir += 1
                j += 1
            out.append((bas, metin[i + 1:j]))
            kod.append(" \"\" ")
            i = j + 1
            continue
        kod.append(c)
        i += 1
    yalin = "".join(kod)
    if not jsx:
        return out
    for m in re.finditer(r">([^<>{}]*[A-Za-zÇĞİÖŞÜçğıöşü][^<>{}]*)<", yalin):
        # `Depo<T> = …; type X<` gibi generic arası kod JSX metni değildir.
        if not re.search(r"=>|;|\s=\s|\)\s*$", m.group(1)):
            out.append((yalin.count("\n", 0, m.start()) + 1, m.group(1)))
    return out


def oyuncu_dizeleri():
    for yol in izlenen_dosyalar("src", "App.tsx", "index.js"):
        if disarida(yol) or not yol.endswith((".ts", ".tsx", ".js", ".jsx", ".json")):
            continue
        with open(os.path.join(KOK, yol), encoding="utf-8") as f:
            metin = f.read()
        if yol.endswith(".json"):
            out = []
            json_dizeleri(json.loads(metin), "", out)
            for anahtar, s in out:
                yield f"{yol}:{anahtar}", s
        else:
            for no, s in kod_dizeleri(metin, yol.endswith((".tsx", ".jsx"))):
                yield f"{yol}:{no}", s


def main():
    yasak, cip, slogan, sayi = [], [], [], 0
    for yer, s in oyuncu_dizeleri():
        sayi += 1
        if YASAK.search(s) or SIM_ROZET.search(s):
            yasak.append(yer)
        for m in CIP.finditer(s):
            if m.group(0) not in CIP_IZINLI:
                cip.append(yer)
        if SLOGAN_PARCASI.search(s) and not any(k in s for k in SLOGAN):
            slogan.append(yer)
    if sayi < 5000:
        bitir(KIRMIZI, f"canli_dil: yalnız {sayi} oyuncu dizesi okundu — tarayıcı kör (beklenen ≥ 5000)")
    bulgu = [("yasak söz", y) for y in yasak] + [("çip biçimi", y) for y in cip] + [("slogan", y) for y in slogan]
    if bulgu:
        for tur, y in bulgu:
            print(f"   {tur}: {y}")
        bitir(KIRMIZI, f"canli_dil: {len(bulgu)} isabet ({sayi} oyuncu dizesi)")
    bitir(YESIL, f"canli_dil: {sayi} oyuncu dizesi · simulated/simülasyon/demo/stale/bayat/SIM 0 · çip + slogan tek biçim")


if __name__ == "__main__":
    main()
