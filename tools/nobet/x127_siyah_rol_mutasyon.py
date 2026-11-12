#!/usr/bin/env python3
"""X134 · X127 siyah rolleri mutasyon koşusu (elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir; `.ts/.tsx` mutantı ÖNCE `tsc` ile derlenir (derlenmeyen GEÇERSİZ).
Listelenen HER denetçi KIRMIZI vermeli; biri yeşil kalırsa YAŞADI. `Y*` sahte pozitif sınavıdır: YEŞİL kalmalı.
  `nobet` = `tools/nobet/x127_siyah_rol.py`
  `jest`  = `src/sk/tema/__tests__/x127.test.ts`
Dosya her durumda geri yazılır. Koşu sürerken bu dosyalar düzenlenmez.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "nobet": ["python3", "tools/nobet/x127_siyah_rol.py"],
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "--forceExit", "src/sk/tema/__tests__/x127.test.ts"],
}
ROL = "src/sk/tema/roller.ts"
M = [
    ("M1 çekmece örtüsü sabite döner", "src/sk/kabuk/SkCekmece.tsx", "{ backgroundColor: r.ortu(0.4) }", "{ backgroundColor: 'rgba(0,0,0,0.4)' }", ("nobet",)),
    ("M2 yeni sabit siyah örtü", "src/sk/hesap/SkHesapBaglaSheet.tsx", "{ backgroundColor: renk.ortu(0.45) }", "{ backgroundColor: 'rgba(0, 0, 0, 0.45)' }", ("nobet",)),
    ("M3 perde eşiğin altına iner", "src/sk/paket/SkSandik.tsx", "'rgba(0,0,0,0.9)'", "'rgba(0,0,0,0.6)'", ("nobet",)),
    ("M4 usta üçüncü siyahı alır", "src/sk/lfa/oyun/usta/Usta.tsx", 'fill="url(#usta-omuz)" />', 'fill="url(#usta-omuz)" stroke="#000000" />', ("nobet",)),
    ("M5 çukur açıkta opak değil", ROL, "tema !== 'pro' && PALETLER[tema].cukurOpak ?", "false && PALETLER[tema].cukurOpak ?", ("nobet", "jest")),
    ("M6 gölge oranı yok", ROL, "alfa: tema === 'pro' ? alfa : alfa * PALETLER[tema].golgeOrani,", "alfa,", ("nobet", "jest")),
    ("M7 kazıma hep siyah", ROL, "hex: tema === 'pro' ? COLOR_BLACK : PALETLER[tema].kazima,", "hex: COLOR_BLACK,", ("nobet", "jest")),
    ("M8 örtü paneli açıkta zemin", ROL, "ortuPaneli: acikMi(tema) ? d(p.kart) :", "ortuPaneli: false ? d(p.kart) :", ("nobet", "jest")),
    ("M9 örtü paleti okumaz", ROL, "hex: tema === 'pro' ? COLOR_BLACK : PALETLER[tema].ortu,", "hex: COLOR_BLACK,", ("nobet", "jest")),
    ("M10 vurgu üstü metin Pro'da inkOnAccent", ROL, "vurguUstuMetin: d(pro ? COLOR_BLACK : p.vurguUstu)", "vurguUstuMetin: d(p.vurguUstu)", ("nobet", "jest")),
    ("M11 ray plakası çukur yerine gölge", "src/sk/lfa/oyun/AksiyonRayi.tsx", "const cukur = cukurTarifi(ad, 0.22);", "const cukur = golgeTarifi(ad, 0.22);", ("nobet",)),
    ("M12 VIP oyma sabit", "src/sk/ekranlar/sezon/VipEkrani.tsx", "renk={r.kazima(0.55)}", 'renk="rgba(0,0,0,0.55)"', ("nobet",)),
    # Sahte pozitif sınavı (YEŞİL kalmalı)
    ("Y1 yorumda sabit siyah", "src/sk/kabuk/SkCekmece.tsx", "{ backgroundColor: r.ortu(0.4) }",
     "{ backgroundColor: r.ortu(0.4) /* eskiden rgba(0,0,0,0.4) */ }", ("nobet",)),
    ("Y2 rol çağrısı eşdeğer yazım", "src/sk/kabuk/SkCekmece.tsx", "{ backgroundColor: r.ortu(0.4) }", "{ backgroundColor: r.ortu(0.2 + 0.2) }", ("nobet",)),
]


def kos(komut):
    return subprocess.run(komut, cwd=KOK, capture_output=True, text=True).returncode


def main():
    secim = sys.argv[1:]
    liste = [m for m in M if not secim or any(m[0].split()[0] == s for s in secim)]
    olen = gecersiz = 0
    for ad, yol, eski, yeni, denetciler in liste:
        sahte = ad.startswith("Y")
        p = os.path.join(KOK, yol)
        with open(p, encoding="utf-8") as f:
            asil = f.read()
        if asil.count(eski) != 1:
            print(f"{ad}: ÇAPA YOK — sayılmadı", flush=True)
            gecersiz += 1
            continue
        sonuc = {}
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil.replace(eski, yeni, 1))
            derlendi = kos(TSC) == 0 if yol.endswith((".ts", ".tsx")) else True
            if derlendi:
                for d in denetciler:
                    sonuc[d] = kos(DENETCI[d])
        finally:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil)
        if not derlendi:
            print(f"{ad}: GEÇERSİZ (tsc derlemedi)", flush=True)
            gecersiz += 1
            continue
        if sahte:
            kirmizi = [d for d, k in sonuc.items() if k != 0]
            if kirmizi:
                print(f"{ad}: SAHTE POZİTİF ({', '.join(kirmizi)} kırmızı)", flush=True)
            else:
                olen += 1
                print(f"{ad}: yeşil kaldı ✓", flush=True)
            continue
        yasayan = [d for d, k in sonuc.items() if k == 0]
        if yasayan:
            print(f"{ad}: YAŞADI ({', '.join(yasayan)} yeşil)", flush=True)
        else:
            olen += 1
            print(f"{ad}: öldü ({', '.join(f'{d}={k}' for d, k in sonuc.items())})", flush=True)
    print(f"\nTUTTU {olen}/{len(liste)} · geçersiz {gecersiz}")
    temiz = subprocess.run(["git", "status", "--porcelain", "--", "src"], cwd=KOK, capture_output=True, text=True).stdout.strip()
    print("ağaç: değişmedi" if temiz == ONCE else f"ağaç DEĞİŞTİ:\n{temiz}")
    sys.exit(0 if olen == len(liste) and temiz == ONCE else 1)


ONCE = subprocess.run(["git", "status", "--porcelain", "--", "src"], cwd=KOK, capture_output=True, text=True).stdout.strip()

if __name__ == "__main__":
    main()
