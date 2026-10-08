#!/usr/bin/env python3
"""Haptik rolü mutasyon koşusu (RN-his-medium Blok 84 + RN-his-light Blok 86, 2026-10-08; elle koşulur, nöbet değil).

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
LH = "src/hook/LFA/lfa.hook.ts"
SH = "src/sk/ekranlar/ilerleme/StreakHubEkrani.tsx"
MK = "src/sk/piyasa/ManipKartlari.tsx"
UP = "src/sk/uyanis/ekran/parcalar.tsx"
AD = "src/sk/ekranlar/magaza/AbonelikDurumuEkrani.tsx"
OM = "src/hook/iap/odemeMerkezi.ts"
ON = "src/components/LFA/OnegetsuIndicator.tsx"
OP = "src/sk/ekranlar/lonca/orders/parcalar.tsx"
CO = "src/screens/CreateOrderScreen/hooks/useCreateOrder.ts"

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
    ("F1 hata tek rigid (80 ms ikincisi yok)", FX, "trigger('rigid', HAPTIK_AYAR);\n          } catch {}\n        }, 80);",
     "trigger('rigid', HAPTIK_AYAR);\n          } catch {}\n        }, 0);", ["nobet", "jest"]),
    ("F2 rigid kütüphanede heavy", FX, "  rigid: 'rigid',", "  rigid: 'impactHeavy',", ["jest"]),
    ("P1 launch BUY medium", LK, "ok && his('success')); // iOS SKLaunchDetayi", "ok && his('medium')); // iOS SKLaunchDetayi", ["nobet"]),
    ("P2 balina alarmı haptiği geri", MA, "  }, [depo]);\n\n  return (",
     "  }, [depo]);\n  useEffect(() => {\n    require('../kabuk/his').his('medium');\n  }, [secili]);\n\n  return (", ["nobet"]),
    ("C1 LFA çıkarma medium", LH, "fx.eylem('unequip', 'rigid');", "fx.eylem('unequip', 'medium');", ["nobet", "jest"]),
    # ── Blok 86 · light / argümansız (iOS 7ffed752) ──
    ("L1 kuşanma başarısı tek success", LH, "fx.his('agirBasari');", "fx.his('success');", ["nobet", "jest"]),
    ("L2 Standard kuşanma light", FX, "STANDARD: ['equip', 'medium'],", "STANDARD: ['equip', 'light'],", ["nobet", "jest"]),
    ("L3 agirBasari ikinci vuruş hemen", FX, "trigger('notificationSuccess', HAPTIK_AYAR);\n          } catch {}\n        }, 80);",
     "trigger('notificationSuccess', HAPTIK_AYAR);\n          } catch {}\n        }, 0);", ["nobet", "jest"]),
    ("L4 kimlik sting'i ters", FX, "if (itemCode && KIMLIK_KODLARI.has(itemCode)) {", "if (itemCode && !KIMLIK_KODLARI.has(itemCode)) {", ["jest"]),
    ("L5 StreakHub ilk okumayı atlar", SH, "const onceki = useRef(ham);", "const onceki = useRef<number | undefined>(undefined);", ["nobet", "jest"]),
    ("L6 sezon geri tuşu haptiği geri", SP, "// iOS: geri haptiksiz (SK itilen ekranda görünür geri yok; GuestEntryView \"his:[YOK] — GERİ\").",
     "his('light');", ["nobet"]),
    ("L7 manip enstrüman seçimi light", MK, "his('secim');\n                sec(e.id);", "his('light');\n                sec(e.id);", ["nobet"]),
    ("L8 push anahtarı light'a döner", BA, 'testID="ayar-bildirim-push"\n              hisAcik={null}', 'testID="ayar-bildirim-push"', ["nobet"]),
    ("L9 izinli push açılışı haptiksiz", BA, "      his('success'); // iOS: yalnız izin VAR + ON geçişinde", "      // iOS: yalnız izin VAR + ON geçişinde", ["nobet"]),
    ("L10 sessiz düğme sabit light", UP, "if (hisTuru) fx.his(hisTuru);", "fx.his('light');", ["nobet", "jest"]),
    ("L11 abonelik planlar light", AD, 'testID="abonelik-durumu-planlar" hisTuru="medium" ', 'testID="abonelik-durumu-planlar" ', ["nobet"]),
    ("L12 IAP teslimi haptiksiz", OM, "fx.eylem('win', 'success');", "fx.eylem('win');", ["nobet"]),
    ("L13 Onegetsu 800 ms titreşimi geri", ON, "      fx.his('heavy');\n",
     "      fx.his('heavy');\n      setInterval(() => {\n        fx.his('light');\n      }, 800);\n", ["nobet"]),
    ("L14 Order zafer töreni haptiksiz", OP, "useEffect(() => {\n    his('heavy');\n  }, []);", "useEffect(() => {}, []);", ["nobet"]),
    ("L15 günlük tahsil reddi haptiksiz", DU, "fx.sistem('dismiss', 'light');", "fx.sistem('dismiss');", ["nobet", "jest"]),
    ("L16 emir kaldıraç deseni geri", CO, "fx.his('light'); // iOS CustomButton: hapticFeedback() (kaldıraç deseni iOS'ta yok)",
     "fx.titresim([0, 10, 8, 18]);", ["nobet"]),
    ("L17 kuşanma gövdesine his girdisi sızar", LH, "mutationFn: ({ userItemId, slot }: EsyaKusanma) =>\n      equipItem(uid!, { userItemId, slot, gameSlug: 'lfa' }),",
     "mutationFn: (g: EsyaKusanma) =>\n      equipItem(uid!, { ...g, gameSlug: 'lfa' }),", ["nobet", "jest"]),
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
