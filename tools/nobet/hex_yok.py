#!/usr/bin/env python3
"""CH ekranlarında renk yazılmaz, ROL istenir (A-12 · M1-E token göçü).

Kapsam: `src/screens/**` (.ts/.tsx; A-1/A-2'nin `services/` klasörleri hariç).
Kural `src/sk/ekran/tema.ts` başlığında: `r('<rol>', K.<classic>[, α])`.
Üç desen sayılır (yorumlar atlanır):
  ham_renk        — '#RRGGBB' / rgb() / rgba() / hsl() / adlı renk ('black',
                    "white"… renk özelliğine yazılmışsa) yazımı
  klasik_dogrudan — `COLORS.` · `theme.colors` · `theme/colors` içe aktarımı
  rolsuz_klasik   — `K.<anahtar>` rol çağrısının (`r('<rol>', K.x`) dışında
                    ya da bilinmeyen rol adıyla
Renk yazmanın tek yeri `src/sk/ekran/klasik.ts` (Classic paleti) ve
`src/theme/**`. Tavan `borc.json › hex_yok`; yalnız düşer.

`--dosya <yol>` tek dosyayı sayar (ajan doğrulaması); `--liste` isabetleri basar.
Hiçbir isabetin DEĞERİ basılmaz: yalnız dosya:satır ve desen adı.
"""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, bitir, izlenen_dosyalar, tavanla  # noqa: E402

TEMA = os.path.join(KOK, "src/sk/ekran/tema.ts")
ROLLER = set()
if os.path.exists(TEMA):
    with open(TEMA, encoding="utf-8") as f:
        govde = f.read()
    m = re.search(r"export type SkRol =(.*?);", govde, re.S)
    if m:
        ROLLER = set(re.findall(r"'(\w+)'", m.group(1)))

HAM = re.compile(
    r"""(['"`])#[0-9a-fA-F]{3,8}\1|\b(?:rgba?|hsla?)\s*\("""
    r"""|(?:[cC]olor|[cC]olors)\s*[:=]\s*\{?\[?\s*['"](?:black|white|red|green|blue|gray|grey|yellow|orange|purple|gold|cyan|magenta|pink)['"]"""
)
KLASIK = re.compile(r"\bCOLORS\.|\btheme\.colors\b|theme/colors['\"]")
K_HER = re.compile(r"\bK\.(\w+)")
K_ROLLU = re.compile(r"\br\(\s*'(\w+)'\s*,\s*K\.(\w+)")


def yorumsuz(metin):
    """// ve /* */ yorumlarını boşlukla değiştirir (satır numaraları korunur)."""
    cikti, i, n = [], 0, len(metin)
    tirnak = None
    while i < n:
        c = metin[i]
        if tirnak:
            cikti.append(c)
            if c == "\\" and i + 1 < n:
                cikti.append(metin[i + 1])
                i += 2
                continue
            if c == tirnak:
                tirnak = None
            i += 1
            continue
        if c in "'\"`":
            tirnak = c
            cikti.append(c)
            i += 1
            continue
        if metin.startswith("//", i):
            j = metin.find("\n", i)
            j = n if j < 0 else j
            cikti.append(" " * (j - i))
            i = j
            continue
        if metin.startswith("/*", i):
            j = metin.find("*/", i + 2)
            j = n if j < 0 else j + 2
            cikti.append("".join("\n" if ch == "\n" else " " for ch in metin[i:j]))
            i = j
            continue
        cikti.append(c)
        i += 1
    return "".join(cikti)


def say(yol, metin=None):
    isabet = []
    if metin is None:
        with open(os.path.join(KOK, yol), encoding="utf-8", errors="replace") as f:
            metin = f.read()
    metin = yorumsuz(metin)
    for no, satir in enumerate(metin.split("\n"), 1):
        for _ in HAM.finditer(satir):
            isabet.append((yol, no, "ham_renk"))
        for _ in KLASIK.finditer(satir):
            isabet.append((yol, no, "klasik_dogrudan"))
        rollu = K_ROLLU.findall(satir)
        for rol, _anahtar in rollu:
            if rol not in ROLLER:
                isabet.append((yol, no, "bilinmeyen_rol"))
        fazla = len(K_HER.findall(satir)) - len(rollu)
        for _ in range(max(0, fazla)):
            isabet.append((yol, no, "rolsuz_klasik"))
    return isabet


