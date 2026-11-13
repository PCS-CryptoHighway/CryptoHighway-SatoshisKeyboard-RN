#!/usr/bin/env python3
"""TR SAYI EKİ — sayıdan sonraki ek sayının OKUNUŞUNA uyar (RN Blok 109; iOS Blok 106 a97b2142 `tr_sayi_eki_guard` eşi).

TR şablonları eki sabit yazıyordu: "GÜN %d'İ AL" 3 için "3'İ" basıyordu (doğrusu "3'Ü"), 2 için "2'İ" (doğrusu "2'Yİ").
Kural tek yardımcıda: `src/sk/sayi/turkceSayiEki.ts` (iOS `TurkceSayiEki.swift` birebir). Şablonlar değişmez
(i18n anahtar ekleme yok); yazılı ek yalnız EK TÜRÜNÜ söyler, biçim argümana göre yeniden kurulur.

  S1 TABLO — `src/sk/sayi/__tests__/turkceSayiEki.test.ts` (iOS probe 85 satır + çoğul yolu = 86 iddia; RN Blok 120 ← iOS Blok 117 1c68141c) ve
     `kapilar.test.ts` (canlı şablonlar gerçek kapılardan) jest ile KOŞAR, 0 düşen; tablo ≥ 85 satır.
  S2 ÇAĞRI YOLU — `src/` (testler hariç) içinde `%d` / `%@` / `%n$d` yer tutucusunu `.replace(` ile dolduran
     her biçim kapısı, şablonu önce `sayiEkiDuzelt(` ile geçirir (aynı satır ya da önceki 6 satır).
  S3 TANINAN EK — RN TR tablolarındaki (`src/**/tr.json` · `*.tr.json`) her sayı+ek yardımcının ailelerinden:
     (y)I · (s)I · (s)InA · (y)A · DA · DAn · DAsIn · (n)In. Tanınmayan ek dokunulmadan kalır → burada 🔴.
  S4 ARAYÜZSÜZ — yardımcı react / react-native / i18next import etmez (dil argümanla gelir).
  S5 VAKUM — TR'de ≥ 10 sayı+ekli şablon, ≥ 4 tablo; biçim kapısı ≥ 15.
  S6 CANLI ŞABLON (RN Blok 126 ← iOS Blok 122 ac30b063) — TR'deki sayı+ekli HER şablon tabloda BİREBİR (satırın
     şablonu canlı TR değerinin kendisi) ≥ 3 iddiayla ve ≥ 2 farklı ek biçimiyle; `daily.claimDay` 1–28 günün
     hepsi. Makine karşılaştırması: iOS probe'unun (`SK_IOS_KOK`, yoksa ../IOS; `SK_IOS_REF` verilirse o ref)
     her `bak`/`bakCogul` satırı RN tablosunda BAYT BAYT var (RN ⊇ iOS); aynı şablon+argümana farklı beklenen 🔴.
     Probe okunamazsa ⚪ (temiz değil).
  S7 ÇAĞRI KAPIDA — sayı+ekli anahtarın her `src/` (.ts/.tsx, testler hariç) geçişi `KAPILAR`daki bir biçim
     kapısının İLK argümanıdır ve arkasından değer gelir (`dTf('k', n)` · ilerleme `t('k', n)` · `salonT` ·
     sefer `tf` · `sT('k', varsayılan, n)`); bağ içe aktarmadan çözülür (i18next `t`si kapı sayılmaz).
     Argümansız çağrı, kapı dışı fonksiyon, `ham(…)` → ek sabit kalır → 🔴. Kapısız geçiş yalnız
     `KAPI_ISTISNA`da ADIYLA ve gerekçesiyle; istisnanın kapısız geçişi kalmazsa bayat → 🔴 (iOS emsali).
  S8 EVENTS SORU — Server `events:soru` (iOS `sk.events.soru`) RN'de tüketicisi 0 (Blok 118/120/126 ölçtü).
     Tüketici doğarsa (anahtar `src/`de geçerse) RN TR değeri Server'ın konumlu sırasını taşımalı:
     saat fiyattan ÖNCE (`%1$@, %3$@ UTC'de %2$@ üstünde mi?`) → değilse 🔴.
Değer basılmaz: yalnız dosya · anahtar · kural.
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, KIRMIZI, OLCULEMEDI, YESIL, bitir, izlenen_dosyalar  # noqa: E402

YARDIMCI = "src/sk/sayi/turkceSayiEki.ts"
TABLO_TESTI = "src/sk/sayi/__tests__/turkceSayiEki.test.ts"
KAPI_TESTI = "src/sk/sayi/__tests__/kapilar.test.ts"
EN_AZ_SABLON, EN_AZ_TABLO, EN_AZ_KAPI, EN_AZ_IDDIA = 10, 4, 15, 173  # Blok 138: + iOS 132 a11y sayaçları 8 · Blok 157: + iOS 143 relic kesri 2
EN_AZ_CAGRI = 12
IOS_KOK = os.environ.get("SK_IOS_KOK") or os.path.join(os.path.dirname(KOK), "IOS")
IOS_PROBE = "tools/i18n/tr_sayi_eki_probe.swift"
# S7 — biçim kapıları: modül → {dışa aktarılan ad: anahtar ile ilk değer arasındaki değer-dışı argüman sayısı}.
KAPILAR = {
    "src/sk/ekranlar/gunlukDonus/dil.ts": {"dTf": 0},
    "src/sk/ekranlar/ilerleme/dil.ts": {"t": 0},
    "src/sk/ekranlar/salon/dil.ts": {"salonT": 0},
    "src/sk/ekranlar/sefer/dil.ts": {"tf": 0},
    "src/sk/ekranlar/sezon/dil.ts": {"sT": 1},
    "src/sk/ekranlar/train/dil.ts": {"tf": 0},  # R-12 · Train `tf` = sefer `tf` gövdesi (sayiEkiDuzelt + .replace kapısı); ilk sayı+ekli Train anahtarı P12 `sonraVardi` (%3$@'ye)
}
# S7 — kapısız geçişi bilerek taşıyan anahtarlar (gerekçe zorunlu; bayatı 🔴). Bugün boş: kapısız geçiş 0.
KAPI_ISTISNA = {}
# S8 — Server `events:soru` / iOS `sk.events.soru`: tüketici doğarsa TR sırası (saat fiyattan önce).
EVENTS_SORU = re.compile(r"""['"`](?:sk\.events\.soru|events[:.]soru)['"`]""")
EVENTS_SORU_TR = re.compile(r"^%1\$@, %3\$@ UTC'de %2\$@ üstünde mi\?$")

