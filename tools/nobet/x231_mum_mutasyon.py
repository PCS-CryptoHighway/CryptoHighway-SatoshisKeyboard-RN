#!/usr/bin/env python3
"""X231 Terminal grafiği 1 dk mum mutasyon koşusu (KARAR 159; elle koşulur, nöbet değil).
Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI
vermeli — biri yeşil kalırsa mutasyon YAŞADI. C* kontrolleri eşdeğer değişikliktir:
hepsi YEŞİL kalmalı. Dosya her durumda geri yazılır. Koşu sürerken bu dosyalar düzenlenmez.
Her alt süreç süre sınırlı (jest 300 sn, tsc 300 sn; SIGKILL).
  `jest` = `x231-mum.test` + `grafikCevrimdisi259.test` + `grafikHazir149.test` + `x221-eksen.test`
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True, timeout=120).stdout.strip()
SAY = "src/sk/terminal/grafik/grafikSayfasi.ts"
BIL = "src/sk/terminal/grafik/SkTerminalGrafigi.tsx"
CEV = "src/sk/terminal/grafik/cevrimdisi.ts"
CIZ = "src/sk/terminal/grafik/cizgiler.ts"
IST = "src/providers/Price/pazarIstemcisi.ts"
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "jest": ["node", "node_modules/.bin/jest", "--ci", "--silent",
             "src/sk/terminal/__tests__/x231-mum.test.tsx", "src/sk/terminal/__tests__/grafikCevrimdisi259.test.tsx",
             "src/sk/terminal/__tests__/grafikHazir149.test.tsx", "src/sk/sayi/__tests__/x221-eksen.test.ts"],
}
SURE = {"jest": 300}
J = ("jest",)
M = [
    # (ad, dosya, eski, yeni, denetçiler)
    ("T1 alan serisi geri gelir (X229)", SAY, "seri=chart.addCandlestickSeries(", "seri=chart.addAreaSeries(", J),
    ("T2 yükselen düşen rengini alır", SAY, "{upColor:a.artis,", "{upColor:a.dusus,", J),
    ("T3 görünür aralık her veride kurulur", SAY, "if(n&&!aralikKuruldu){", "if(n){", J),
    ("T4 kuruluş aralığı sıfırlamaz", SAY, "  aralikKuruldu=false;\n};", "};", J),
    ("T5 yeni geçmiş grafiği yeniden kurar", BIL, "  }, [hazir, sayfa, odakta, ayar, sembol, calistir]);",
     "  }, [hazir, sayfa, odakta, yanit, ayar, sembol, calistir]);", J),
    ("T6 bayat yanıt birleştirilmez (X148)", BIL, "mumBirlestir(mumlar.current, yeni, TERMINAL_MUM_SAYISI)", "yeni", J),
    ("T7 yeni dakikada geçmiş istenmez", BIL, "if (onceki !== null && m.time > onceki) yenidenIste.current();", "", J),
    ("T8 her tikte geçmiş istenir", BIL, "if (onceki !== null && m.time > onceki) yenidenIste.current();",
     "if (onceki !== null && m.time >= onceki) yenidenIste.current();", J),
    ("T9 oluşan mum son görülen sayılır (X150)", CEV, "for (let i = yanit.length - 2; i >= 0; i--) {", "for (let i = yanit.length - 1; i >= 0; i--) {", J),
    ("T10 kapanış anı yerine açılış anı", CEV, "const kapanisMs = (yanit[i].time + 60) * 1000;", "const kapanisMs = yanit[i].time * 1000;", J),
    ("T11 birleştirmede kapanış sunucunun (bayat)", CIZ, "        close: ayni.close,\n", "        close: sonYeni.close,\n", J),
    ("T12 pencere 500 mum", IST, "export const TERMINAL_MUM_SAYISI = 300;", "export const TERMINAL_MUM_SAYISI = 500;", J),
    ("T13 yedek mum kendi fiyatından açılır (sıçrama)", IST, "const open = son ? son.close : p.value;", "const open = p.value;", J),
    ("T14 iki uç düşünce ikinci hata", IST, "throw ilkHata ?? e;", "throw e;", J),
    ("T15 klines bozuk satırı geçirir", IST, "    if (son && time <= son.time) continue;\n    sonuc.push({ time, open: o.open",
     "    sonuc.push({ time, open: o.open", J),
    ("T16 sorgu anahtarı eski chart'a döner", BIL, "queryKey: ['pazar', 'terminalMum', sembol, '1m'],", "queryKey: ['pazar', 'chart', sembol, '1m'],", J),
    ("C1 kontrol: ayar anahtar sırası", BIL, "      artis: r.veri,\n      dusus: r.kor,\n", "      dusus: r.kor,\n      artis: r.veri,\n", ()),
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
