#!/usr/bin/env python3
"""Haptik rolü mutasyon koşusu (RN-his-medium, Blok 84, 2026-10-08; elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde listelenen HER denetçi
(`nobet` = `his_rol.py`, `jest` = `__tests__/his-rol`) KIRMIZI vermeli — biri
yeşil kalırsa mutasyon YAŞADI. Beklenen stiller nöbette ve testte literal
(iOS 56dc3e21). Dosya her durumda geri yazılır; sonda `git status` temiz olmalı.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
SD = "src/sk/ekranlar/sezon/depo.ts"
SP = "src/sk/ekranlar/sezon/parcalar.tsx"
DV = "src/sk/ekranlar/salon/DovusSahnesi.tsx"
VT = "src/sk/ekranlar/salon/VitrinEkrani.tsx"
BA = "src/sk/ekranlar/ayarlar/BildirimAyarlari.tsx"
BL = "src/sk/ekranlar/ayarlar/bilesenler.tsx"
SS = "src/sk/ekranlar/ilerleme/SkStreakEkrani.tsx"
SE = "src/sk/ekranlar/sefer/SeferEkrani.tsx"
ST = "src/store/skIlerlemeStore.ts"
DU = "src/sk/ekranlar/ilerleme/durum.ts"
FX = "src/sk/fx/fx.ts"
LK = "src/sk/piyasa/LaunchKartlari.tsx"
MA = "src/sk/piyasa/ManipulationEkrani.tsx"
LO = "src/components/Sheet/LoadoutBody.tsx"

NOBET = [sys.executable, "tools/nobet/his_rol.py"]
JEST = ["node_modules/.bin/jest", "--ci", "--silent", "__tests__/his-rol"]
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]

M = [
    # (ad, dosya, eski, yeni, denetçiler)
    ("S1 zirve claim her zaman success", SD, "his: zirve ? 'heavy' : 'success',", "his: 'success',", ["nobet"]),
    ("S2 şerit haptiği tondan türer", SP, "his(duyuru.his);", "his(duyuru.ton === 'uyari' ? 'light' : 'medium');", ["nobet"]),
    ("D1 Dōjō töreni medium", DV, "his(sonuc.defeated ? 'rigid' : 'success');", "his('medium');", ["nobet"]),
    ("D2 whiff light", DV, "his('soft');", "his('light');", ["nobet"]),
    ("D3 vitrin kaydı medium", VT, "his('success'); // iOS ShowcaseManagement", "his('medium'); // iOS ShowcaseManagement", ["nobet"]),
    ("A1 bildirim okuma hatası medium", BA, "his('hata'); // iOS: playEnhanced(ActionSound.error) + HapticManager.fire(.error)\n      setHata({ tur: 'yukleme'",
     "his('medium'); // iOS: playEnhanced(ActionSound.error) + HapticManager.fire(.error)\n      setHata({ tur: 'yukleme'", ["nobet"]),
    ("A2 uyarı kartı sabit haptik", BL, "if (d.his) his(d.his);", "his(d.birincil ? 'medium' : 'light');", ["nobet"]),
    ("A3 primer CTA haptiksiz", BA, "birincil: true, his: 'medium', testID: 'ayar-bildirim-primer-sor'", "birincil: true, testID: 'ayar-bildirim-primer-sor'", ["nobet"]),
    ("I1 council satırı medium", SS, "his(); // iOS SKStreakKoku: hapticFeedback()\n      git('council');", "his('medium');\n      git('council');", ["nobet"]),
    ("I2 sefer CLAIM medium'a döner", SE, "          rol=\"bolum\"\n", "          rol=\"bolum\"\n          hisTuru=\"medium\"\n", ["nobet"]),
    ("I3 seri talep hatası haptikli", ST, "      set({ talepSuruyor: false, talepHatasi: sonuc.hata });\n      return false;",
     "      fx.his('medium');\n      set({ talepSuruyor: false, talepHatasi: sonuc.hata });\n      return false;", ["nobet", "jest"]),
    ("I4 seri talep başarısı success", ST, "fx.sistem('success', 'medium');", "fx.his('success');", ["nobet", "jest"]),
    ("I5 günlük tahsil hatası haptiksiz", DU, "      fx.sistem('error', 'uyari'); // iOS DailyChallengeViewModel: play(.error, haptic: .warning)\n", "", ["nobet"]),
    ("F1 hata tek rigid (80 ms ikincisi yok)", FX, "        }, 80);", "        }, 0);", ["nobet", "jest"]),
    ("F2 rigid kütüphanede heavy", FX, "  rigid: 'rigid',", "  rigid: 'impactHeavy',", ["jest"]),
    ("P1 launch BUY medium", LK, "ok && his('success')); // iOS SKLaunchDetayi", "ok && his('medium')); // iOS SKLaunchDetayi", ["nobet"]),
    ("P2 balina alarmı haptiği geri", MA, "  }, [depo]);\n\n  return (",
     "  }, [depo]);\n  useEffect(() => {\n    require('../kabuk/his').his('medium');\n  }, [secili]);\n\n  return (", ["nobet"]),
    ("C1 LFA çıkarma medium", LO, "fx.his('rigid');", "fx.his('medium');", ["nobet"]),
]

DENETCI = {"nobet": NOBET, "jest": JEST}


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
