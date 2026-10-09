#!/usr/bin/env python3
"""Hata `details` aynası mutasyon koşusu (RN Blok 141b; elle koşulur, nöbet değil).
Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI
vermeli — biri yeşil kalırsa mutasyon YAŞADI. C* kontrolleri eşdeğer değişikliktir:
hepsi YEŞİL kalmalı. Dosya her durumda geri yazılır. Koşu sürerken bu dosyalar düzenlenmez.
  `nobet` = `tools/nobet/details_acik.py` (Server ref `SK_DETAILS_SERVER_REF|9a2ed6a2`)
  `jest`  = `__tests__/sk-aktarim` + `src/sk/paket/__tests__/sozlesme.test.ts` (`SK_SERVER_DIR` ortamdan)
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
ERR = "src/utils/error.ts"
AKT = "src/services/inventory/aktarimHata.ts"
MER = "src/components/Sheet/OpenMerchantBody.tsx"
SOZ = "src/sk/paket/sozlesme.ts"
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "nobet": ["python3", "tools/nobet/details_acik.py"],
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "__tests__/sk-aktarim", "src/sk/paket/__tests__/sozlesme.test.ts"],
}
NJ = ("nobet", "jest")
M = [
    # (ad, dosya, eski, yeni, denetçiler)
    ("T1 toAppError details'ı düşürür", ERR, "    details: detaylar,", "    details: undefined,", NJ),
    ("T2 details nesne denetimi kalkar (dize de geçer)", ERR,
     "    error?.details && typeof error.details === 'object' && !Array.isArray(error.details)",
     "    error?.details", ("jest",)),
    ("T3 boş dize sunucu sözü sayılır", AKT, "    if (dolu(soz)) return soz;", "    if (typeof soz === 'string') return soz;", ("jest",)),
    ("T4 dil yok sayılır (hep en)", AKT, "(d as Record<string, unknown>)[dil]", "(d as Record<string, unknown>)['en']", ("jest",)),
    ("T5 sunucu sözü hiç okunmaz (dal kapalı)", AKT, "  if (d && typeof d === 'object') {", "  if (d && typeof d === 'symbol') {", ("jest",)),
    ("T6 OpenMerchantBody kataloğu doğrudan basar", MER,
     "              aktarimHataMetni(ae, aktarimDili(i18n.language), t('errors.sk.notTransferable')),",
     "              t('errors.sk.notTransferable'),", ("nobet",)),
    ("T7 OpenMerchantBody dili sabitler", MER, "aktarimDili(i18n.language)", "'en'", ("nobet",)),
    ("T8 paket: message details.en'den önce", SOZ,
     "const en = dize(d?.en) ? d.en : dize(mesaj) ? mesaj : undefined;",
     "const en = dize(mesaj) ? mesaj : dize(d?.en) ? d.en : undefined;", NJ),
    ("T9 bayat yorum geri gelir", SOZ, "Server Blok 125 / KARAR 85: `details` yalnız", "`details` bugün YAZILMIYOR; Server Blok 125 / KARAR 85: `details` yalnız", ("nobet",)),
    ("C1 kontrol: yorum sözcüğü", AKT, "oyuncu cümlesi — Server Blok 125", "oyuncu cümlesi · Server Blok 125", ()),
    ("C2 kontrol: dönüş nesnesinde alan sırası", ERR,
     "    backendCode: typeof beCode === 'string' ? beCode : undefined,\n    details: detaylar,",
     "    details: detaylar,\n    backendCode: typeof beCode === 'string' ? beCode : undefined,", ()),
]


def oku(p):
    with open(os.path.join(KOK, p), encoding="utf-8") as f:
        return f.read()


def yaz(p, s):
    with open(os.path.join(KOK, p), "w", encoding="utf-8") as f:
        f.write(s)


def kos(cmd):
    return subprocess.run(cmd, cwd=KOK, capture_output=True, text=True).returncode


def main():
    env_ok = os.environ.get("SK_SERVER_DIR") or os.environ.get("SK_DETAILS_SERVER_KOK")
    if not env_ok:
        print("⚪ SK_SERVER_DIR (Server-136) verilmedi — mutasyon ölçülemez")
        sys.exit(2)
    print("taban:", {k: kos(v) for k, v in DENETCI.items()}, "tsc", kos(TSC))
    oldu = yasadi = gecersiz = kontrol_kirmizi = 0
    for ad, dosya, eski, yeni, denetciler in M:
        orijinal = oku(dosya)
        if eski not in orijinal:
            print(f"?? {ad}: çapa bulunamadı ({dosya})")
            gecersiz += 1
            continue
        yaz(dosya, orijinal.replace(eski, yeni, 1))
        try:
            if kos(TSC) != 0:
                print(f"-- {ad}: derlenmedi → GEÇERSİZ")
                gecersiz += 1
                continue
            sonuc = {k: kos(DENETCI[k]) for k in (denetciler or DENETCI.keys())}
            if not denetciler:  # kontrol: hepsi yeşil kalmalı
                if all(v == 0 for v in sonuc.values()):
                    print(f"ok {ad}: yeşil kaldı {sonuc}")
                else:
                    print(f"!! {ad}: KONTROL KIRMIZI {sonuc}")
                    kontrol_kirmizi += 1
                continue
            if all(v != 0 for v in sonuc.values()):
                print(f"++ {ad}: öldü {sonuc}")
                oldu += 1
            else:
                print(f"!! {ad}: YAŞADI {sonuc}")
                yasadi += 1
        finally:
            yaz(dosya, orijinal)
    print(f"geri alma tabanı:", {k: kos(v) for k, v in DENETCI.items()})
    print(f"SONUÇ: öldü {oldu} · yaşadı {yasadi} · geçersiz {gecersiz} · kontrol kırmızı {kontrol_kirmizi}")
    sys.exit(0 if yasadi == 0 and gecersiz == 0 and kontrol_kirmizi == 0 else 1)


if __name__ == "__main__":
    main()