HARF = "A-Za-zÇĞİÖŞÜçğıöşü"
SPEC = re.compile(r"%%|%(?:\d+\$)?[-+ 0#']*\d*(?:\.\d+)?(?:hh|h|ll|l|q|z|t|j)?[@dDiuUxXoOfFeEgGcCsSpaA]")
EK_AILESI = re.compile(r"^(?:y?[ıiuü]|s[ıiuü]|s?[ıiuü]n[ae]|y?[ae]|[dt][ae]|[dt][ae]n|[dt][ae]s[ıiuü]n|n?[ıiuü]n)$")
# Biçim kapısı: yer tutucuyu `.replace(` ile dolduran satır (regex `/%…[d@]…/` ya da '%d' / '%@' dizesi).
KAPI = re.compile(r"""\.replace(?:All)?\(\s*(?:/%[^/\n]*[d@][^/\n]*/[gimsuy]*|['"]%[d@]['"])""")
DUZELT = "sayiEkiDuzelt("
PENCERE = 6


def tr_kucuk(s):
    return s.replace("I", "ı").replace("İ", "i").lower()


def yuru(o, cikti):
    if isinstance(o, str):
        cikti.append(o)
    elif isinstance(o, dict):
        for v in o.values():
            yuru(v, cikti)
    elif isinstance(o, list):
        for v in o:
            yuru(v, cikti)


