#!/usr/bin/env python3
"""Dinamik boylu sheet, boyunu kendi kaydırıcısından alır (RN X90).

`@gorhom/bottom-sheet`te `enableDynamicSizing` açıkken içerik yüksekliğini yalnız kütüphanenin
kendi gövdeleri bildirir (`BottomSheetView`, `BottomSheetScrollView`, ...). Düz RN `ScrollView`
bildirmez: panel kurulur, indeks -1 kalır, ekranda hiçbir şey görünmez, basış boşa gider. X89-X90'da
emülatörde ölçüldü; hata mesajı yok, jest sahtesi de `BottomSheetScrollView`i düz `ScrollView` yapar,
yani bu kusuru tam süit göremez. Boyamayı yalnız cihaz ölçer; bu nöbet kaynağın şeklini tutar.

  D1 YASAK — `enableDynamicSizing: true` (ya da `={true}`) yazan dosyada `<ScrollView` etiketi yok.
  D2 GÖVDE — aynı dosyada kütüphane gövdesi çizilir: `<BottomSheet...` etiketi ya da
     `const K = <koşul> ? ScrollView : BottomSheetScrollView` + `<K`. Düz dal yalnız sheet dışı
     katman içindir; ters ya da koşulsuz atama kırmızı.
  D3 ⓘ TEK KAYNAK — `bilgiPaneliSecenekleri` kullanan her dosya `<SkBilgiGovdesi` çizer ve ona
     `kapat=` vermez (`kapat` düz dalı seçer); seçenek dışında elle `enableDynamicSizing` yazan
     ⓘ açıcısı olmaz (dinamik dosya listesi `IZINLI`).
  D4 SheetHost — dinamik sheet'e varsayılan durak eklenmez (`return []`), yoksa kısa sayfa ikinci
     durağa sürüklenir.
  D5 ALT BOŞLUK — ⓘ gövdesi alt güvenli alanı ekler; yoksa üç düğmeli gezinmede DONE çubuğun altında.
  D7 VARSAYILAN — kütüphanede bayrak varsayılanı AÇIK: bayraksız doğrudan `<BottomSheet`/`<BottomSheetModal`
     de dinamiktir; D1 + D2 onlara da uygulanır (`IZINLI` aranmaz).
  D8 SHEET GÖVDESİ — `src/components/Sheet/` altındaki gövdede düz `<ScrollView` yok (X96): kütüphane
     kaydırıcısı değilse sheet içinde uzun içerik kaymaz.
  D6 VAKUM — ⓘ sayfası dinamik kalır; bu dosya bulunamazsa nöbet boş dönmez.

Yorum satırları sayılmaz. Mutasyon: `tools/nobet/sheet_dinamik_boy_mutasyon.py`.
"""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, KIRMIZI, YESIL, bitir, izlenen_dosyalar  # noqa: E402

AD = "sheet_dinamik_boy"
BILGI = "src/sk/bilgi/SkBilgiSayfasi.tsx"
HOST = "src/components/Sheet/index.tsx"
# NotificationBody (X96): sabit durakta uzun içerik kaymıyordu; aynı dinamik yol, ⓘ değil.
IZINLI = {BILGI, "src/components/Sheet/NotificationBody.tsx"}

ACIK = re.compile(r"enableDynamicSizing\s*(?::\s*true\b|=\{\s*true\s*\})|enableDynamicSizing\s*(?=/?>|\n\s*[a-zA-Z/>])")
GOVDE_ETIKET = re.compile(r"<BottomSheet(?:View|ScrollView|FlatList|SectionList|VirtualizedList|FlashList)\b")
TAKMA = re.compile(r"const\s+(\w+)\s*=\s*[^;\n]+\?\s*ScrollView\s*:\s*BottomSheet(?:ScrollView|FlatList|SectionList)\s*;")
DOGRUDAN = re.compile(r"<BottomSheet(?:Modal)?\s+[a-zA-Z].*?(?:\n\s*>|/>)", re.S)
BILGI_GOVDE = re.compile(r"<SkBilgiGovdesi\b[^>]*>", re.S)


