#!/usr/bin/env python3
"""KARAR 92 (SOR-S RN, Blok 233; denetim DENETIM-SOR-S-RN-2026-10-15 §L 4): bütün RN TR metninde hitap "sen".

  T1 Bütün RN TR katalogları (`src/localization/locales/tr.json` · `src/sk/**/dil/tr.json` ·
     `src/sk/**/icerik-tr/*.tr.json`), her yaprak dize (dizi/`returnObjects` dahil): "siz" hitabı 0 —
     `siz…` · `…n[ıiuü]z…` (iyelik/fiil) · emir 2. çoğul (denetim §L 4 listesi). Sözlük izni yalnız
     hitap olmayan sözcükler (yalnız · henüz · organizasyon · önizleme · sızıntı; `yalniz` yazım hatası
     ayrı iş, hitap değil).
  T2 Adıyla istisna (yaprak = dosya + anahtar):
     · GERÇEK ÇOĞUL (ONAY, iki kişiye konuşur): invite ⓘ `nedir` · `prototip` · salon `rift.subtitle` ·
       sosyal `dm.empty.reason`.
     · HUKUKİ (karar Reader, CLAUDE.md "hukuki metin"): `welcome.footer` · `registration.final.footer` ·
       `termsOfUse.sections[0,1,2,9]` · `privacyPolicy.sections[1–6]`. Kendiliğinden kapanır: Reader
       "olur" deyip metin "sen"e dönünce istisna BAYAT olur ve nöbet kırmızı der → listeden çıkar.
     İstisna yaprağı yoksa ya da artık "siz" taşımıyorsa kırmızı (vakum/bayat istisna yeşil sayılmaz).
  T3 KARAR 81 (c): Blok 233 satırları RN onaysız defterinde (`tools/i18n/onaysiz_tr.txt`), tabloda bayt
     bayt; beklenen küme `onaysiz_233.py` (onay = ayrı oturum satırı siler + kümeyi aynı commit'te düşer).
  Sayım 0 ise (katalog bulunamadı) ÖLÇÜLEMEDİ = kırmızı.
"""
import glob
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, YESIL, KIRMIZI, bitir  # noqa: E402
from onaysiz_233 import BEKLENEN_233  # noqa: E402

AD = "metin_sen"
DEFTER = "tools/i18n/onaysiz_tr.txt"
EMIR = ("deneyin|girin|yapın|edin|belirleyin|seçin|bağlayın|oluşturun|ekleyin|kullanın|alın|başlayın|kazanın|"
        "endişelenmeyin|sürdürün|tamamlayın|oynayın|izleyin|yazın|atın|yükleyin|kaçırmayın|verin|dokunun|"
        "güncelleyin|onaylayın|giriniz")
SIZ = re.compile(r"\bsiz\w*|\w*n[ıiuü]z\w*|\b(?:%s)\b" % EMIR, re.I)
IZIN = {"yalnız", "yalnızca", "henüz", "organizasyon", "önizleme", "sızıntısı", "sızıyor", "yalniz", "yalnizca"}
CIFT = {  # gerçek çoğul — ONAY (denetim §0)
    ("src/sk/bilgi/icerik-tr/invite.icerik.tr.json", "sayfalar.invite.page.nedir"),
    ("src/sk/bilgi/icerik-tr/invite.icerik.tr.json", "sayfalar.invite.page.prototip"),
    ("src/sk/ekranlar/salon/dil/tr.json", "rift.subtitle"),
    ("src/sk/ekranlar/sosyal/dil/tr.json", "dm.empty.reason"),
}
_TR = "src/localization/locales/tr.json"
HUKUKI = {(_TR, "welcome.footer"), (_TR, "registration.final.footer")} \
    | {(_TR, f"termsOfUse.sections[{i}].content") for i in (0, 1, 2, 9)} \
    | {(_TR, f"privacyPolicy.sections[{i}].content") for i in range(1, 7)}


def yapraklar(d, yol=""):
    if isinstance(d, dict):
        for k, v in d.items():
            yield from yapraklar(v, f"{yol}.{k}" if yol else k)
    elif isinstance(d, list):
        for i, v in enumerate(d):
            yield from yapraklar(v, f"{yol}[{i}]")
    elif isinstance(d, str):
        yield yol, d


YER_TUTUCU = re.compile(r"\{\{[^}]*\}\}")  # `{{size}}` hitap değil, kod adı


def isabet(metin):
    metin = YER_TUTUCU.sub(" ", metin)
    return [m.group(0) for m in SIZ.finditer(metin) if m.group(0).lower() not in IZIN]


kataloglar = [_TR] + sorted(os.path.relpath(p, KOK) for p in
                            glob.glob(os.path.join(KOK, "src/sk/**/dil/tr.json"), recursive=True)
                            + glob.glob(os.path.join(KOK, "src/sk/**/icerik-tr/*.tr.json"), recursive=True))
tablo = {}
for c in kataloglar:
    with open(os.path.join(KOK, c), encoding="utf-8") as f:
        for k, v in yapraklar(json.load(f)):
            tablo[(c, k)] = v

kirmizi = []
# T1
for (c, k), v in sorted(tablo.items()):
    h = isabet(v)
    if h and (c, k) not in CIFT | HUKUKI:
        kirmizi.append(f"T1 {c}: {k} \"siz\" «{' · '.join(h[:3])}» (KARAR 92 → sen)")
# T2
for ist, ad in ((CIFT, "çoğul"), (HUKUKI, "hukuki")):
    for y in sorted(ist):
        if y not in tablo:
            kirmizi.append(f"T2 {ad} istisna yaprağı yok: {y[0]}: {y[1]} (vakum)")
        elif not isabet(tablo[y]):
            kirmizi.append(f"T2 {ad} istisna BAYAT (artık \"siz\" yok, listeden çıkar): {y[0]}: {y[1]}")
# T3
defter = {}
with open(os.path.join(KOK, DEFTER), encoding="utf-8") as f:
    for s in f.read().splitlines():
        if s and not s.startswith("#"):
            a, d = s.split("\t", 1)
            defter[a] = json.loads(d)
for a in BEKLENEN_233:
    c, k = a.split(":", 1) if ":" in a else (_TR, a)
    if a not in defter:
        kirmizi.append(f"T3 {DEFTER}: {a} yok (Blok 233 yazdı, onay başka göz — KARAR 81 c)")
    elif tablo.get((c, k)) != defter[a]:
        kirmizi.append(f"T3 {DEFTER}: {a} tablodaki TR ile bayt bayt değil")
if len(tablo) == 0 or len(kataloglar) < 2:
    kirmizi.append("katalog bulunamadı — ÖLÇÜLEMEDİ")

if kirmizi:
    for k in kirmizi:
        print(f"   {k}")
    bitir(KIRMIZI, f"{AD}: {len(kirmizi)} ihlal")
bitir(YESIL, f"{AD}: {len(kataloglar)} katalog · {len(tablo)} TR satırı · \"siz\" 0 "
             f"(istisna: çoğul {len(CIFT)} · hukuki {len(HUKUKI)}, ikisi de canlı) · defter 233 {len(BEKLENEN_233)} satır")
