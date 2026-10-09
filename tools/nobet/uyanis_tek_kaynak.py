#!/usr/bin/env python3
"""UYANIŞ · AYNI ROL TEK SÖZ, TEK KAYNAK — KARAR 88 aynası (RN Blok 157 ← iOS Blok 143).

iOS 143 (`tools/i18n/uyanis_tek_kaynak_guard.py`, 72a330b9 ⊇ 143) uyanışın iki
yüzeyinde aynı rolü tek söze bağladı; RN aynı yüzeyleri taşıyor (`ekran/Arcade.tsx`
· `ekran/Strike.tsx`) ve uyanış dili iOS'un aynasıdır (`tools/sk-uyanis/ayna.mjs`).

iOS (`SK_IOS_KOK`, yoksa ../IOS; `SK_IOS_REF` verilirse `git show <ref>:…`;
okunamazsa ⚪ ölçülemedi):
  I1  `SKUyanis.strings` EN+TR'de `uyanis.arcade.gitti*` / `up` / `down` YOK,
      `Localizable.strings`te `sk.arcade.gitti*` / `up` / `down` VAR;
      `SKUyanis.stringsdict` `uyanis.tablo.canli` (EN one/other); Strike
      kendi satırı `kendiAdi` — iOS ref bu biçimde değilse 🔴 (iOS ⊇ Blok 143)
RN (`src/sk/uyanis/`, testsiz, yorumsuz):
  U1 TEK KAYNAK — `uyanis.arcade.gitti` · `gitti.kucuk` · `up` · `down` uyanış
     dil tablosunda YOK ve kodda adı geçmez
  U2 KATALOG — `sk.arcade.gitti` · `gitti.kucuk` · `up` · `down` dil tablosunda
     iOS `Localizable.strings` ile BAYT BAYT; Arcade sonucu `sk.arcade.gitti(.kucuk)`
     okur, yön sözü `sk.arcade.up/down` (seçim düğmesi · havuz · "sen" sütunu ·
     içindesin cümlesi aynı sözle)
  U3 KENDİ SATIRI — Strike tablosunda `uyanis.tablo.sen` yalnız YEDEK:
     `kendiAdi` hesap bağlılığını (`connected || account.linked`) ve oyuncu adını
     okur; tablo satırı `kendiAdi(` çizer; EN "YOU", TR "SEN"
  U4 ZAMAN — tablo başlığı sunucunun `windowHours`unu basar; uyanış dilinde
     "this minute" / "bu dakika" 0
  U5 VAKUM — dosyalar okunur, dil tablosu ≥ 100 anahtar
  U6 ÇOĞUL — `uyanis.tablo.canli#one` / `#other` iOS stringsdict'in düzlenmiş
     hâli BAYT BAYT; düz `uyanis.tablo.canli` satırı yok; Strike sayacı
     `ucogul('uyanis.tablo.canli', …)`
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, cogul_metinleri, cogul_yolu  # noqa: E402

AD = "uyanis_tek_kaynak"
IOS_KOK = os.environ.get("SK_IOS_KOK") or os.path.join(os.path.dirname(KOK), "IOS")
IOS_REF = os.environ.get("SK_IOS_REF")
UY = os.path.join(KOK, "src/sk/uyanis")
ARCADE = os.path.join(UY, "ekran/Arcade.tsx")
STRIKE = os.path.join(UY, "ekran/Strike.tsx")
KALKAN = ("uyanis.arcade.gitti", "uyanis.arcade.gitti.kucuk", "uyanis.arcade.up", "uyanis.arcade.down")
KATALOG = ("sk.arcade.gitti", "sk.arcade.gitti.kucuk", "sk.arcade.up", "sk.arcade.down")
SATIR = re.compile(r'^\s*"((?:[^"\\]|\\.)*)"\s*=\s*"((?:[^"\\]|\\.)*)"\s*;', re.M)


def ios_oku(yol):
    if IOS_REF:
        r = subprocess.run(["git", "-C", IOS_KOK, "show", f"{IOS_REF}:{yol}"], capture_output=True, text=True)
        return r.stdout if r.returncode == 0 else None
    p = os.path.join(IOS_KOK, yol)
    return open(p, encoding="utf-8").read() if os.path.exists(p) else None


def coz(ham):
    return ham.replace('\\"', '"').replace("\\n", "\n").replace("\\\\", "\\")


def yorumsuz(kod):
    kod = re.sub(r"/\*.*?\*/", "", kod, flags=re.S)
    return "\n".join(re.sub(r"(^|[^:])//.*$", r"\1", s) for s in kod.splitlines())


def cogul_duzle(plist, anahtar):
    m = re.search(r"<key>" + re.escape(anahtar) + r"</key>(.*?)</dict>\s*</dict>", plist or "", re.S)
    if not m:
        return None
    kat = dict(re.findall(r"<key>(one|other)</key>\s*<string>([^<]*)</string>", m.group(1)))
    if "other" not in kat:
        return None
    return {"one": kat.get("one", kat["other"]), "other": kat["other"]}


def govde(t, imza):
    i = t.find(imza)
    if i < 0:
        return ""
    j = t.find("{", i)
    d = 0
    for k in range(j, len(t)):
        d += t[k] == "{"
        d -= t[k] == "}"
        if d == 0:
            return t[j:k + 1]
    return ""


def main():
    loc = "CryptoHighway/Localization"
    ios_uy = {d: ios_oku(f"{loc}/{d}.lproj/SKUyanis.strings") for d in ("en", "tr")}
    ios_lo = {d: ios_oku(f"{loc}/{d}.lproj/Localizable.strings") for d in ("en", "tr")}
    ios_sz = {d: ios_oku(f"{loc}/{d}.lproj/SKUyanis.stringsdict") for d in ("en", "tr")}
    ios_strike = ios_oku("CryptoHighway/SK/Uyanis/SKUyanisStrikeSahnesi.swift")
    if None in ios_uy.values() or None in ios_lo.values() or ios_strike is None:
        bitir(OLCULEMEDI, f"{AD}: iOS uyanış kaynağı okunamadı ({IOS_KOK}{' @' + IOS_REF if IOS_REF else ''}) — ölçülemedi")
    k = []
    # ── I1 iOS biçimi ──────────────────────────────────────────────────────
    ios_uy_t = {d: dict(SATIR.findall(m)) for d, m in ios_uy.items()}
    ios_lo_t = {d: {a: coz(v) for a, v in SATIR.findall(m) if a in KATALOG} for d, m in ios_lo.items()}
    # iOS 156: çoğul şablonlar `.stringsdict`te — `other` açılımı (`ortak.cogul_metinleri`); taşınan anahtar "yok" sayılmaz. Uyanışın kendi
    # `#one/#other` diye düzlediği `uyanis.tablo.canli` (U6) düz kopya olarak girmez.
    for d in ("en", "tr"):
        ios_uy_t[d].update(cogul_metinleri(ios_sz[d] or "", haric=("uyanis.tablo.canli",)))
        lo_c = cogul_metinleri(ios_oku(cogul_yolu(f"{loc}/{d}.lproj/Localizable.strings")) or "")
        ios_lo_t[d].update({a: v for a, v in lo_c.items() if a in KATALOG})
    ios_cogul = {d: cogul_duzle(ios_sz[d], "uyanis.tablo.canli") for d in ("en", "tr")}
    if (any(a in ios_uy_t[d] for d in ("en", "tr") for a in KALKAN)
            or any(len(ios_lo_t[d]) != len(KATALOG) for d in ("en", "tr"))
            or None in ios_cogul.values() or ios_cogul["en"]["one"] == ios_cogul["en"]["other"]
            or "static func kendiAdi(" not in ios_strike):
        k.append("I1 iOS KARAR 88 biçiminde değil (uyanış literali · katalog · stringsdict · `kendiAdi`) — iOS ref ⊇ Blok 143 olmalı")
    # ── RN ─────────────────────────────────────────────────────────────────
    dil = {d: json.load(open(os.path.join(UY, f"dil/{d}.json"), encoding="utf-8")) for d in ("en", "tr")}
    kodlar = {}
    for kok, _, dosyalar in os.walk(UY):
        if "__tests__" in kok:
            continue
        for f in dosyalar:
            if f.endswith((".ts", ".tsx")):
                p = os.path.join(kok, f)
                kodlar[os.path.relpath(p, KOK)] = yorumsuz(open(p, encoding="utf-8").read())
    arcade = kodlar.get(os.path.relpath(ARCADE, KOK), "")
    strike = kodlar.get(os.path.relpath(STRIKE, KOK), "")
    # U5 vakum
    if min(len(v) for v in dil.values()) < 100 or not arcade or not strike:
        k.append(f"U5 VAKUM dil {[len(v) for v in dil.values()]} (≥ 100) · Arcade {bool(arcade)} · Strike {bool(strike)}")
    # U1 tek kaynak
    for d in ("en", "tr"):
        for a in KALKAN:
            if a in dil[d]:
                k.append(f"U1 {d}.json `{a}` hâlâ var (tek kaynak `sk.arcade.*`)")
    for yol, kod in sorted(kodlar.items()):
        for a in KALKAN:
            if re.search(r"['\"`]" + re.escape(a) + r"['\"`]", kod):
                k.append(f"U1 {yol} `{a}` okuyor")
    # U2 katalog
    for d in ("en", "tr"):
        for a in KATALOG:
            if a not in dil[d]:
                k.append(f"U2 {d}.json `{a}` yok")
            elif ios_lo_t[d].get(a) is not None and dil[d][a] != ios_lo_t[d][a]:
                k.append(f"U2 {d}.json `{a}` iOS katalogundan farklı")
    for a in KATALOG:
        if f"'{a}'" not in arcade:
            k.append(f"U2 Arcade `{a}` okumuyor")
    taraf = re.search(r"const tarafMetni = \(t: string\) => (.*);", arcade)
    if not taraf or "'sk.arcade.up'" not in taraf.group(1) or "'sk.arcade.down'" not in taraf.group(1):
        k.append("U2 yön sözü (`tarafMetni`) katalog etiketi `sk.arcade.up/down` değil")
    if re.search(r"ut\('sk\.arcade\.(up|down)'\)\s*\+", arcade) is None and "tarafMetni('up')" not in arcade:
        k.append("U2 havuz satırı yön sözünü katalogdan okumuyor")
    # U3 kendi satırı
    kendi = govde(strike, "export const kendiAdi = (")
    if not kendi:
        k.append("U3 `kendiAdi` yok (Strike)")
    else:
        for parca, ne in (("connected", "connected"), ("account.linked", "account.linked"), ("trim()", "ad kırpma"),
                          ("ut('uyanis.tablo.sen')", "yedek `uyanis.tablo.sen`")):
            if parca not in kendi:
                k.append(f"U3 `kendiAdi` {ne} okumuyor")
    if "{kendiAdi(" not in strike:
        k.append("U3 tablo kendi satırı `kendiAdi(` çizmiyor")
    if re.search(r">\{ut\('uyanis\.tablo\.sen'\)\}<", strike):
        k.append("U3 tablo kendi satırı hâlâ hep `uyanis.tablo.sen` (KARAR 88 c)")
    if dil["en"].get("uyanis.tablo.sen") != "YOU" or dil["tr"].get("uyanis.tablo.sen") != "SEN":
        k.append(f"U3 `uyanis.tablo.sen` EN/TR {dil['en'].get('uyanis.tablo.sen')!r}/{dil['tr'].get('uyanis.tablo.sen')!r} ≠ YOU/SEN")
    # U4 zaman
    if not re.search(r"utf\('uyanis\.tablo\.baslik', saatMetni\(alan\.windowHours", strike):
        k.append("U4 tablo başlığı sunucunun `windowHours`unu basmıyor")
    for d, soz in (("en", "this minute"), ("tr", "bu dakika")):
        n = sum(soz in v.lower() for v in dil[d].values())
        if n:
            k.append(f"U4 {d}.json \"{soz}\" {n} satırda")
    # U6 çoğul
    for d in ("en", "tr"):
        if "uyanis.tablo.canli" in dil[d]:
            k.append(f"U6 {d}.json düz `uyanis.tablo.canli` satırı kaldı (çoğul stringsdict'ten)")
        if ios_cogul[d]:
            for kat, v in ios_cogul[d].items():
                if dil[d].get(f"uyanis.tablo.canli#{kat}") != v:
                    k.append(f"U6 {d}.json `uyanis.tablo.canli#{kat}` iOS stringsdict'ten farklı ya da yok")
    if not re.search(r"ucogul\('uyanis\.tablo\.canli', alan\.playersLive\)", strike):
        k.append("U6 Strike canlı sayacı `ucogul('uyanis.tablo.canli', …)` değil")
    if k:
        for x in k:
            print(f"  · {x}")
        bitir(KIRMIZI, f"{AD}: {len(k)} ihlal")
    bitir(YESIL, f"{AD}: uyanış literali 0 · katalog {len(KATALOG)} EN+TR bayt bayt · kendi satırı handle ∥ YOU/SEN · "
                 f"pencere sunucudan · canlı sayacı çoğul ✓ ({len(kodlar)} dosya; {os.path.basename(IOS_KOK)}"
                 f"{' @' + IOS_REF if IOS_REF else ''})")


if __name__ == "__main__":
    main()
