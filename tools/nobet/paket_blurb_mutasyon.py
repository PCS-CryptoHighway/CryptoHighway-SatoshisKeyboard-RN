#!/usr/bin/env python3
"""Paket kartı açıklaması `sk.paket.blurb.<id>` mutasyon koşusu (RN-info-101, Blok 108; elle koşulur, nöbet değil).

iOS 6ac74826 `SKPaketDTO.aciklama` aynası. Her mutasyon tek çapayı değiştirir; ÖNCE `tsc` ile derlenir:
derlenmeyen mutant GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI vermeli:
  `jest`  = `src/sk/paket/__tests__/ekran.test.tsx` › "kart açıklaması — sk.paket.blurb.<id>" (EN + TR)
  `nobet` = `src/sk/paket/nobet.sh` (iOS ↔ dil tablosu; `SK_AYNA_IOS` env'i verilmeli)
Dosya her durumda geri yazılır. `tr_yatirilan_mutasyon.py` ile AYNI ANDA koşulmaz (paket `dil/tr.json` ortak).
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()

DIL = "src/sk/paket/dil.ts"
KART = "src/sk/paket/SkPaketKarti.tsx"
TR = "src/sk/paket/dil/tr.json"

TSC = ["node", "node_modules/typescript/bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "jest": ["node", "node_modules/jest/bin/jest.js", "--ci", "--silent", "src/sk/paket/__tests__/ekran.test.tsx", "-t", "sk.paket.blurb"],
    "nobet": ["bash", "src/sk/paket/nobet.sh"],
}

M = [
    ("P1 scroll DTO blurb'una düşer", DIL, "return paketT('sk.paket.blurb.scroll', paket.blurb);", "return paket.blurb;", ["jest"]),
    ("P2 cosmetic anahtarı kayar", DIL, "'sk.paket.blurb.cosmetic'", "'sk.paket.blurb.kozmetik'", ["jest"]),
    ("P3 tanınmayan kimlik yedeği düşer", DIL, "    default:\n      return paket.blurb;", "    default:\n      return paket.name;", ["jest"]),
    ("P4 kart DTO blurb'unu basar", KART, "{paketAciklamasi(paket)}", "{paket.blurb}", ["jest"]),
    ("P5 seçili dil yok sayılır (hep EN)", DIL, "return paketT('sk.paket.blurb.scroll', paket.blurb);", "return (en as Record<string, string>)['sk.paket.blurb.scroll'] ?? paket.blurb;", ["jest"]),
    ("P6 TR tablo elle EN metni", TR, '"sk.paket.blurb.scroll": "Quantum Reforge malzemeleri: Copy Scroll ve Boost Scroll."', '"sk.paket.blurb.scroll": "Quantum Reforge materials: Copy Scrolls and Boost Scrolls."', ["jest", "nobet"]),
]


def kos(komut):
    return subprocess.run(komut, cwd=KOK, capture_output=True, text=True).returncode


def main():
    olen = gecersiz = 0
    for ad, yol, eski, yeni, denetciler in M:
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
            derlendi = kos(TSC) == 0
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
        yasayan = [d for d, k in sonuc.items() if k == 0]
        if yasayan:
            print(f"{ad}: YAŞADI ({', '.join(yasayan)} yeşil)", flush=True)
        else:
            olen += 1
            print(f"{ad}: öldü ({', '.join(f'{d}={k}' for d, k in sonuc.items())})", flush=True)
    taban = {d: kos(k) for d, k in DENETCI.items()}
    print(f"\nTUTTU {olen}/{len(M)} · geçersiz {gecersiz} · taban {taban}")
    temiz = subprocess.run(["git", "status", "--porcelain", "--", "src"], cwd=KOK, capture_output=True, text=True).stdout.strip()
    print("ağaç: temiz" if not temiz else f"ağaç KİRLİ:\n{temiz}")
    sys.exit(0 if olen == len(M) and not temiz and not any(taban.values()) else 1)


if __name__ == "__main__":
    main()