def ekler(deger):
    bulunan = []
    for m in SPEC.finditer(deger):
        if m.group(0) == "%%":
            continue
        e = re.match(rf"['’]([{HARF}]+)", deger[m.end():])
        if e:
            bulunan.append(e.group(1))
    return bulunan


def tr_sablonlari():
    sonuc = {}
    for d in izlenen_dosyalar("src/**/tr.json", "src/**/*.tr.json"):
        if "/__tests__/" in d:
            continue
        try:
            with open(os.path.join(KOK, d), encoding="utf-8") as f:
                veri = json.load(f)
        except (OSError, ValueError):
            continue
        if isinstance(veri, dict) and all(isinstance(v, str) for v in veri.values()):
            for k, v in veri.items():
                e = ekler(v)
                if e:
                    sonuc[(d, k)] = e
        else:
            c = []
            yuru(veri, c)
            for i, v in enumerate(c):
                e = ekler(v)
                if e:
                    sonuc[(d, f"#{i}")] = e
    return sonuc


def kapilar():
    """(dosya:satır, pencere metni) — testler ve yardımcının kendisi hariç."""
    sonuc = []
    for d in izlenen_dosyalar("src/**/*.ts", "src/**/*.tsx"):
        if "/__tests__/" in d or d == YARDIMCI:
            continue
        with open(os.path.join(KOK, d), encoding="utf-8") as f:
            satirlar = f.read().splitlines()
        for i, s in enumerate(satirlar):
            if s.lstrip().startswith(("//", "*", "/*")):
                continue
            if KAPI.search(s):
                sonuc.append((f"{d}:{i + 1}", "\n".join(satirlar[max(0, i - PENCERE):i + 1])))
    return sonuc


def duzlestir(o, on, cikti):
    if isinstance(o, str):
        cikti[on] = o
    elif isinstance(o, dict):
        for k, v in o.items():
            duzlestir(v, f"{on}.{k}" if on else k, cikti)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            duzlestir(v, f"{on}[{i}]", cikti)


def canli_sablonlar():
    """S6/S7: (dosya, anahtar) → canlı TR değeri; yalnız sayı+ekli olanlar."""
    sonuc = {}
    for d in izlenen_dosyalar("src/**/tr.json", "src/**/*.tr.json"):
        if "/__tests__/" in d:
            continue
        try:
            with open(os.path.join(KOK, d), encoding="utf-8") as f:
                veri = json.load(f)
        except (OSError, ValueError):
            continue
        duz = {}
        duzlestir(veri, "", duz)
        for k, v in duz.items():
            if ekler(v):
                sonuc[(d, k)] = v
    return sonuc


SATIR = re.compile(r"^\s*\[(\".*)\],\s*$", re.M)


def sayi_ayirici(s):
    """Swift/TS sayı ayırıcısı `1_000_000` → JSON `1000000`."""
    return re.sub(r"(?<=\d)_(?=\d)", "", s)


def tablo_satirlari(metin):
    """RN tablosu: bak satırları {(şablon, argüman json, dil): beklenen} + çoğul {(metin, şablon, argüman json): beklenen}."""
    bak, cogul = {}, {}
    for m in SATIR.finditer(metin):
        try:
            r = json.loads("[" + sayi_ayirici(re.sub(r"'(tr|en)'", r'"\1"', m.group(1))) + "]")
        except ValueError:
            continue
        if len(r) in (3, 4) and isinstance(r[1], list):
            bak.setdefault((r[0], json.dumps(r[1], ensure_ascii=False), r[3] if len(r) == 4 else "tr"), []).append(r[2])
        elif len(r) == 4 and isinstance(r[2], list):
            cogul.setdefault((r[0], r[1], json.dumps(r[2], ensure_ascii=False)), []).append(r[3])
    return bak, cogul


