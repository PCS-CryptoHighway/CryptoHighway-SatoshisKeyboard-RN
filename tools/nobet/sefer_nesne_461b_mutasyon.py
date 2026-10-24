#!/usr/bin/env python3
"""Sefer nesne kapısı 461b (iOS 55db974d aynası, KARAR 125 d) mutasyon koşusu — elle koşulur, nöbet değil.

Her mutasyon tek çapayı değiştirir; denetçi sefer `cekirdek.test.ts` + `durum.test.ts` KIRMIZI vermeli,
yeşil kalırsa mutasyon YAŞADI. Mutantlar sözdizimce geçerlidir (babel-jest tip denetlemez). Dosya her
durumda geri yazılır; koşu sürerken bu dosyalar düzenlenmez (mutation-concurrent-edit-loss).
Karne `sefer-nesne-461b-mutasyon-karnesi.txt`.
"""
import pathlib
import subprocess
import sys

KOK = pathlib.Path(subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip())
KARNE = KOK / "tools/nobet/sefer-nesne-461b-mutasyon-karnesi.txt"
JEST = ["node_modules/.bin/jest", "--ci", "--silent",
        "src/sk/ekranlar/sefer/__tests__/cekirdek.test.ts", "src/sk/ekranlar/sefer/__tests__/durum.test.ts"]
CEK = "src/sk/ekranlar/sefer/cekirdek.ts"
DUR = "src/sk/ekranlar/sefer/durum.ts"
M = [
    # (ad, dosya, eski, yeni)
    ("P1 H2O para birimi değil", CEK, "['GOLD', 'H2O']", "['GOLD']"),
    ("S1 para birimi kolu düşer", CEK, "  if (itemCode != null && PARA_BIRIMI_KODLARI.includes(itemCode)) return 'sefer.reject.spent';\n", ""),
    ("S2 consumable kolu düşer", CEK, "  if (consumable) return 'sefer.reject.spent';\n", ""),
    ("S3 sıra ters: teçhizat önce", CEK,
     "  if (itemCode != null && PARA_BIRIMI_KODLARI.includes(itemCode)) return 'sefer.reject.spent';\n  if (consumable) return 'sefer.reject.spent';\n  if (gameId == null) return 'sefer.reject.notGear';\n",
     "  if (gameId == null) return 'sefer.reject.notGear';\n  if (itemCode != null && PARA_BIRIMI_KODLARI.includes(itemCode)) return 'sefer.reject.spent';\n  if (consumable) return 'sefer.reject.spent';\n"),
    ("S4 teçhizat kolu düşer", CEK, "  if (gameId == null) return 'sefer.reject.notGear';\n", ""),
    ("A1 aday hep gösterilir", CEK, "): boolean => seferNesneRetAnahtari(itemCode, consumable, gameId) === null;", "): boolean => true;"),
    ("G1 durum kodu süzgeci 409", DUR, "h.tur === 'sunucu' && h.status === 422", "h.tur === 'sunucu' && h.status >= 400"),
    ("G2 tüketilir sözü kayar", DUR, "if (h.code === 'SEFER_TUKETILIR') return seferT('sefer.reject.spent');", "if (h.code === 'SEFER_TUKETILIR') return seferT('sefer.reject.notGear');"),
    ("G3 teçhizat sözü düşer", DUR, "    if (h.code === 'SEFER_TECHIZAT_DEGIL') return seferT('sefer.reject.notGear');\n", ""),
    ("G4 gönder genel yoldan", DUR, "set({ hataMesaji: gonderHatasi(s.hata) });", "set({ hataMesaji: hataMetni(s.hata) });"),
]


def kos() -> int:
    return subprocess.run(JEST, cwd=KOK, capture_output=True, text=True).returncode


def main() -> int:
    if kos() != 0:
        print("taban yeşil değil — sınav geçersiz")
        return 1
    satirlar, yasayan = [], 0
    for ad, f, a, b in M:
        p = KOK / f
        asil = p.read_bytes()
        t = asil.decode("utf-8")
        if t.count(a) != 1:
            satirlar.append(f"⚪ {ad}: çapa {t.count(a)} kez (tek olmalı)")
            yasayan += 1
            continue
        try:
            p.write_text(t.replace(a, b, 1), encoding="utf-8")
            rc = kos()
        finally:
            p.write_bytes(asil)
        oldu = rc != 0
        yasayan += 0 if oldu else 1
        satirlar.append(f"{'🟢 öldü' if oldu else '🔴 YAŞADI'} {ad}")
    ozet = f"{len(M) - yasayan}/{len(M)} öldü"
    KARNE.write_text("# sefer nesne 461b mutasyon karnesi\n" + "\n".join(satirlar) + f"\n{ozet}\n", encoding="utf-8")
    print("\n".join(satirlar))
    print(ozet)
    return 0 if yasayan == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
