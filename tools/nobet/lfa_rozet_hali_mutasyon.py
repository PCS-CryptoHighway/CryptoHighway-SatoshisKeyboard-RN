#!/usr/bin/env python3
"""LFA rozet hâli mutasyon koşusu (RN Blok 375; elle koşulur, nöbet değil).

Kalıp `truemind_ekipman_mutasyon.py`: her mutant ÖNCE `tsc` ile derlenir (derlenmeyen
GEÇERSİZ, öldü sayılmaz); derlenenlerde listelenen HER denetçi KIRMIZI vermeli.
  `nobet` = `tools/nobet/lfa_rozet_hali.py` (`SK_IOS_KOK`/`SK_IOS_REF` ortamdan; iOS 375)
  `jest`  = `__tests__/lfa-rozet-hali`
Y* = sahte pozitif sınavı: anlamı değiştirmeyen düzenleme, iki denetçi de YEŞİL kalmalı.
Dosya her durumda geri yazılır. Koşu sürerken bu dosyalar düzenlenmez.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
SERVIS = "src/services/lfa/lfa.service.ts"
HAL = "src/hook/LFA/rozetHali.ts"
KANCA = "src/hook/LFA/lfa.hook.ts"
EKIPMAN = "src/screens/ActivityScreen/components/EkipmanBolumu/index.tsx"
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "nobet": ["python3", "tools/nobet/lfa_rozet_hali.py"],
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "__tests__/lfa-rozet-hali"],
}
NJ = ("nobet", "jest")
J = ("jest",)
N = ("nobet",)
M = [
    # H1 — servis hatayı yutmaz
    ("K1 servis null döner", SERVIS, "    throw toAppError(error);\n  }\n  return data ?? null;", "    return null;\n  }\n  return data ?? null;", NJ),
    # H2 — debug satırı geri gelir
    ("K2 BADGE_DEBUG geri", KANCA, "    onSuccess: () => {\n      // iOS LFAViewModel.unequipItem", "    onSuccess: () => {\n      console.log('[BADGE_DEBUG] unequip');\n      // iOS LFAViewModel.unequipItem", N),
    # H3 — sınıflama
    ("K3 404 OFFLINE", HAL, "if (h?.status === 404) return 'kapali';", "if (h?.status === 404) return 'offline';", NJ),
    ("K4 401 OFFLINE", HAL, "if (h?.status === 401) return 'hesap';", "if (h?.status === 401) return 'offline';", NJ),
    ("K5 ACCOUNT_LINK_REQUIRED düşer", HAL, "  if (h?.status === 403 && kod === 'ACCOUNT_LINK_REQUIRED') return 'hesap';\n", "", NJ),
    ("K6 oturumsuz OFFLINE", HAL, "if (!uid) return 'hesap';", "if (!uid) return 'offline';", NJ),
    ("K7 veri varken hâl", HAL, "  if (sorgu.data !== undefined && sorgu.data !== null) return undefined;\n", "", NJ),
    # H4 — söz
    ("K8 hesap sözü başka anahtar", HAL, "return hT('sk.hesap.gerekli');", "return skT('sk.terminal.hata.hesapBagla', 'Connect');", NJ),
    # H5 — yüzey
    ("K9 rozet hâl satırı yok", EKIPMAN, "      ) : rozetHali ? (\n        <HalSatiri testID=\"ekipman-rozet-hali\" hal={rozetHali} r={r} />\n      ) : null}", "      ) : null}", NJ),
    ("K10 yuva hâl satırı yok", EKIPMAN, "      {!yuvalar?.length && yuvaHali ? <HalSatiri testID=\"ekipman-yuva-hali\" hal={yuvaHali} r={r} /> : null}\n", "", NJ),
    ("K11 yuva 0/3 basar", EKIPMAN, "bilinmiyor={!!yuvaHali}", "bilinmiyor={false}", NJ),
    # sahte pozitif sınavı
    ("Y1 yorum eklenir", HAL, "if (h?.status === 404) return 'kapali';", "if (h?.status === 404) return 'kapali'; // bayrak", ()),
]


def kos(komut):
    return subprocess.run(komut, cwd=KOK, capture_output=True, text=True).returncode


def main():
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
        yesil_beklenir = not denetciler
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil.replace(eski, yeni, 1))
            derlendi = kos(TSC) == 0
            if derlendi:
                for d in (DENETCI if yesil_beklenir else denetciler):
                    sonuc[d] = kos(DENETCI[d])
        finally:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil)
        if not derlendi:
            print(f"{ad}: GEÇERSİZ (tsc derlemedi)", flush=True)
            gecersiz += 1
            continue
        if yesil_beklenir:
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
    print("ağaç: temiz" if not temiz else f"ağaç KİRLİ:\n{temiz}")
    sys.exit(0 if olen == len(liste) and not temiz else 1)


if __name__ == "__main__":
    main()