IOS_BAK = re.compile(r'\bbak\("((?:[^"\\]|\\.)*)",\s*\[([^\]]*)\],\s*"((?:[^"\\]|\\.)*)"(?:,\s*dil:\s*"(\w+)")?\)')
IOS_COGUL = re.compile(r'\bbakCogul\("((?:[^"\\]|\\.)*)",\s*sablon:\s*"((?:[^"\\]|\\.)*)",\s*\[([^\]]*)\],\s*"((?:[^"\\]|\\.)*)"\)')


def ios_probe():
    """iOS probe metni ya da (None, neden)."""
    ref = os.environ.get("SK_IOS_REF")
    if ref:
        r = subprocess.run(["git", "-C", IOS_KOK, "show", f"{ref}:{IOS_PROBE}"], capture_output=True, text=True)
        return (r.stdout, "") if r.returncode == 0 else (None, f"iOS {ref}:{IOS_PROBE} okunamadı")
    try:
        with open(os.path.join(IOS_KOK, IOS_PROBE), encoding="utf-8") as f:
            return f.read(), ""
    except OSError:
        return None, f"iOS {IOS_PROBE} yok ({os.path.basename(IOS_KOK)})"


def swift_dize(s):
    return re.sub(r"\\(.)", r"\1", s)


def ios_satirlari(metin):
    yorumsuz = "\n".join(l for l in metin.splitlines() if not l.lstrip().startswith("//"))
    bak, cogul = [], []
    for m in IOS_BAK.finditer(yorumsuz):
        arg = json.dumps(json.loads(f"[{sayi_ayirici(m.group(2))}]"), ensure_ascii=False)
        no = metin[:metin.find(m.group(0))].count("\n") + 1
        bak.append((no, (swift_dize(m.group(1)), arg, m.group(4) or "tr"), swift_dize(m.group(3))))
    for m in IOS_COGUL.finditer(yorumsuz):
        arg = json.dumps(json.loads(f"[{sayi_ayirici(m.group(3))}]"), ensure_ascii=False)
        no = metin[:metin.find(m.group(0))].count("\n") + 1
        cogul.append((no, (swift_dize(m.group(1)), swift_dize(m.group(2)), arg), swift_dize(m.group(4))))
    return bak, cogul


EK_ISARETI = re.compile(rf"['’]([{HARF}]+)")


def s6(canli, bulgu, olculemedi):
    with open(os.path.join(KOK, TABLO_TESTI), encoding="utf-8") as f:
        bak, cogul = tablo_satirlari(f.read())
    sablona = {}
    for (sablon, _, dil), beklenen in bak.items():
        if dil == "tr":
            sablona.setdefault(sablon, []).extend(beklenen)
    for (_, sablon, _), beklenen in cogul.items():
        sablona.setdefault(sablon, []).extend(beklenen)
    kapsanan = 0
    for (d, k), v in sorted(canli.items()):
        beklenen = sablona.get(v, [])
        bicim = {tuple(EK_ISARETI.findall(b)) for b in beklenen}
        en_az = 28 if k == "daily.claimDay" else 3
        if len(beklenen) < en_az or len(bicim) < 2:
            bulgu.append(f"S6 canlı şablon tabloda birebir sınanmıyor ({len(beklenen)} iddia < {en_az} ya da "
                         f"{len(bicim)} ek biçimi < 2): {d} · {k}")
        else:
            kapsanan += 1
        if k == "daily.claimDay":
            eksik = [g for g in range(1, 29) if not any(re.search(rf"(?<!\d){g}['’]", b) for b in beklenen)]
            if eksik:
                bulgu.append(f"S6 daily.claimDay döngü günü tabloda yok: {eksik[:8]}")
    metin, neden = ios_probe()
    if metin is None:
        olculemedi.append(f"S6 iOS karşılaştırması: {neden}")
        return kapsanan, "iOS ölçülemedi"
    ibak, icogul = ios_satirlari(metin)
    if len(ibak) < 85:
        olculemedi.append(f"S6 iOS probe ayrıştırılamadı ({len(ibak)} satır)")
        return kapsanan, "iOS ölçülemedi"
    for no, anahtar, beklenen in ibak:
        rn = bak.get(anahtar)
        if rn is None:
            bulgu.append(f"S6 iOS probe satır {no} RN tablosunda yok")
        elif any(b != beklenen for b in rn):
            bulgu.append(f"S6 iOS probe satır {no}: RN beklenen bayt bayt farklı")
    for no, anahtar, beklenen in icogul:
        rn = cogul.get(anahtar)
        if rn is None:
            bulgu.append(f"S6 iOS probe çoğul satır {no} RN tablosunda yok")
        elif any(b != beklenen for b in rn):
            bulgu.append(f"S6 iOS probe çoğul satır {no}: RN beklenen bayt bayt farklı")
    eksik = sum(1 for b in bulgu if b.startswith("S6 iOS"))
    return kapsanan, f"iOS {len(ibak)} + {len(icogul)} çoğul" + (" ⊆ RN" if not eksik else f", RN'de eksik/farklı {eksik}")