# Dedektörün kendisi her koşuda sınanır (mutasyon): kör bir sayaç "0 isabet"
# derse yeşil ile "bakamadım" aynı şekle bürünürdü (RN/CLAUDE.md).
MUTASYONLAR = [
    ("color: '#FF0000'", {"ham_renk"}),
    ('backgroundColor: "rgba(0, 0, 0, 0.5)"', {"ham_renk"}),
    ("const c = `#abc`;", {"ham_renk"}),
    ("color: COLORS.white", {"klasik_dogrudan"}),
    ("const { theme } = useTheme(); theme.colors.primary", {"klasik_dogrudan"}),
    ("import { COLORS } from '../../theme/colors';", {"klasik_dogrudan"}),
    ("color: K.white", {"rolsuz_klasik"}),
    ("color: r('uydurma', K.white)", {"bilinmeyen_rol"}),
    ("color: r('metin', K.white), borderColor: K.white10", {"rolsuz_klasik"}),
    ("color: r('metin', K.white)", set()),
    ("bg: r('vurgu', K.cyan10, 0.1)", set()),
    ("// eski: '#FFFFFF' COLORS.white", set()),
    ("/* '#000' */ x", set()),
    ("const s = 'rank #12';", set()),
    ("backgroundColor: 'black',", {"ham_renk"}),
    ('tintColor="white"', {"ham_renk"}),
    ("const ad = 'white';", set()),
    ("borderColor: 'transparent'", set()),
]


def mutasyon():
    kor = []
    for ornek, beklenen in MUTASYONLAR:
        bulunan = {ad for _y, _no, ad in say("<mutasyon>", ornek)}
        if bulunan != beklenen:
            kor.append(f"{ornek!r}: beklenen {sorted(beklenen)} · bulunan {sorted(bulunan)}")
    return kor


def kapsam():
    for yol in izlenen_dosyalar("src/screens"):
        if not yol.endswith((".ts", ".tsx")) or "/services/" in yol or "/__tests__/" in yol:
            continue
        yield yol


def main():
    args = sys.argv[1:]
    if not ROLLER:
        bitir(2, "hex_yok: rol tablosu okunamadı (src/sk/ekran/tema.ts) — ölçülemedi")
    kor = mutasyon()
    if kor:
        for k in kor:
            print(f"   {k}")
        bitir(1, f"hex_yok: dedektör kör — {len(kor)}/{len(MUTASYONLAR)} mutasyon yakalanmadı")
    if "--dosya" in args:
        yol = args[args.index("--dosya") + 1]
        isabet = say(yol)
        for y, no, ad in isabet:
            print(f"   {y}:{no} {ad}")
        print(f"{len(isabet)} isabet · {yol}")
        sys.exit(1 if isabet else 0)
    isabet = []
    for yol in kapsam():
        isabet.extend(say(yol))
    if "--liste" in args:
        for y, no, ad in isabet:
            print(f"   {y}:{no} {ad}")
    if "--dizin" in args:
        sayac = {}
        for y, _no, _ad in isabet:
            parca = y.split("/")
            anahtar = "/".join(parca[:3])
            sayac[anahtar] = sayac.get(anahtar, 0) + 1
        for k, v in sorted(sayac.items(), key=lambda kv: -kv[1]):
            print(f"   {v:5d}  {k}")
    turler = {}
    for _y, _no, ad in isabet:
        turler[ad] = turler.get(ad, 0) + 1
    ozet = " · ".join(f"{k} {v}" for k, v in sorted(turler.items()))
    ek = f" · mutasyon {len(MUTASYONLAR)}/{len(MUTASYONLAR)}"
    tavanla("hex_yok", len(isabet), (f"isabet ({ozet})" if ozet else "isabet") + ek)


if __name__ == "__main__":
    main()