def yorumsuz(s):
    s = re.sub(r"/\*.*?\*/", lambda m: "\n" * m.group(0).count("\n"), s, flags=re.S)
    return re.sub(r"(^|\s)//[^\n]*", r"\1", s)


def oku(yol):
    with open(os.path.join(KOK, yol), encoding="utf-8", errors="replace") as f:
        return yorumsuz(f.read())


kirmizi = []
dinamik = []
for yol in izlenen_dosyalar("src"):
    if not yol.endswith((".ts", ".tsx")) or "__tests__" in yol or yol.startswith("src/components/Sheet/types"):
        continue
    s = oku(yol)
    if yol.startswith("src/components/Sheet/") and re.search(r"<ScrollView\b", s):
        kirmizi.append(f"D8 {yol}: sheet gövdesinde düz <ScrollView>")
    if ACIK.search(s):
        dinamik.append(yol)
        if re.search(r"<ScrollView\b", s):
            kirmizi.append(f"D1 {yol}: dinamik boy + düz <ScrollView>")
        takma = TAKMA.search(s)
        takma_cizili = bool(takma and re.search(rf"<{takma.group(1)}\b", s))
        if not GOVDE_ETIKET.search(s) and not takma_cizili:
            kirmizi.append(f"D2 {yol}: dinamik boy ama kütüphane gövdesi çizilmiyor")
        if yol not in IZINLI:
            kirmizi.append(f"D3 {yol}: dinamik boy {BILGI} dışında (ⓘ tek kaynak, yeni sheet ise IZINLI'ya gerekçeyle)")
    for etiket in DOGRUDAN.findall(s):
        if "enableDynamicSizing" in etiket:
            continue
        dinamik.append(yol)
        if re.search(r"<ScrollView\b", s):
            kirmizi.append(f"D7 {yol}: bayraksız sheet (varsayılan dinamik) + düz <ScrollView>")
        if not GOVDE_ETIKET.search(s):
            kirmizi.append(f"D7 {yol}: bayraksız sheet (varsayılan dinamik) ama kütüphane gövdesi yok")
    if "bilgiPaneliSecenekleri" in s:
        govdeler = BILGI_GOVDE.findall(s)
        if not govdeler:
            kirmizi.append(f"D3 {yol}: ⓘ seçeneği SkBilgiGovdesi'siz")
        for g in govdeler:
            if re.search(r"\bkapat=", g):
                kirmizi.append(f"D3 {yol}: sheet içi SkBilgiGovdesi'ne kapat= (düz ScrollView dalı)")

if not os.path.exists(os.path.join(KOK, BILGI)):
    kirmizi.append(f"D6 {BILGI} yok")
else:
    b = oku(BILGI)
    if BILGI not in dinamik:
        kirmizi.append("D6 ⓘ paneli artık dinamik değil (kısa sayfa uzun panel açar, iOS panelBoyu eşi bozulur)")
    if not re.search(r"useSafeAreaInsets\(\)\.bottom", b) or not re.search(r"paddingBottom:\s*24\s*\+\s*altBosluk", b):
        kirmizi.append("D5 ⓘ gövdesi alt güvenli alanı eklemiyor")
    if "maxDynamicContentSize" not in b or not re.search(r"\.height\s*\*\s*0\.72\b", b):
        kirmizi.append("D5 ⓘ paneli %72 tavanını taşımıyor (iOS panelBoyu)")

h = oku(HOST)
if not re.search(r"present\.enableDynamicSizing\s*&&\s*!present\.snapPoints\?\.length\)\s*return\s*\[\]", h):
    kirmizi.append("D4 SheetHost dinamik sheet'e varsayılan durak ekliyor")

for k in kirmizi:
    print(f"   {k}")
if kirmizi:
    bitir(KIRMIZI, f"{AD}: {len(kirmizi)} ihlal")
bitir(YESIL, f"{AD}: {len(dinamik)} dinamik dosya, hepsi kütüphane gövdesiyle")