IMPORT = re.compile(r"import\s*\{([^}]*)\}\s*from\s*['\"](\.[^'\"]*)['\"]")


def coz(kaynak, goreli):
    taban = os.path.normpath(os.path.join(os.path.dirname(kaynak), goreli))
    for aday in (taban + ".ts", taban + ".tsx", os.path.join(taban, "index.ts"), os.path.join(taban, "index.tsx")):
        if os.path.isfile(os.path.join(KOK, aday)):
            return aday
    return None


def baglar(d, metin):
    """Dosyada kapı olan bağ adları → değer-dışı argüman sayısı."""
    b = dict(KAPILAR.get(d, {}))
    for m in IMPORT.finditer(metin):
        modul = coz(d, m.group(2))
        if modul not in KAPILAR:
            continue
        for parca in m.group(1).split(","):
            ad = parca.strip().split(" as ")
            if ad[0].strip() in KAPILAR[modul]:
                b[ad[-1].strip()] = KAPILAR[modul][ad[0].strip()]
    return b


def ust_virgul(metin, i):
    """`i`den (anahtardan hemen sonra) kapanan parantez/dosya sonuna kadar derinlik 0 virgül sayısı."""
    derinlik, virgul = 0, 0
    while i < len(metin):
        c = metin[i]
        if c in "([{":
            derinlik += 1
        elif c in ")]}":
            if derinlik == 0:
                return virgul
            derinlik -= 1
        elif c == "," and derinlik == 0:
            virgul += 1
        elif c in "'\"`":
            j = i + 1
            while j < len(metin) and metin[j] != c:
                j += 2 if metin[j] == "\\" else 1
            i = j
        i += 1
    return virgul


