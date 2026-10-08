#!/usr/bin/env python3
"""OKUNAMAZSA 0 DEĞİL (RN-okunamaz 2026-10-08; iOS `gold_bakiye_bicimi_guard`).

"Her şey gerçek": okunamayan değer 0 diye basılmaz. `useUserItem` `undefined` = okunmadı,
`null` = sunucu cevap verdi, satır yok (gerçek 0); cüzdan okunmadıysa bakiye bilinmiyor.
Gösterim yerleri `src/sk/sifir/yokluk.ts`e bağlıdır (`kalemMiktari` · `listeMiktari` ·
`cuzdanBakiyesi` · `bilinenMetin` → "—"). Ürün kodunda (testler hariç, yorum satırları sayılmaz):
  1. `x?.quantity ?? 0` / `x?.availableQuantity ?? 0` (ya da `'0'`) — okunmadıyı 0'a çevirir 🔴
  2. `x?.usdBalance ?? 0` / `x.usdBalance ?? '0'` 🔴
  3. `getActiveDisplayBalance(` — cüzdan yokken `'0'` döner; yalnız KAPILARDA 🔴
  4. `ilerleme?.<alan> ?? 0` (ilerleme ekranları) 🔴
  5. `` `0 ${birim}` `` — okunmadı dalında birimli sıfır 🔴
İstisna = KAPI (satış/kaydırıcı üst sınırı: bilinmeyende 0 güvenli taraftır, sunucu yine doğrular),
dosya + desen + gerekçe ile aşağıda. Vakum: 0 dosya → ⚪; `yokluk` tüketicisi TABAN'ın altına
düşerse 🔴 (yer sessizce yardımcıdan çıkmış olur).
"""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, izlenen_dosyalar  # noqa: E402

# Pay · Receive · Caravan · TradesFilter · SubHeader · ActivityHeader · AccountInfo · Wallet ·
# Profile · Market Action · useCreateOrder (11 dosya, RN-okunamaz).
TUKETICI_TABAN = 11

DESENLER = {
    "kalem": re.compile(r"\?\.(?:quantity|availableQuantity)\s*\?\?\s*['\"]?0\b"),
    "bakiye": re.compile(r"(?:\?\.|\.)usdBalance\s*\?\?\s*['\"]?0\b"),
    "cuzdan": re.compile(r"\bgetActiveDisplayBalance\("),
    "ilerleme": re.compile(r"\bilerleme\?\.\w+\s*\?\?\s*0\b"),
    # Okunmadı dalında birimli sıfır uydurmak: `0 ${sanalKurEtiketi()}` gibi.
    "birimli_sifir": re.compile(r"`0 \$\{"),
}
# (dosya, desen) → gerekçe [, satırın taşıması gereken desen]. Yalnız KAPI ve yardımcının kendisi;
# satır deseni verilmişse istisna yalnız o satırı örter (aynı dosyadaki gösterim satırı 🔴 kalır).
ISTISNA = {
    ("src/utils/balance.ts", "bakiye"): "yardımcının kendisi: cüzdan OKUNMUŞ, havuz satırı yok = 0 (kapılar okur)",
    ("src/utils/balance.ts", "cuzdan"): "tanım",
    ("src/sk/sifir/yokluk.ts", "cuzdan"): "`cuzdanBakiyesi` cüzdan yokken bilinmiyor döner",
    ("src/screens/TerminalScreen/Contents/MerchantContent/components/Action/index.tsx", "kalem"):
        "KAPI: satış/alış miktar üst sınırı (`setMaxQuantity`) — bilinmeyende 0 güvenli, sunucu doğrular",
    ("src/screens/TerminalScreen/Contents/MerchantContent/components/Action/index.tsx", "cuzdan"):
        "KAPI: alış üst sınırı — bilinmeyende 0 güvenli",
    ("src/screens/MarketScreen/Action/MarginCard.tsx", "cuzdan"): "KAPI: marjin kaydırıcısı kırpması",
    ("src/screens/CreateOrderScreen/hooks/useCreateOrder.ts", "cuzdan"):
        ("KAPI: `walletBalanceStr` kaydırıcı; gösterim `walletBalanceMetni` (yokluk)", r"const walletBalanceStr = "),
}
YORUM = re.compile(r"^\s*(//|\*|/\*)")

dosyalar = [p for p in izlenen_dosyalar("src/*.ts", "src/*.tsx")
            if "__tests__" not in p and "__yardim__" not in p and not p.startswith("src/screens/Admin/")]
if not dosyalar:
    bitir(OLCULEMEDI, "okunamaz_sifir: taranacak dosya yok (vakum)")

kirmizi = []
tuketici = 0
istisna_sayisi = 0
for p in dosyalar:
    with open(os.path.join(KOK, p), encoding="utf-8") as f:
        satirlar = f.read().splitlines()
    if any("sifir/yokluk'" in s for s in satirlar) and not p.startswith("src/sk/sifir/"):
        tuketici += 1
    for i, s in enumerate(satirlar, 1):
        if YORUM.match(s):
            continue
        for ad, d in DESENLER.items():
            if ad == "ilerleme" and not p.startswith("src/sk/ekranlar/ilerleme/"):
                continue
            if d.search(s):
                ist = ISTISNA.get((p, ad))
                satir_deseni = ist[1] if isinstance(ist, tuple) else None
                if ist is not None and (satir_deseni is None or re.search(satir_deseni, s)):
                    istisna_sayisi += 1
                else:
                    kirmizi.append(f"{p}:{i} okunamayan değer 0'a düşüyor ({ad}) — sk/sifir/yokluk kullan")

if tuketici < TUKETICI_TABAN:
    kirmizi.append(f"yokluk tüketicisi {tuketici} < taban {TUKETICI_TABAN} (gösterim yeri yardımcıdan çıkmış)")

if kirmizi:
    for k in kirmizi:
        print(f"   {k}")
    bitir(KIRMIZI, f"okunamaz_sifir: {len(kirmizi)} ihlal")
bitir(YESIL, f"okunamaz_sifir: {len(dosyalar)} dosya · ihlal 0 · tüketici {tuketici} · gerekçeli kapı {istisna_sayisi}")
