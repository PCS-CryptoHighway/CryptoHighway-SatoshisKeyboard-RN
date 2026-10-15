#!/usr/bin/env python3
"""Sunucu denemesi (T4) mutasyon koşusu (RN Blok 268; elle koşulur, nöbet değil).
Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI
vermeli — biri yeşil kalırsa mutasyon YAŞADI. C* kontrolleri eşdeğer değişikliktir:
hepsi YEŞİL kalmalı. Dosya her durumda geri yazılır. Koşu sürerken bu dosyalar düzenlenmez.
Denetçiler `src/sk/deneme/__tests__` içindeki adlı kapılardır (`jest -t`); S için
`SK_SERVER_DIR` gerekir (Server `deneme.service.ts`).
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
GOR = "src/sk/deneme/gorunum.ts"
YOL = "src/sk/deneme/useDenemeYolu.ts"
SRV = "src/services/skIlerleme/skIlerleme.service.ts"
DRT = "src/providers/WebSocketProvider/cuzdanDurtusu.ts"
BAR = "src/sk/kabuk/SkUstBar.tsx"
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
SERVER_OK = bool(os.environ.get("SK_SERVER_DIR"))


def jest(desen):
    return ["node_modules/.bin/jest", "--ci", "--silent", "src/sk/deneme/__tests__", "-t", desen]


DENETCI = {
    "G1": jest("G1"), "G2": jest("G2"), "G3": jest("G3"), "G4": jest("G4"), "G5": jest("G5"),
    "G6": jest("G6"), "G7": jest("G7"), "S": jest("^S alanlar"), "BOZUK": jest("bozuk alan"),
    "CIP": jest("çip"), "ZAMAN": jest("tek zamanlayıcı"),
}
M = [
    # (ad, dosya, eski, yeni, denetçiler)
    ("D1 ilk cevap kuralı silinir", GOR, "  let acilim: DenemeAcilimi | null = null;\n",
     "  onceki = onceki ?? { acilanlar: [], klavyeler: [], bitti: false };\n  let acilim: DenemeAcilimi | null = null;\n", ("G1",)),
    ("D2 atMs>0 silinir (0. dk Paragon sinema olur)", GOR, "u => u.atMs > 0 && !onceki.acilanlar", "u => !onceki.acilanlar", ("G2",)),
    ("D3 bitiş dalı kapanır", GOR, "} else if (!onceki.bitti && trial.ended) {", "} else if (trial.ended && trial.remainingMs < 0) {", ("G3",)),
    ("D4 replay doğumu görülmez", GOR, "      if (k) acilim = { tier: k.tier, plus: k.plus, keyboardId: k.id, replay: true };\n", "", ("G4",)),
    ("D5 bitti fazında çip kalır", GOR, "g.faz === 'yok' || g.faz === 'bitti'", "g.faz === 'yok'", ("G5",)),
    ("D6 dürtü dalı silinir", DRT, "sebep === 'trial' ?", "sebep === 'trial-yok' ?", ("G6",)),
    ("D7 sunucu kayması silinir", GOR, "cihazMs + (sunucuFarkiMs ?? 0)", "cihazMs", ("G7",)),
    ("S1 alan listesinden replay düşer", SRV, "'next', 'keyboards', 'replay',\n] as const;", "'next', 'keyboards',\n] as const;", ("S",)),
    # Koşu 1: S2/S3'ün ilk biçimi derlenmedi (tip daraltması) → GEÇERSİZ; derlenen eşleriyle değişti.
    ("S2 replay.tiers yoksa boş sayılır", SRV, "dizi(v.replay.tiers, x =>", "dizi(v.replay.tiers ?? [], x =>", ("BOZUK",)),
    ("S3 bozuk trial null sayılır (yanıt düşmez)", SRV, "(d => (d ? { d } : undefined))(denemeCoz(x))", "(d => ({ d: d ?? null }))(denemeCoz(x))", ("BOZUK",)),
    ("C3 son 30 sn TRIAL ENDS olmaz", GOR, "bitiyor: g.kalanMs <= BITIYOR_MS", "bitiyor: false", ("CIP",)),
    ("C4 ad TR'de büyük İ alır", GOR, "· ${c.ad.toUpperCase()}`", "· ${c.ad}`", ("CIP",)),
    ("C6 ad sunucu klavye adından (kademe değil)", GOR, "ad: kademeAdi(tier),", "ad: g.klavye?.name ?? kademeAdi(tier),", ("CIP",)),
    ("C5 çubuk çipe denemeyi vermez", BAR, "<SkRehberCipi deneme={ozet.deneme}", "<SkRehberCipi deneme={undefined}", ("CIP",)),
    ("Z1 zamanlayıcı geçmiş anı negatif bekler", YOL, "Math.max(0, an - kaynakOyunSaati(k, cihazMs))", "an - kaynakOyunSaati(k, cihazMs)", ("ZAMAN",)),
    ("C1 kontrol: yorum sözcüğü", GOR, "Burada HİÇBİR ŞEY SAYILMAZ", "Burada hiçbir şey SAYILMAZ", ()),
    ("C2 kontrol: eşdeğer ayraç", GOR, "padStart(2, '0')", "padStart(2, \"0\")", ()),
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
    if not SERVER_OK:
        print("⚪ SK_SERVER_DIR (Server-180) verilmedi — S denetçisi ölçülemez")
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
    print("geri alma tabanı:", {k: kos(v) for k, v in DENETCI.items()})
    print(f"SONUÇ: öldü {oldu} · yaşadı {yasadi} · geçersiz {gecersiz} · kontrol kırmızı {kontrol_kirmizi}")
    sys.exit(0 if yasadi == 0 and gecersiz == 0 and kontrol_kirmizi == 0 else 1)


if __name__ == "__main__":
    main()