def s7(canli, bulgu):
    for modul, adlar in KAPILAR.items():
        try:
            with open(os.path.join(KOK, modul), encoding="utf-8") as f:
                govde = f.read()
        except OSError:
            bulgu.append(f"S7 kapı modülü yok: {modul}")
            continue
        for ad in adlar:
            if not re.search(rf"export const {ad} = \(", govde):
                bulgu.append(f"S7 kapı tanımı yok: {modul} · {ad}")
    anahtarlar = {k for _, k in canli}
    kapisiz, cagri = {}, 0
    for d in izlenen_dosyalar("src/**/*.ts", "src/**/*.tsx"):
        if "/__tests__/" in d:
            continue
        with open(os.path.join(KOK, d), encoding="utf-8") as f:
            metin = f.read()
        bag = None
        for k in anahtarlar:
            for m in re.finditer(r"""['"`]""" + re.escape(k) + r"""['"`]""", metin):
                if re.match(r"\s*:", metin[m.end():]):
                    continue  # EN yedek sözlüğü satırı
                satir_basi = metin[metin.rfind("\n", 0, m.start()) + 1:m.start()].lstrip()
                if satir_basi.startswith(("//", "*", "/*")):
                    continue  # yorum
                if bag is None:
                    bag = baglar(d, metin)
                # Boşluk SİLİNMEZ, teke iner: `return t(` "returnt(" okunmasın (Blok 130 ölçtü).
                geri = re.sub(r"\s+", " ", metin[max(0, m.start() - 120):m.start()])
                ad = re.search(r"(?<![\w.$])([A-Za-z_$][\w$]*) ?\( ?$", geri)
                if ad and ad.group(1) in bag and ust_virgul(metin, m.end()) >= 1 + bag[ad.group(1)]:
                    cagri += 1
                    continue
                kapisiz.setdefault(k, []).append(f"{d}:{metin.count(chr(10), 0, m.start()) + 1}")
    s7.kapisiz = sum(len(y) for k, y in kapisiz.items() if k not in KAPI_ISTISNA)
    for k, yerler in sorted(kapisiz.items()):
        if k not in KAPI_ISTISNA:
            for y in yerler:
                bulgu.append(f"S7 kapısız geçiş (KAPILAR'daki biçim kapısı + değer değil): {k} · {y}")
    for k in sorted(KAPI_ISTISNA):
        if k not in kapisiz:
            bulgu.append(f"S7 bayat istisna: {k} artık kapısız geçmiyor (ya da yok) — KAPI_ISTISNA'dan sil")
    if cagri < EN_AZ_CAGRI:
        bulgu.append(f"S7 VAKUM: kapıdan geçen çağrı {cagri} (< {EN_AZ_CAGRI})")
    return cagri


def s8(bulgu):
    tuketici = []
    for d in izlenen_dosyalar("src/**/*.ts", "src/**/*.tsx", "src/**/*.mjs"):
        if "/__tests__/" in d:
            continue
        with open(os.path.join(KOK, d), encoding="utf-8") as f:
            metin = f.read()
        for m in EVENTS_SORU.finditer(metin):
            if metin[metin.rfind("\n", 0, m.start()) + 1:m.start()].lstrip().startswith(("//", "*", "/*")):
                continue  # yorum
            if not re.match(r"\s*:", metin[m.end():]):
                tuketici.append(f"{d}:{metin.count(chr(10), 0, m.start()) + 1}")
    if not tuketici:
        return "events:soru tüketicisi 0 (kapı bekler)"
    trler = {}
    for d in izlenen_dosyalar("src/**/tr.json", "src/**/*.tr.json"):
        try:
            with open(os.path.join(KOK, d), encoding="utf-8") as f:
                duz = {}
                duzlestir(json.load(f), "", duz)
        except (OSError, ValueError):
            continue
        for k, v in duz.items():
            if re.fullmatch(r"(?:sk\.)?events[:.]soru", k):
                trler[f"{d} · {k}"] = v
    if not trler:
        bulgu.append(f"S8 events:soru tüketicisi doğdu ({tuketici[0]}) ama RN TR tablosunda değeri yok — Server a527bcc7 TR sırasını aynala")
    for yer, v in sorted(trler.items()):
        if not EVENTS_SORU_TR.match(v):
            bulgu.append(f"S8 events:soru TR sırası Server/iOS konumlu sırası değil (saat fiyattan önce): {yer}")
    return f"events:soru tüketicisi {len(tuketici)} · TR sırası Server/iOS"


def jest_kos():
    komut = ["node", "node_modules/jest/bin/jest.js", "--ci", "--silent", "--json", TABLO_TESTI, KAPI_TESTI]
    try:
        r = subprocess.run(komut, cwd=KOK, capture_output=True, text=True, timeout=600)
    except (OSError, subprocess.TimeoutExpired) as hata:
        return None, f"jest koşmadı ({hata})"
    try:
        sonuc = json.loads(r.stdout[r.stdout.index("{"):])
    except ValueError:
        return None, "jest çıktısı okunamadı"
    return sonuc, ""


