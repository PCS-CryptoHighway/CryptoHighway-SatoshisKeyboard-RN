#!/usr/bin/env python3
"""X229 Terminal grafiği alan serisi mutasyon koşusu (elle koşulur, nöbet değil).
Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI
vermeli — biri yeşil kalırsa mutasyon YAŞADI. C* kontrolleri eşdeğer değişikliktir:
hepsi YEŞİL kalmalı. Dosya her durumda geri yazılır. Koşu sürerken bu dosyalar düzenlenmez.
Her alt süreç süre sınırlı (jest 300 sn, tsc 300 sn; SIGKILL).
  `jest` = `src/sk/terminal/__tests__/x229-alan.test.tsx` + `src/sk/sayi/__tests__/x221-eksen.test.ts`
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True, timeout=120).stdout.strip()
SAY = "src/sk/terminal/grafik/grafikSayfasi.ts"
BIL = "src/sk/terminal/grafik/SkTerminalGrafigi.tsx"
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "jest": ["node", "node_modules/.bin/jest", "--ci", "--silent",
             "src/sk/terminal/__tests__/x229-alan.test.tsx", "src/sk/sayi/__tests__/x221-eksen.test.ts"],
}
SURE = {"jest": 300}
J = ("jest",)
M = [
    # (ad, dosya, eski, yeni, denetçiler)
    ("T1 mum serisine döner", SAY, "seri=chart.addAreaSeries(", "seri=chart.addCandlestickSeries(", J),
    ("T2 setData mumu ham yazar", SAY, "seri.setData(d.map(nokta));", "seri.setData(d);", J),
    ("T3 canlı update mumu ham yazar", SAY, "seri.update(nokta(m));", "seri.update(m);", J),
    ("T4 kapanış yerine açılış", SAY, "return {time:m.time,value:m.close};", "return {time:m.time,value:m.open};", J),
    ("T5 çizgi kalınlığı 1", SAY, "lineWidth:2,priceFormat", "lineWidth:1,priceFormat", J),
    ("T6 dolgu üstü çizgi rengi", SAY, "topColor:a.alanUst", "topColor:a.cizgi", J),
    ("T7 dolgu altı üst renk", SAY, "bottomColor:a.alanAlt", "bottomColor:a.alanUst", J),
    ("T8 bileşen dolgu α 0.2", BIL, "alanUst: withAlpha(r.veri, 0.3),", "alanUst: withAlpha(r.veri, 0.2),", J),
    ("T9 bileşen çizgi vurgu rengi", BIL, "      cizgi: r.veri,\n", "      cizgi: r.vurgu,\n", J),
    ("T10 bileşen alt dolgu görünür", BIL, "alanAlt: withAlpha(r.veri, 0),", "alanAlt: withAlpha(r.veri, 0.3),", J),
    ("T11 eksen gizlemesi alan serisinde planlanmaz", SAY, "sonKapanis=n?d[n-1].close:null;gizleyiPlanla();},", "sonKapanis=n?d[n-1].close:null;},", J),
    ("C1 kontrol: nokta işlevinde alan sırası", SAY, "return {time:m.time,value:m.close};", "return {value:m.close,time:m.time};", ()),
]


def oku(p):
    with open(os.path.join(KOK, p), encoding="utf-8") as f:
        return f.read()


def yaz(p, s):
    with open(os.path.join(KOK, p), "w", encoding="utf-8") as f:
        f.write(s)


def kos(cmd, sure=120):
    try:
        return subprocess.run(cmd, cwd=KOK, capture_output=True, text=True, timeout=sure).returncode
    except subprocess.TimeoutExpired:
        return 124


def main():
    print("taban:", {k: kos(v, SURE[k]) for k, v in DENETCI.items()}, "tsc", kos(TSC, 300))
    oldu = yasadi = gecersiz = kontrol_kirmizi = 0
    for ad, dosya, eski, yeni, denetciler in M:
        orijinal = oku(dosya)
        if orijinal.count(eski) != 1:
            print(f"?? {ad}: çapa {orijinal.count(eski)} kez ({dosya})")
            gecersiz += 1
            continue
        yaz(dosya, orijinal.replace(eski, yeni, 1))
        try:
            if dosya.endswith((".ts", ".tsx")) and kos(TSC, 300) != 0:
                print(f"-- {ad}: derlenmedi → GEÇERSİZ")
                gecersiz += 1
                continue
            sonuc = {k: kos(DENETCI[k], SURE[k]) for k in (denetciler or DENETCI.keys())}
            if not denetciler:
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
    print("geri alma tabanı:", {k: kos(v, SURE[k]) for k, v in DENETCI.items()})
    print(f"SONUÇ: öldü {oldu} · yaşadı {yasadi} · geçersiz {gecersiz} · kontrol kırmızı {kontrol_kirmizi}")
    sys.exit(0 if yasadi == 0 and gecersiz == 0 and kontrol_kirmizi == 0 else 1)


if __name__ == "__main__":
    main()
