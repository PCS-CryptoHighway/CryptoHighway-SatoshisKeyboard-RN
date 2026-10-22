#!/usr/bin/env python3
"""Uyanış sonuç kartı "kazandı ∧ alan yok" mutasyon koşusu (RN Blok 303, onay 29 E-1, 2026-10-15; elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde `jest` = `__tests__/sk-uyanis/sonuc-alan.test.tsx`
KIRMIZI vermeli — yeşil kalırsa mutasyon YAŞADI. Beklenen metinler testte literal
(web `strike:result.noField` EN+TR). A7 Server kökünü kardeş ortamından okur
(`SK_SERVER_DIR`/`SK_AYNA_SERVER`, yoksa ../Server). Dosya her durumda geri yazılır;
sonda `git status` temiz olmalı.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
ST = "src/sk/uyanis/ekran/Strike.tsx"
KU = "src/sk/uyanis/cekirdek/kurallar.ts"
EN = "src/sk/uyanis/dil/en.json"
TR = "src/sk/uyanis/dil/tr.json"

JEST = ["node_modules/.bin/jest", "--ci", "--silent", "__tests__/sk-uyanis/sonuc-alan.test.tsx"]
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]

M = [
    # (ad, dosya, eski, yeni, denetçiler)
    ("M1 alan-yok dalı kaybeden sözüne döner (E-1 geri)", ST,
     "if (!f) return utf('uyanis.sonuc.alan.yok', saatMetni(STRIKE_ALAN_PENCERE_SAAT, seciliParaDili()));",
     "if (!f) return ut('uyanis.sonuc.sanal');", ["jest"]),
    ("M2 alan-yok dalı ilk-sensin sözünü basar", ST,
     "utf('uyanis.sonuc.alan.yok',", "utf('uyanis.sonuc.alan.bos',", ["jest"]),
    ("M3 alan-yok saati pencereden kayar", ST,
     "saatMetni(STRIKE_ALAN_PENCERE_SAAT, seciliParaDili())", "saatMetni(STRIKE_ALAN_PENCERE_SAAT / 2, seciliParaDili())", ["jest"]),
    ("M4 kaybeden dalı da alan-yok sözünü basar", ST,
     "return ut(duz ? 'uyanis.sonuc.duz' : 'uyanis.sonuc.sanal');",
     "return ut(duz ? 'uyanis.sonuc.duz' : 'uyanis.sonuc.alan.yok');", ["jest"]),
    ("M5 ilk-sensin dalı sunucu penceresini bırakır", ST,
     "return utf('uyanis.sonuc.alan.bos', saatMetni(f.windowHours, seciliParaDili()));",
     "return utf('uyanis.sonuc.alan.bos', saatMetni(STRIKE_ALAN_PENCERE_SAAT, seciliParaDili()));", ["jest"]),
    ("M6 alan-yok rengi kazanan rengine döner", ST,
     "renk={alanYok ? c.soluk : won ? c.metin : c.vurgu}", "renk={alanYok ? c.metin : won ? c.metin : c.vurgu}", ["jest"]),
    ("M7 alanYok yüklemi kaybedeni de kapsar", ST,
     "const alanYok = won && sonuc.field == null;", "const alanYok = sonuc.field == null;", ["jest"]),
    ("M8 pencere Server aynasından kayar", KU,
     "export const STRIKE_ALAN_PENCERE_SAAT = 24;", "export const STRIKE_ALAN_PENCERE_SAAT = 12;", ["jest"]),
    ("M9 TR eski «vuruşlar» sözü döner (onay 3 W33)", TR,
     "diğer oyuncuların strike'ları oyun", "diğer vuruşlar oyun", ["jest"]),
    ("M10 EN web metninden kayar", EN,
     "No ranking for the last %@ h yet:", "No ranking for the last %@ hours yet:", ["jest"]),
]

DENETCI = {"jest": JEST}


def kos(komut):
    return subprocess.run(komut, cwd=KOK, capture_output=True, text=True).returncode


def main():
    # İsteğe bağlı: `python3 … Q4 H3` yalnız bu önekli mutasyonları koşar.
    secim = sys.argv[1:]
    liste = [m for m in M if not secim or any(m[0].split()[0] == s for s in secim)]
    olen = gecersiz = 0
    for ad, yol, eski, yeni, denetciler in liste:
        p = os.path.join(KOK, yol)
        with open(p, encoding="utf-8") as f:
            asil = f.read()
        if asil.count(eski) != 1:
            print(f"{ad}: ÇAPA YOK ({asil.count(eski)} eşleşme) — sayılmadı", flush=True)
            gecersiz += 1
            continue
        sonuc = {}
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil.replace(eski, yeni, 1))
            derlendi = yol.endswith(".json") or kos(TSC) == 0
            if derlendi:
                for d in denetciler:
                    sonuc[d] = kos(DENETCI[d])
        finally:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil)
        if not derlendi:
            gecersiz += 1
            print(f"{ad}: GEÇERSİZ (tsc derlemedi)", flush=True)
            continue
        if all(k != 0 for k in sonuc.values()):
            olen += 1
            durum = "ÖLDÜ"
        else:
            durum = "YAŞADI"
        print(f"{ad}: {durum} (tsc=0, {', '.join(f'{d}={k}' for d, k in sonuc.items())})", flush=True)
    print(f"\nmutasyon {olen}/{len(liste)} öldü · geçersiz {gecersiz}")
    temiz = subprocess.run(["git", "status", "--porcelain"], cwd=KOK, capture_output=True, text=True).stdout.strip()
    print("git status: temiz" if not temiz else f"git status: KİRLİ\n{temiz}")
    sys.exit(0 if olen == len(liste) and not temiz else 1)


if __name__ == "__main__":
    main()