def main():
    if not os.path.isdir(os.path.join(KOK, "node_modules", "jest")):
        bitir(OLCULEMEDI, "tr_sayi_eki: node_modules/jest yok — tablo koşulamadı")
    bulgu = []
    yardimci = os.path.join(KOK, YARDIMCI)
    if not os.path.isfile(yardimci):
        bulgu.append(f"S1 tek yardımcı {YARDIMCI} yok")
    else:
        with open(yardimci, encoding="utf-8") as f:
            if re.search(r"""from\s+['"](?:react|react-native|i18next)['"]""", f.read()):
                bulgu.append("S4 yardımcı react / react-native / i18next import ediyor")

    sablonlar = tr_sablonlari()
    for (d, k), eks in sablonlar.items():
        for e in eks:
            if not EK_AILESI.match(tr_kucuk(e)):
                bulgu.append(f"S3 tanınmayan ek: {d} · {k}")
    tablolar = {d for d, _ in sablonlar}
    if len(sablonlar) < EN_AZ_SABLON or len(tablolar) < EN_AZ_TABLO:
        bulgu.append(f"S5 VAKUM: TR sayı+ekli şablon {len(sablonlar)} (< {EN_AZ_SABLON}) ya da tablo {len(tablolar)} (< {EN_AZ_TABLO})")

    kp = kapilar()
    if len(kp) < EN_AZ_KAPI:
        bulgu.append(f"S5 VAKUM: biçim kapısı {len(kp)} (< {EN_AZ_KAPI})")
    for yer, pencere in kp:
        if DUZELT not in pencere:
            bulgu.append(f"S2 kapı yardımcıdan geçmiyor: {yer}")

    with open(os.path.join(KOK, TABLO_TESTI), encoding="utf-8") as f:
        iddia = len(re.findall(r"^  \[(?:\"|')", f.read(), flags=re.M))
    if iddia < EN_AZ_IDDIA:
        bulgu.append(f"S1 tablo {iddia} satır (< {EN_AZ_IDDIA}, iOS probe)")
    sonuc, hata = jest_kos()
    if sonuc is None:
        bulgu.append(f"S1 TABLO: {hata}")
    elif sonuc.get("numFailedTests") or sonuc.get("numFailedTestSuites") or not sonuc.get("numPassedTests"):
        bulgu.append(f"S1 TABLO düştü: {sonuc.get('numFailedTests')} test · {sonuc.get('numFailedTestSuites')} süit")

    canli = canli_sablonlar()
    olculemedi = []
    kapsanan, ios = s6(canli, bulgu, olculemedi)
    cagri = s7(canli, bulgu)
    soru = s8(bulgu)

    for b in bulgu:
        print(f"  ✕ {b}")
    for o in olculemedi:
        print(f"  ⚪ {o}")
    ozet = (f"tablo {iddia} + çoğul · {len(sablonlar)} TR şablonu ({len(tablolar)} tablo) · {len(kp)} biçim kapısı · "
            f"canlı şablon {kapsanan}/{len(canli)} birebir ({ios}) · {cagri} çağrı kapıda, kapısız {s7.kapisiz} "
            f"(istisna {len(KAPI_ISTISNA)}) · {soru}")
    if bulgu:
        bitir(KIRMIZI, f"tr_sayi_eki: {len(bulgu)} ihlal · {ozet}")
    if olculemedi:
        bitir(OLCULEMEDI, f"tr_sayi_eki: ölçülemedi · {ozet}")
    bitir(YESIL, f"tr_sayi_eki: ek okunuşa uyar · {ozet} · kapılar `sayiEkiDuzelt`ten · jest {sonuc.get('numPassedTests')} iddia")


if __name__ == "__main__":
    main()
