#!/usr/bin/env python3
"""Lisans sayfası köken etiketleri uygulamanın dilinde (X197, Onay 279).

`tools/lisans/uret.mjs` etiketi kaynak baytıyla yazar (`TUR_ETIKETI`), sayfa tek dilli kalır; ekran
(`OpenSourceLicensesScreen.tsx › etiketBetigi`) yüklemede uygulamanın dilindeki karşılığı yazar.
Bu nöbet şunları kırmızıya bağlar:
  E1 sayfadaki her etiket üretecin bildiği bir etiket (elle yazılmış etiket yok)
  E2 üretecin her etiketi ya teknik ad (npm · Maven: KARAR 121 a·d, kalır) ya da sözlükte
     (`openSourceLicenses.kind.*`) — yeni bir köken türü gelirse sessizce İngilizce kalmaz
  E3 ekranın çevirdiği etiket kümesi (`KOKEN_ETIKETLERI`) = sözlük anahtarları
  E4 EN değer kaynak baytına eşit (EN sayfa bayt bayt aynı kalır)
  E5 TR değer Onay 279 baytı; büyük harf TR kuralıyla (noktasız «BILDIRIM» / «TIPI» 0)
  E6 çevrilen etiket bölünmez: betik `white-space:nowrap` yazar (411 px'te «TELİF | BİLDİRİMİ» 2 satırda bölünüyordu)
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, bitir  # noqa: E402

URETEC = "tools/lisans/uret.mjs"
HTML = "android/app/src/main/assets/lisanslar/lisanslar.html"
EKRAN = "src/screens/Legal/OpenSourceLicensesScreen.tsx"
EN = "src/localization/locales/en.json"
TR = "src/localization/locales/tr.json"
TEKNIK_AD = {"npm", "Maven"}
# Onay 279 (ONAY-279-ONERI-2026-11-13.md + orkestra bf459be8 11-13 17:5x); kayıt tools/i18n/x197_onayli.txt.
ONAY_279 = {"bundled": "GÖMÜLÜ", "notice": "TELİF BİLDİRİMİ"}


def oku(p):
    with open(os.path.join(KOK, p), encoding="utf-8") as f:
        return f.read()


def tr_buyuk(s):
    return s.replace("i", "İ").replace("ı", "I").upper()


def main():
    hata = []
    m = re.search(r"const TUR_ETIKETI = \{([^}]*)\};", oku(URETEC))
    if not m:
        bitir(1, f"{URETEC}: TUR_ETIKETI bulunamadı")
    uretec = {v for k, v in re.findall(r"(\w+):\s*'([^']+)'", m.group(1))}
    sayfa = set(re.findall(r'<span class="t">([^<]*)</span>', oku(HTML)))
    if not sayfa:
        hata.append("E1 sayfada köken etiketi yok")
    if sayfa - uretec:
        hata.append(f"E1 sayfada üretecin bilmediği etiket: {sorted(sayfa - uretec)}")
    en = json.loads(oku(EN)).get("openSourceLicenses", {}).get("kind", {})
    tr = json.loads(oku(TR)).get("openSourceLicenses", {}).get("kind", {})
    sozluk = set(en) & set(tr)
    eksik = uretec - TEKNIK_AD - sozluk
    if eksik:
        hata.append(f"E2 sözlükte olmayan köken etiketi (TR ekranda İngilizce kalır): {sorted(eksik)}")
    if set(en) != set(tr):
        hata.append(f"E2 EN/TR sözlük anahtarları ayrık: EN {sorted(en)} · TR {sorted(tr)}")
    if (set(en) | set(tr)) - uretec:
        hata.append(f"E2 sözlükte üretecin bilmediği etiket: {sorted((set(en) | set(tr)) - uretec)}")
    e = re.search(r"export const KOKEN_ETIKETLERI = \[([^\]]*)\] as const;", oku(EKRAN))
    ekran = set(re.findall(r"'([^']+)'", e.group(1))) if e else set()
    if ekran != sozluk:
        hata.append(f"E3 ekranın çevirdiği etiketler {sorted(ekran)} ≠ sözlük {sorted(sozluk)}")
    for k, v in en.items():
        if v != k:
            hata.append(f"E4 EN openSourceLicenses.kind.{k} = {v!r} (kaynak bayt {k!r} olmalı)")
    for k, v in tr.items():
        if ONAY_279.get(k) != v:
            hata.append(f"E5 TR openSourceLicenses.kind.{k} = {v!r} (Onay 279: {ONAY_279.get(k)!r})")
        if tr_buyuk(v) != v or re.search(r"BILDIRIM|TIPI", v):
            hata.append(f"E5 TR openSourceLicenses.kind.{k} = {v!r} TR büyük harf değil")
    if "setAttribute(\\'lang\\',d)" not in oku(EKRAN):
        hata.append("E5 ekran betiği çevrilen etikete lang yazmıyor (CSS büyütmesi dilin kuralıyla olmaz)")
    if "e[i].style.whiteSpace=\\'nowrap\\';" not in oku(EKRAN):
        hata.append("E6 ekran betiği çevrilen etiketi bölünmez yapmıyor (çok sözcüklü TR söz satır sonunda ikiye ayrılır)")
    if hata:
        bitir(1, "lisans_etiket_x197\n  " + "\n  ".join(hata))
    bitir(0, f"lisans_etiket_x197 · etiket {len(sayfa)} ({', '.join(sorted(sayfa))}) · çevrilen {len(sozluk)} · teknik ad {len(TEKNIK_AD & uretec)}")


if __name__ == "__main__":
    main()
