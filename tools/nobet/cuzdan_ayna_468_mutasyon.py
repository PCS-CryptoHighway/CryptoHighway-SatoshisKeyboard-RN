#!/usr/bin/env python3
"""Cüzdan DTO aynası (RN Blok 468, iOS 455) mutasyon koşusu — elle koşulur, nöbet değil.

Denetçi: `src/sk/paket/__tests__/serverSozlesmesi.test.ts` (A-24; Server `SK_SERVER_DIR`, iOS
`SK_IOS_REF` — ezmesiz koşulur). Her mutasyon tek çapayı değiştirir; ÖNCE `tsc` ile derlenir:
derlenmeyen mutant GEÇERSİZ sayılır (macOS: derlenmeyen mutant jest'i askıda bırakabilir).
K* derlenip jest'i KIRMIZI yapmalı; Y* (anlamı değiştirmeyen düzenleme) YEŞİL kalmalı.
Dosya her durumda geri yazılır. Koşu sürerken bu dosyalar düzenlenmez.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
T = "src/sk/uyanis/servis/tipler.ts"
S = "src/sk/paket/sozlesme.ts"
TEST = "src/sk/paket/__tests__/serverSozlesmesi.test.ts"

# (kod, ad, dosya, [(eski, yeni), …], beklenen: 'kirmizi' | 'yesil')
MUTANTLAR = [
    ("K1", "starterKit düşer", T, [("  starterKit?: { grantedAt: string | null };\n", "")], "kirmizi"),
    ("K2", "keysEarnable sırası kayar (Server kümesi aynı, iOS sırası değil)", T,
     [("  keysEarnable?: boolean;\n", ""),
      ("  activity?: CuzdanHareketi[];\n", "  activity?: CuzdanHareketi[];\n  keysEarnable?: boolean;\n")], "kirmizi"),
    ("K3", "klavye alanı yeniden adlanır", T, [("  lostToKeeperNo: number | null;", "  lostKeeperNo: number | null;")], "kirmizi"),
    ("K4", "bakiye usdCents düşer", T, [("usdCents?: number; gold?: number;", "gold?: number;")], "kirmizi"),
    ("K5", "connectPrompt iç alanı düşer", T, [("{ canAsk: boolean; asksLeft: number }", "{ canAsk: boolean }")], "kirmizi"),
    ("K6", "paket ekranı okunanına activity eklenir", S,
     [("cuzdan: { okunan: ['balances', 'keysEarnable'] }", "cuzdan: { okunan: ['balances', 'keysEarnable', 'activity'] }")], "kirmizi"),
    ("K7", "link `created` düşer", T, [("  created?: boolean;\n", "")], "kirmizi"),
    ("K8", "keyboard.equipped adı değişir", T,
     [("keyboard?: { equipped: CuzdanKlavyesi | null }", "keyboard?: { kusanilan: CuzdanKlavyesi | null }")], "kirmizi"),
    ("Y1", "yorum düzenlenir", T, [("/** Kuşanılmış klavye; yoksa `equipped: null`. */", "/** Kuşanılmış klavye (yoksa equipped null). */")], "yesil"),
]


def kos(komut):
    return subprocess.run(komut, cwd=KOK, capture_output=True, text=True)


def main():
    env_ref = os.environ.get("SK_IOS_REF")
    if env_ref:
        print(f"UYARI: SK_IOS_REF={env_ref} ezmesi var — ayna iOS origin/sk'ye karşı ölçülmeli", file=sys.stderr)
    sonuc = []
    for kod, ad, dosya, degisim, beklenen in MUTANTLAR:
        yol = os.path.join(KOK, dosya)
        orj = open(yol, encoding="utf-8").read()
        s = orj
        for eski, yeni in degisim:
            if eski not in s:
                print(f"{kod} {ad}: ÇAPA YOK ({eski!r})")
                return 2
            s = s.replace(eski, yeni, 1)
        try:
            open(yol, "w", encoding="utf-8").write(s)
            if kos(["npx", "tsc", "--noEmit", "-p", "."]).returncode != 0:
                durum = "GEÇERSİZ (derlenmedi)"
            else:
                r = kos(["npx", "jest", "--no-cache", TEST])
                kirmizi = r.returncode != 0
                if beklenen == "kirmizi":
                    durum = "ÖLDÜ (jest=🔴)" if kirmizi else "YAŞADI"
                else:
                    durum = "YEŞİL KALDI" if not kirmizi else "SAHTE POZİTİF (jest=🔴)"
        finally:
            open(yol, "w", encoding="utf-8").write(orj)
        satir = f"{kod} {ad}: {durum}"
        print(satir, flush=True)
        sonuc.append(durum)
    iyi = sum(d.startswith(("ÖLDÜ", "YEŞİL KALDI")) for d in sonuc)
    print(f"{iyi}/{len(sonuc)}")
    return 0 if iyi == len(sonuc) else 1


if __name__ == "__main__":
    sys.exit(main())
