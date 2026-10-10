#!/usr/bin/env python3
"""A11Y SABİT DİZE — TalkBack'in okuduğu her söz dil kapısından geçer (RN Blok 138 ← iOS Blok 132).

NEDEN: Daily Challenge zincir sayacı TR ekranda Türkçe yazarken ekran okuyucu "3 of 12 chains"
diyordu (`GunlukGorevEkrani` `accessibilityLabel={… ? `${…} of ${…} chains` : `No chains yet, …`}`;
RN Blok 130 ölçtü). Aynı rol: görev şeridi ×2 · başarım rozeti. Gören oyuncu Türkçe okur, duyan
oyuncu İngilizce duyar. iOS eşi `tools/i18n/a11y_sabit_dize_guard.py` (A1–A6).

KAPSAM: `src/` + `App.tsx` (.ts/.tsx, testler hariç), yorumlar ayıklanır. a11y prop'u =
JSX `accessibilityLabel/Hint/Value=` · `aria-label/valuetext=` · `accessibilityActions=` ve
nesne alanı `accessibilityLabel/Hint/Value:`. Prop'un ifadesindeki her harf taşıyan dize
(şablon dizesinde `${…}` dışı metin) şu yollardan biridir:
  · kapının İLK argümanı ve anahtar biçiminde (`a.b.c`; şablon anahtarı `${kok}.title` dinamik) → ANAHTAR
  · ikinci parametresi `varsayilan` olan kapının (bugün skT · sT · aT · ekT · paketT · piyasaT ·
    tT …; tanımdan OKUNUR) ikinci argümanı → EN YEDEĞİ (iOS `value:` eşi)
  · karşılaştırma işleneni (`=== 'linkRequired'`) ya da `accessibilityActions` `name:` → söylenmez
  · `ISTISNA`da dosya + dize ADIYLA ve gerekçesiyle (özel ad)

YASALAR
  A1 SABİT DİZE — yukarıdakilerin dışında kalan her literal 🔴.
  A2 ANAHTAR VAR — her ANAHTAR, kapının kendi modülünün içe aktardığı `en`/`tr` tablolarında
     (react-i18next/i18next `t` → `src/localization/locales`; modül JSON içe aktarmıyorsa bütün
     `src/**/{en,tr}.json` birleşiminde) iki dilde de var.
  A3 AYNA — iOS Blok 132'nin sayaç anahtarları (`a11y.chains/quests/target/relics.*`, iOS
     `Localizable.strings`ten okunur, ≥ 8) RN ilerleme tablosunda EN + TR BAYT BAYT; RN'nin a11y
     prop'unda okuduğu ve iOS'ta da bulunan her `a11y.*` anahtarı da öyle (RN TR yazmaz, aynalar).
     iOS okunamazsa ⚪.
  A4 İSTİSNA BAYAT — `ISTISNA` girdisinin dizesi dosyasında a11y prop'unda artık yoksa 🔴.
  A5 VAKUM — ≥ 120 a11y prop'u · ≥ 80 literal · ≥ 50 anahtar ayrıştırıldı.
  A6 ARGÜMAN SAYISI — anahtarlı kapı çağrısı şablonun istediğinden AZ değer veremez (`%n$d` /
     sıralı `%d %@`): RN biçimleyicileri eksik değeri BOŞ dizeyle doldurur → sessiz eksik söz.
Değer basılmaz: yalnız dosya:satır · kural · dize özeti.
⚠ Kapsam sınırı (iOS'la aynı): değişkenle gelen söz (`accessibilityLabel={etiket}`) izlenmez;
  dolaylı yollar DURUM'da elle ölçüldü (Blok 138).
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, KIRMIZI, OLCULEMEDI, YESIL, bitir, izlenen_dosyalar, cogul_metinleri, cogul_yolu  # noqa: E402

AD = "a11y_sabit_dize"
IOS_KOK = os.environ.get("SK_IOS_KOK") or os.path.join(os.path.dirname(KOK), "IOS")
IOS_REF = os.environ.get("SK_IOS_REF")
ILERLEME = "src/sk/ekranlar/ilerleme/dil"
EN_AZ_PROP, EN_AZ_LITERAL, EN_AZ_ANAHTAR, EN_AZ_IOS_SAYAC = 120, 80, 50, 8

# A1 — yalnız özel ad; gerekçe zorunlu (A4 bayatı yakalar).
ISTISNA = {
    ("src/sk/klavye/SkKlavyeSanati.tsx", "Satoshi's Keyboard"):
        "ürün adı (özel ad) — iki dilde aynı söylenir; iOS `SKKlavyeSanati` istisnasının eşi (KARAR 23 b)",
}

PROP = re.compile(r"(?<![\w-])(accessibilityLabel|accessibilityHint|accessibilityValue|accessibilityActions|aria-label|aria-valuetext)\s*(=|:)\s*")
HARF = re.compile(r"[A-Za-zÇĞİÖŞÜçğıöşü]{2}")
ANAHTAR = re.compile(r"^[A-Za-z0-9_]+(?:\.[A-Za-z0-9_\-]+)+$")
PARCA = re.compile(r"^[A-Za-z0-9_.\-]*\.[A-Za-z0-9_.\-]*$")
BICIM = re.compile(r"%%|%(?:(\d+)\$)?[-+ 0#']*\d*(?:\.\d+)?[@dDiuUxXfFeEgGsS]")
STRINGS = re.compile(r'^\s*"((?:[^"\\]|\\.)*)"\s*=\s*"((?:[^"\\]|\\.)*)"\s*;', re.M)
IOS_SAYAC = re.compile(r"^a11y\.(?:chains|quests|target|relics)\.")
YEDEKLI_TANIM = re.compile(r"export const (\w+) = \(\s*anahtar: string,\s*varsayilan\b")
KARSILASTIRMA = re.compile(r"(?:===|!==|==|!=)\s*$")


# ── sözcük ayıklama ─────────────────────────────────────────────────────────
def dize(s, i):
    q, j = s[i], i + 1
    while j < len(s):
        c = s[j]
        if c == "\\":
            j += 2
            continue
        if q == "`" and s.startswith("${", j):
            j = ifade_sonu(s, j + 2, "}") + 1
            continue
        if c == q:
            return j + 1
        if q != "`" and c == "\n":
            return j
        j += 1
    return j


def ifade_sonu(s, i, kapan):
    """`kapan` '}' → eşleşen kapanış; ',' → nesne alanının sonu (',' ya da kapanan parantez)."""
    d, j = 0, i
    while j < len(s):
        c = s[j]
        if c in "'\"`":
            j = dize(s, j)
            continue
        if c in "({[":
            d += 1
        elif c in ")}]":
            if d == 0:
                return j
            d -= 1
        elif d == 0 and kapan == "," and c in ",;":
            return j
        j += 1
    return j


def yorumsuz(s):
    o, i, n = [], 0, len(s)
    while i < n:
        c = s[i]
        if c in "'\"`":
            j = dize(s, i)
            o.append(s[i:j])
            i = j
            continue
        if s.startswith("//", i) and (i == 0 or s[i - 1] != ":"):
            j = s.find("\n", i)
            j = n if j < 0 else j
            o.append(" " * (j - i))
            i = j
            continue
        if s.startswith("/*", i):
            j = s.find("*/", i + 2)
            j = n if j < 0 else j + 2
            o.append(re.sub(r"[^\n]", " ", s[i:j]))
            i = j
            continue
        o.append(c)
        i += 1
    return "".join(o)


def literaller(ifade):
    """(başlangıç, bitiş, ham literal) — `${…}` içindeki literaller de (iç içe çağrı)."""
    k, cikti = 0, []
    while k < len(ifade):
        c = ifade[k]
        if c in "'\"`":
            e = dize(ifade, k)
            cikti.append((k, e, ifade[k:e]))
            if c == "`":
                for m in re.finditer(r"\$\{", ifade[k:e]):
                    ic_bas = k + m.end()
                    ic_son = ifade_sonu(ifade, ic_bas, "}")
                    cikti += [(ic_bas + a, ic_bas + b, h) for a, b, h in literaller(ifade[ic_bas:ic_son])]
            k = e
            continue
        k += 1
    return cikti


def govde_metni(lit):
    ic = lit[1:-1]
    return re.sub(r"\$\{[^}]*\}", "", ic) if lit[0] == "`" else ic


def cagri(ifade, k):
    """Literalin içinde durduğu en yakın açık çağrı: (çağrılan ad, argüman sırası, argüman listesi)."""
    d, j = 0, k - 1
    while j >= 0:
        c = ifade[j]
        if c in ")]}":
            d += 1
        elif c in "([{":
            if d == 0:
                if c != "(":
                    return None
                m = re.search(r"([\w$.]+)\s*$", ifade[:j])
                if not m:
                    return None
                son = ifade_sonu(ifade, j + 1, "}")
                return m.group(1), argumanlar(ifade[j + 1:son]), j + 1
            d -= 1
        j -= 1
    return None


def argumanlar(govde):
    parca, d, bas, j = [], 0, 0, 0
    while j < len(govde):
        c = govde[j]
        if c in "'\"`":
            j = dize(govde, j)
            continue
        if c in "({[":
            d += 1
        elif c in ")}]":
            d -= 1
        elif c == "," and d == 0:
            parca.append((bas, j))
            bas = j + 1
        j += 1
    if govde[bas:].strip():
        parca.append((bas, len(govde)))
    return parca


# ── tablolar ────────────────────────────────────────────────────────────────
def duz(o, on=""):
    r = {}
    for k, v in o.items():
        if isinstance(v, dict):
            r.update(duz(v, f"{on}{k}."))
        elif isinstance(v, str):
            r[f"{on}{k}"] = v
    return r


def json_oku(yol):
    try:
        return duz(json.load(open(os.path.join(KOK, yol), encoding="utf-8")))
    except (OSError, ValueError):
        return {}


def dil_dosyalari():
    b = {"en": [], "tr": []}
    for f in izlenen_dosyalar("src"):
        if f.endswith("/en.json") or f.endswith(".en.json"):
            b["en"].append(f)
        elif f.endswith("/tr.json") or f.endswith(".tr.json"):
            b["tr"].append(f)
    return b


def modul_coz(dosya, yol):
    if not yol.startswith("."):
        return None
    taban = os.path.normpath(os.path.join(os.path.dirname(dosya), yol))
    for aday in (taban + ".ts", taban + ".tsx", taban + "/index.ts", taban + "/index.tsx"):
        if os.path.exists(os.path.join(KOK, aday)):
            return aday
    return None


_MODUL_TABLO = {}


def modul_tablolari(modul):
    """Modülün içe aktardığı en/tr JSON tabloları (yoksa None → birleşim)."""
    if modul in _MODUL_TABLO:
        return _MODUL_TABLO[modul]
    s = open(os.path.join(KOK, modul), encoding="utf-8").read()
    t = {"en": {}, "tr": {}}
    for yol in re.findall(r"import\s+\w+\s+from\s+'([^']+\.json)'", s):
        tam = os.path.normpath(os.path.join(os.path.dirname(modul), yol))
        dil = "en" if re.search(r"(?:^|[/.])en\.json$", tam) else "tr" if re.search(r"(?:^|[/.])tr\.json$", tam) else None
        if dil:
            t[dil].update(json_oku(tam))
    _MODUL_TABLO[modul] = t if t["en"] and t["tr"] else None
    return _MODUL_TABLO[modul]


def ice_aktarmalar(dosya, s):
    bag = {}
    for adlar, yol in re.findall(r"import\s*\{([^}]*)\}\s*from\s*'([^']+)'", s):
        m = modul_coz(dosya, yol)
        if not m:
            continue
        for ad in adlar.split(","):
            p = ad.strip().split(" as ")
            if p[0].strip():
                bag[p[-1].strip()] = m
    return bag


def ios_oku(yol):
    if IOS_REF:
        r = subprocess.run(["git", "-C", IOS_KOK, "show", f"{IOS_REF}:{yol}"], capture_output=True, text=True)
        return r.stdout if r.returncode == 0 else None
    p = os.path.join(IOS_KOK, yol)
    return open(p, encoding="utf-8").read() if os.path.exists(p) else None


def coz(ham):
    return ham.replace('\\"', '"').replace("\\n", "\n").replace("\\\\", "\\")


def yer_tutucu(sablon):
    konumlu = [int(m.group(1)) for m in BICIM.finditer(sablon) if m.group(0) != "%%" and m.group(1)]
    sirali = [m for m in BICIM.finditer(sablon) if m.group(0) != "%%" and not m.group(1)]
    return max(konumlu) if konumlu else len(sirali)


# ── koşu ────────────────────────────────────────────────────────────────────
def main():
    dosyalar = [f for f in izlenen_dosyalar("src", "App.tsx")
                if f.endswith((".ts", ".tsx")) and "__tests__" not in f and not re.search(r"\.test\.tsx?$", f)]
    kaynak = {f: open(os.path.join(KOK, f), encoding="utf-8").read() for f in dosyalar}
    yedekli = set()
    for s in kaynak.values():
        yedekli.update(YEDEKLI_TANIM.findall(s))
    tum = {d: {} for d in ("en", "tr")}
    for d, fs in dil_dosyalari().items():
        for f in fs:
            for a, v in json_oku(f).items():
                tum[d].setdefault(a, v)

    yerel = {d: json_oku(f"src/localization/locales/{d}.json") for d in ("en", "tr")}
    k, prop_say, lit_say, anahtar_say = [], 0, 0, 0
    istisna_gorulen, a11y_okunan = set(), {}
    for f in dosyalar:
        s = yorumsuz(kaynak[f])
        bag = ice_aktarmalar(f, kaynak[f])
        onekler = [o + "." for o in re.findall(r"keyPrefix:\s*'([^']+)'", s)]
        # react-i18next / i18next `t` → uygulama kataloğu (`src/localization/locales`), birleşim değil.
        yerel_mi = bool(re.search(r"\buseTranslation\(|from 'i18next'", s))
        for m in PROP.finditer(s):
            i = m.end()
            if m.group(2) == "=" and s[i:i + 1] in "'\"":
                bas, son = i, dize(s, i)
            elif m.group(2) == "=" and s[i:i + 1] == "{":
                bas, son = i + 1, ifade_sonu(s, i + 1, "}")
            elif m.group(2) == ":":
                bas, son = i, ifade_sonu(s, i, ",")
            else:
                continue
            prop_say += 1
            ifade = s[bas:son]
            for a, b, lit in literaller(ifade):
                metin = govde_metni(lit)
                if not HARF.search(metin):
                    continue
                lit_say += 1
                satir = s.count("\n", 0, bas + a) + 1
                yer = f"{f}:{satir}"
                if KARSILASTIRMA.search(ifade[:a]) or re.match(r"\s*(?:===|!==|==|!=)", ifade[b:]):
                    continue
                if m.group(1) == "accessibilityActions" and re.search(r"\bname\s*:\s*$", ifade[:a]):
                    continue
                c = cagri(ifade, a)
                if c:
                    ad, args, govde_bas = c
                    sira = next((n for n, (x, y) in enumerate(args) if govde_bas + x <= a < govde_bas + y), -1)
                    # İlk argümanın kendisi ya da üçlü dalı (`salonT(a ? 'k1' : 'k2')`).
                    anahtar_mi = sira == 0 and (ANAHTAR.match(metin) or (lit[0] == "`" and "${" in lit and PARCA.match(metin)))
                    if anahtar_mi:
                        anahtar_say += 1
                        dinamik = lit[0] == "`" and "${" in lit
                        modul = bag.get(ad.split(".")[0]) if "." not in ad else None
                        tablo = (modul_tablolari(modul) if modul else None) or (
                            yerel if ad in ("t", "i18n.t", "i18next.t") and ad not in bag and yerel_mi else tum)
                        if not dinamik:
                            # react-i18next `useTranslation(…, { keyPrefix })` anahtarı önekler.
                            metin = next((o + metin for o in [""] + onekler if o + metin in tablo["en"]), metin)
                            for d in ("en", "tr"):
                                if metin not in tablo[d]:
                                    k.append(f"A2 {yer} `{metin}` {d} tablosunda yok ({'locales' if tablo is yerel else os.path.dirname(modul) if modul and tablo is not tum else 'birleşim'})")
                            if metin.startswith("a11y."):
                                a11y_okunan[metin] = tablo
                            sablon = tablo["en"].get(metin)
                            if sablon is not None:
                                verilen = max(0, len(args) - 1 - (1 if ad in yedekli and len(args) > 1 else 0))
                                gerek = yer_tutucu(sablon)
                                if verilen < gerek:
                                    k.append(f"A6 {yer} `{metin}` {gerek} yer tutucu, {max(verilen, 0)} değer")
                        continue
                    if sira == 1 and ad in yedekli and args and ANAHTAR.match(govde_metni(ifade[govde_bas + args[0][0]:govde_bas + args[0][1]].strip()) or "-"):
                        continue
                if (f, metin) in ISTISNA:
                    istisna_gorulen.add((f, metin))
                    continue
                k.append(f"A1 {yer} {m.group(1)} sabit dize «{metin.strip()[:40]}»")
    # ── A4 bayat istisna ────────────────────────────────────────────────────
    for anahtar in sorted(set(ISTISNA) - istisna_gorulen):
        k.append(f"A4 bayat istisna {anahtar[0]} «{anahtar[1]}» — a11y prop'unda artık yok, sil")
    # ── A5 vakum ────────────────────────────────────────────────────────────
    if prop_say < EN_AZ_PROP or lit_say < EN_AZ_LITERAL or anahtar_say < EN_AZ_ANAHTAR:
        k.append(f"A5 VAKUM prop {prop_say} (≥ {EN_AZ_PROP}) · literal {lit_say} (≥ {EN_AZ_LITERAL}) · anahtar {anahtar_say} (≥ {EN_AZ_ANAHTAR})")
    # ── A3 ayna ─────────────────────────────────────────────────────────────
    ios = {d: ios_oku(f"CryptoHighway/Localization/{d}.lproj/Localizable.strings") for d in ("en", "tr")}
    if None in ios.values():
        for x in k:
            print(f"  · {x}")
        bitir(OLCULEMEDI, f"{AD}: iOS Localizable.strings okunamadı ({IOS_KOK}{' @' + IOS_REF if IOS_REF else ''}) — A3 ölçülemedi")
    ios = {d: {a: coz(v) for a, v in STRINGS.findall(m)} for d, m in ios.items()}
    # iOS 156: çoğul şablonlar `.stringsdict`te — `other` açılımı (`ortak.cogul_metinleri`); taşınan anahtar "yok" sayılmaz.
    for d in ios:
        ios[d].update(cogul_metinleri(ios_oku(cogul_yolu(f"CryptoHighway/Localization/{d}.lproj/Localizable.strings")) or ""))
    ilerleme = {d: json_oku(f"{ILERLEME}/{d}.json") for d in ("en", "tr")}
    sayac = sorted(a for a in ios["en"] if IOS_SAYAC.match(a))
    if len(sayac) < EN_AZ_IOS_SAYAC:
        k.append(f"A3 VAKUM iOS sayaç anahtarı {len(sayac)} (≥ {EN_AZ_IOS_SAYAC}) — iOS ref ⊇ Blok 132 olmalı")
    for a in sayac:
        for d in ("en", "tr"):
            # RN çoğul düzlemesi (`a#one` · `a#other`, ilerleme `COGULLAR`; Blok 164b `a11y.relics.owned`):
            # `#other` iOS `other` açılımıyla bayt bayt.
            rn = ilerleme[d].get(a, ilerleme[d].get(f"{a}#other"))
            if rn != ios[d].get(a):
                k.append(f"A3 ilerleme/{d}.json `{a}` iOS'la bayt bayt değil" if rn is not None else f"A3 ilerleme/{d}.json `{a}` yok")
    for a, tablo in sorted(a11y_okunan.items()):
        if a in ios["en"]:
            for d in ("en", "tr"):
                if a in tablo[d] and a in ios[d] and tablo[d][a] != ios[d][a]:
                    k.append(f"A3 `{a}` {d} RN tablosunda iOS'tan farklı")
    if k:
        for x in k:
            print(f"  · {x}")
        bitir(KIRMIZI, f"{AD}: {len(k)} ihlal ({prop_say} prop · {lit_say} literal · {anahtar_say} anahtar)")
    bitir(YESIL, f"{AD}: {prop_say} a11y prop · {lit_say} literal · {anahtar_say} anahtar EN+TR · sabit dize 0 "
                 f"(istisna {len(ISTISNA)}) · yedekli kapı {len(yedekli)} · iOS sayaç {len(sayac)}/{len(sayac)} bayt bayt "
                 f"({os.path.basename(IOS_KOK)}{' @' + IOS_REF if IOS_REF else ''})")


if __name__ == "__main__":
    main()
