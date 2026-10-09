#!/usr/bin/env python3
"""Hata `details` istemci aynası — Server Blok 125 (DERSLER KARAR 85) eşi (RN Blok 141b).

Server `core/middlewares/error.ts` gövdeye `details`ı yalnız `istemciyeAcik` işaretli hatada
yazar; oyuncu cümlesi taşıyan hata `details: {<bağlam>, en, tr}` düz (`oyuncuHatasi`). KARAR 85 d:
istemci ÖNCE `details.<seçili dil>`, yoksa kendi kataloğu (yedek katalog silinmez, KARAR 83 d).
Ölçülen (dosya + kural adı; değer basılmaz):

  D1 TAŞIMA — `src/utils/error.ts`: `AppError.details` alanı var ve `toAppError` sunucu gövdesinin
     `details`ını (yalnız nesne) `AppError`a taşır (`apiClient` `ApiError.details` → `toAppError`).
  D2 SIRA — Server ref'teki `oyuncuHatasi(` sabit kodlu çağrılarının (`PACK_CURRENCY_CLOSED`,
     `SK_AKTARIM_HATA_KODU`) RN tüketicisi `details.<dil>`i katalogdan ÖNCE okur:
       · paket `src/sk/paket/sozlesme.ts › hataSinifla` (`d?.en` / `d?.tr`, sonra `message`)
       · aktarım `src/services/inventory/aktarimHata.ts › aktarimHataMetni` (`details.<dil>` ?? yedek) ve
         `OpenMerchantBody` 409 dalı bu kapıdan geçer (katalog anahtarı yalnız yedek argümanı).
     Dinamik kodlu çağrılar (forge `e.kod`, efsane `block`) → RN yüzeyi 0 (`paket_ad_oran` F1/L1 sayar).
  D3 BAYAT YORUM — `src/`de "details bugün YAZILMIYOR" / "ara katman yazmıyor" iddiası 0.
  D4 VAKUM — Server ref'te `oyuncuHatasi(` çağrısı ≥ 3 ve `istemciyeAcik` işareti var; yoksa ⚪.

Kaynak: `git -C <SK_DETAILS_SERVER_KOK|SK_SERVER_DIR|../Server> show <SK_DETAILS_SERVER_REF|9a2ed6a2>:…`.
"""
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, izlenen_dosyalar  # noqa: E402

AD = "details_acik"
MASA = os.path.dirname(KOK)
SRV_KOK = os.environ.get("SK_DETAILS_SERVER_KOK") or os.environ.get("SK_SERVER_DIR") or os.path.join(MASA, "Server")
SRV_REF = os.environ.get("SK_DETAILS_SERVER_REF") or "9a2ed6a2"

ERROR_TS = "src/utils/error.ts"
SOZLESME = "src/sk/paket/sozlesme.ts"
AKTARIM = "src/services/inventory/aktarimHata.ts"
MERCHANT = "src/components/Sheet/OpenMerchantBody.tsx"
SRV_HATA = "src/core/types/error.ts"
SRV_MW = "src/core/middlewares/error.ts"
SRV_OYUNCU = [
    "src/features/sk-paket/paket.service.ts",
    "src/features/user/item/user.item.service.ts",
    "src/features/sk-forge/forge.service.ts",
    "src/features/sk-efsane/efsane.service.ts",
]
BAYAT = [r"details`?\s+bugün\s+YAZILMIYOR", r"ara katman\s+yazmıyor"]


def oku(yol):
    p = os.path.join(KOK, yol)
    if not os.path.exists(p):
        return None
    with open(p, encoding="utf-8") as f:
        return f.read()


