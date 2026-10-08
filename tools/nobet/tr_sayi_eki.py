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
EN_AZ_SABLON, EN_AZ_TABLO, EN_AZ_KAPI, EN_AZ_IDDIA = 10, 4, 15, 85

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

    for b in bulgu:
        print(f"  ✕ {b}")
    ozet = (f"tablo {iddia} + çoğul · {len(sablonlar)} TR şablonu ({len(tablolar)} tablo) · {len(kp)} biçim kapısı")
    if bulgu:
        bitir(KIRMIZI, f"tr_sayi_eki: {len(bulgu)} ihlal · {ozet}")
    bitir(YESIL, f"tr_sayi_eki: ek okunuşa uyar · {ozet} hepsi `sayiEkiDuzelt`ten · jest {sonuc.get('numPassedTests')} iddia")


if __name__ == "__main__":
    main()
