#!/usr/bin/env python3
"""Deneme sinemaları + Equip + tören kapısı (T6) mutasyon koşusu (RN Blok 279; elle koşulur, nöbet değil).
Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant GEÇERSİZ sayılır
(öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI vermeli — biri yeşil kalırsa mutasyon
YAŞADI. K* kontrolleri eşdeğer değişikliktir: hepsi YEŞİL kalmalı. Dosya her durumda geri yazılır.
Koşu sürerken bu dosyalar düzenlenmez. Denetçiler `src/sk/deneme/__tests__/toren.test.tsx` içindeki
adlı kapılardır (`jest -t`). C4 iOS karşılaştırması için iOS T5 kökü gerekir (`SK_DENEME_TOREN_IOS`
ya da `../IOS-deneme-269`); yoksa C4 iOS testi ⚪ atlanır ve EN mutasyonunu yalnız web yakalar.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
TOR = "src/sk/deneme/toren.ts"
KAP = "src/sk/ekranlar/gunlukDonus/kapilar.ts"
SKT = "src/sk/deneme/SkDenemeToreni.tsx"
KUS = "src/sk/deneme/kusanma.ts"
EN = "src/sk/deneme/dil/en.json"
DEF = "tools/i18n/deneme279_onaysiz_tr.txt"
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
TEST = "src/sk/deneme/__tests__/toren.test.tsx"


def jest(desen):
    return ["node_modules/.bin/jest", "--ci", "--silent", TEST, "-t", desen]


DENETCI = {
    "G1": jest("G1"), "C1": jest("C1"), "C2": jest("C2"), "C3": jest("C3"), "C4": jest("C4"),
    "HIS": jest("his: birincil"),
    # Yalnız iOS ↔ RN TR bayt eşitliği (onay 27 çivisinden bağımsız): iOS ref `origin/sk-ios-deneme-269`.
    "IOS": jest("TR = iOS TR 22/22"),
}
M = [
    # (ad, dosya, eski, yeni, denetçiler)
    ("K1 kapı sessizliği sormaz", TOR, "    if (!otomatikSessiz()) return false;\n", "", ("C1",)),
    ("K2 sessizlik deneme törenini saymaz", KAP, " &&\n  !denemeToreniBayragi.aktif();", ";", ("C1",)),
    ("K3 tören kapıyı atlar", SKT, "if (!denemeTorenKapisi.ac()) {", "if (!(denemeTorenKapisi.ac() || true)) {", ("C1",)),
    ("K4 sökümde bayrak inmez", SKT, "      if (acik.current) denemeTorenKapisi.kapat();\n", "", ("C1",)),
    ("E1 yerel kuşanma (istek yok)", SKT, "kus(id, (_yol, govde) => klavyeKusanGonder(govde, skDil()))",
     "kus(id, async () => ({ tur: 'tamam' as const }))", ("C2",)),
    ("E2 çift basış ikinci istek", SKT, "    if (!basilabilir(kusanma)) return;\n", "", ("C2",)),
    ("E3 başarıda kullanıcının yolu yenilenmez", SKT, "qc.invalidateQueries({ queryKey: [DENEME_YOL_ANAHTARI, uid] });",
     "qc.invalidateQueries({ queryKey: [DENEME_YOL_ANAHTARI] });", ("C2",)),
    ("E4 yol sözleşmeden ayrışır", KUS, "export const KUSANMA_YOLU = '/sk/keyboard/equip';",
     "export const KUSANMA_YOLU = '/sk/keyboards/equip';", ("C2",)),
    ("R1 404 yok sayılır (kuşandı sayılır)", KUS, "  if (c.durum === 404) return { tur: 'kapali', satir: c.satir };",
     "  if (c.durum === 404) return { tur: 'kusandi' };", ("C3",)),
    ("R2 404'te düğme kalır", KUS, "export const dugmeVar = (h: KusanmaHali): boolean => h.tur === 'hazir' || h.tur === 'gidiyor';",
     "export const dugmeVar = (h: KusanmaHali): boolean => h.tur.length > 0;", ("C3",)),
    ("R3 kodsuz 404 kapalı satırı yok", KUS, "  if (e.status === 404 && !e.code) return null;\n", "", ("C3",)),
    ("S1 EN söz değişir", EN, '"sk.deneme.acilim.kusan": "Equip it"', '"sk.deneme.acilim.kusan": "Equip"', ("C4",)),
    ("S2 Quantum Reforge adı düşer (web 293 + iOS sözü)", EN, '"sk.deneme.bitis.orsagit": "Go to Quantum Reforge"',
     '"sk.deneme.bitis.orsagit": "Go to the forge"', ("C4",)),
    # Onay 27+28: kural ters döndü — onaylı satır deftere geri yazılırsa / onaylı TR kayarsa / iOS'tan ayrışırsa 🔴.
    # Onay 28: defter boş; çapa son yorum satırı. Onaylı satır deftere geri yazılırsa 🔴.
    ("S3 onaylı satır deftere geri yazılır", DEF, "# (onay 28 sonrası onaysız satır yok)", "sk.deneme.acilim.kusan\n# (onay 28 sonrası onaysız satır yok)", ("C4",)),
    ("S4 aria deftere geri yazılır (onay 28)", DEF, "# (onay 28 sonrası onaysız satır yok)", "sk.deneme.acilim.aria\n# (onay 28 sonrası onaysız satır yok)", ("C4",)),
    ("S5 onaylı TR değeri kayar", "src/sk/deneme/dil/tr.json", '"sk.deneme.acilim.sonra": "Sonra"', '"sk.deneme.acilim.sonra": "Daha sonra"', ("C4",)),
    ("S7 aria iOS'tan kayar (iOS denetçisi tek başına)", "src/sk/deneme/dil/tr.json", '"sk.deneme.acilim.aria": "%@ deneme klavyesi açıldı"',
     '"sk.deneme.acilim.aria": "%@ deneme klavyesi açıldı."', ("IOS",)),
    ("S6 aria eski metne döner (onay 27 öncesi)", "src/sk/deneme/dil/tr.json", '"sk.deneme.acilim.aria": "%@ deneme klavyesi açıldı"', '"sk.deneme.acilim.aria": "Deneme %@ açıldı"', ("C4",)),
    ("G1 tüketici ilk cevabı gösterir", TOR, "gecisBul(get().gorulen, ",
     "gecisBul(get().gorulen ?? { acilanlar: [], klavyeler: [], bitti: false }, ", ("G1",)),
    ("H1 birincil düğme light", SKT, "if (birincil) fx.his('medium');", "if (birincil) fx.his('light');", ("HIS",)),
    ("Z1 kontrol: yorum sözcüğü", SKT, "Sayı burada üretilmez", "sayı burada üretilmez", ()),
    ("Z2 kontrol: eşdeğer bekleme", TOR, "export const YENIDEN_DENE_MS = 2000;", "export const YENIDEN_DENE_MS = 2_000;", ()),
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
            if dosya.endswith((".ts", ".tsx")) and kos(TSC) != 0:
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