def srv(yol):
    r = subprocess.run(["git", "-C", SRV_KOK, "show", f"{SRV_REF}:{yol}"], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else None


def main():
    kirmizi = []

    # D4 vakum (önce: Server okunamazsa ⚪)
    hata = srv(SRV_HATA)
    mw = srv(SRV_MW)
    if hata is None or mw is None:
        bitir(OLCULEMEDI, f"{AD}: Server {SRV_REF} okunamadı ({SRV_KOK}) — ölçülemedi")
    if "istemciyeAcik" not in hata or "istemciyeAcik" not in mw:
        bitir(OLCULEMEDI, f"{AD}: Server {SRV_REF} KARAR 85 işaretini taşımıyor — ölçülemedi")
    oyuncu = 0
    sabit_kodlar = set()
    for y in SRV_OYUNCU:
        m = srv(y) or ""
        for c in re.finditer(r"oyuncuHatasi\(\s*\d+\s*,\s*([^,]+),", m):
            oyuncu += 1
            kod = c.group(1).strip()
            if re.fullmatch(r"'[A-Z_]+'|SK_AKTARIM_HATA_KODU", kod):
                sabit_kodlar.add(kod.strip("'"))
    if oyuncu < 3:
        bitir(OLCULEMEDI, f"{AD}: Server {SRV_REF} `oyuncuHatasi` çağrısı {oyuncu} < 3 — ölçülemedi")

    # D1 taşıma
    e = oku(ERROR_TS) or ""
    if not re.search(r"^\s*details\?\s*:\s*", e, re.M):
        kirmizi.append(f"D1 {ERROR_TS}: `AppError.details` alanı yok")
    if not re.search(r"details\s*:\s*\w*\(?\s*error\??\.details", e) and not re.search(r"details\s*:\s*detaylar\b", e):
        kirmizi.append(f"D1 {ERROR_TS}: `toAppError` sunucu `details`ını taşımıyor")

    # D2 sıra — paket
    s = oku(SOZLESME) or ""
    bas = s.find("code === 'PACK_CURRENCY_CLOSED'")
    blok = s[bas:s.find("GIFT_PACK_USED", bas)] if bas >= 0 else ""
    sira_dogru = "d?.en" in blok and "d?.tr" in blok and "mesaj)" in blok and blok.find("d?.en") < blok.find("mesaj)")
    if not sira_dogru:
        kirmizi.append(f"D2 {SOZLESME}: PACK_CURRENCY_CLOSED `details.en/tr` katalogdan önce okunmuyor")
    if "PACK_CURRENCY_CLOSED" in sabit_kodlar and "PACK_CURRENCY_CLOSED" not in s:
        kirmizi.append(f"D2 {SOZLESME}: Server kodu PACK_CURRENCY_CLOSED tüketicisi yok")
    # D2 sıra — aktarım
    a = oku(AKTARIM)
    if a is None:
        kirmizi.append(f"D2 {AKTARIM}: dosya yok (aktarım 409 kapısı)")
    else:
        d_i = a.find(".details")
        y_i = a.find("return yedek")
        if d_i < 0 or y_i < 0 or d_i > y_i:
            kirmizi.append(f"D2 {AKTARIM}: `details.<dil>` ?? yedek sırası yok")
    m = oku(MERCHANT) or ""
    if "SK_AKTARIM_HATA_KODU" in m:
        if "aktarimHataMetni(" not in m:
            kirmizi.append(f"D2 {MERCHANT}: 409 dalı `aktarimHataMetni` kapısından geçmiyor")
        elif "aktarimDili(i18n.language)" not in m:
            kirmizi.append(f"D2 {MERCHANT}: dil seçili dilden (`aktarimDili(i18n.language)`) gelmiyor")
        elif re.search(r"Alert\.alert\([^)]*t\('errors\.sk\.notTransferable'\)\s*\)", m):
            kirmizi.append(f"D2 {MERCHANT}: katalog doğrudan basılıyor (sunucu cümlesi okunmadan)")
    else:
        kirmizi.append(f"D2 {MERCHANT}: SK_AKTARIM_HATA_KODU dalı yok")

    # D3 bayat yorum
    for yol in izlenen_dosyalar("src/**/*.ts", "src/**/*.tsx"):
        icerik = oku(yol) or ""
        for d in BAYAT:
            for mm in re.finditer(d, icerik):
                satir = icerik.count("\n", 0, mm.start()) + 1
                kirmizi.append(f"D3 {yol}:{satir}: bayat `details` iddiası")

    if kirmizi:
        for k in kirmizi:
            print("  " + k)
        bitir(KIRMIZI, f"{AD}: 🔴 {len(kirmizi)} (Server {SRV_REF}: oyuncuHatasi {oyuncu}, sabit kod {len(sabit_kodlar)})")
    bitir(YESIL, f"{AD}: D1–D4 🟢 (Server {SRV_REF}: oyuncuHatasi {oyuncu}, sabit kod {len(sabit_kodlar)}; RN kapı 2)")


if __name__ == "__main__":
    main()
