#!/usr/bin/env python3
"""Manip pozisyonu klavye paritesi mutasyon koşusu (RN-birlesim-4 (b), Blok 82, 2026-10-08; elle koşulur, nöbet değil).

Server Blok 73 `sk-manip-klavye` (KARAR 75 b): PozisyonDto `keyboard` + `closeReason`.
Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI
vermeli — biri yeşil kalırsa mutasyon YAŞADI:
  `jest`   = `src/sk/piyasa/__tests__` (ekran + sözleşme)
  `piyasa` = `src/sk/piyasa/sozlesme/nobet.sh` (üretici `--dogrula`)
  `ayna`   = `tools/sk-kabuk/bilgi-ayna.mjs --dogrula` (ⓘ)
Kaynak ağaçlar env ile: `SK_AYNA_SERVER` (vars. ../Server-manip-klavye) ·
`SK_AYNA_IOS` (vars. ../IOS-k6-birlesim-6). Dosya her durumda geri yazılır.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
ENV = dict(os.environ)
ENV.setdefault("SK_AYNA_SERVER", "../Server-manip-klavye")
ENV.setdefault("SK_AYNA_IOS", "../IOS-k6-birlesim-6")

MK = "src/sk/piyasa/ManipKartlari.tsx"
TP = "src/sk/piyasa/tipler.ts"
PP = "src/sk/terminal/SkPozisyonPaneli.tsx"
SE = "src/sk/piyasa/sozlesme/sekil.js"
UR = "src/sk/piyasa/sozlesme/uret.mjs"
IE = "src/sk/bilgi/icerik/manip.icerik.json"
IT = "src/sk/bilgi/icerik-tr/manip.icerik.tr.json"
TE = "src/sk/terminal/dil/en.json"
KY = "src/sk/terminal/SkKlavyeYuvasi.tsx"

TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "src/sk/piyasa/__tests__", "src/sk/terminal/__tests__/kok.test.tsx"],
    "piyasa": ["bash", "src/sk/piyasa/sozlesme/nobet.sh"],
    "ayna": ["node", "tools/sk-kabuk/bilgi-ayna.mjs", "--dogrula", "--server", ENV["SK_AYNA_SERVER"], "--ios", ENV["SK_AYNA_IOS"]],
}

M = [
    # (ad, dosya, eski, yeni, denetçiler)
    # ── açık satır: klavye adı ──
    ("K1 klavye satırı çizilmez", MK, "      {p.keyboard ? (\n", "      {p.keyboard && p.id === '' ? (\n", ["jest"]),
    ("K2 ad yerelde uydurulur", MK, "          {p.keyboard.name}\n", "          {\"Satoshi's Keyboard Standard +0\"}\n", ["jest"]),
    ("K3 null satıra varsayılan ad", MK, "          {p.keyboard.name}\n        </PYazi>\n      ) : null}",
     "          {p.keyboard.name}\n        </PYazi>\n      ) : <PYazi rol=\"satirMetni\" renk={t.renk.soluk}>Satoshi's Keyboard Standard +0</PYazi>}", ["jest"]),
    # ── kapanan satır: trial-ended ──
    ("C1 her sebep yazılır (CLOSED tekrarlanır)", MK, "{p.closeReason === 'trial-ended' ? (", "{p.closeReason ? (", ["jest"]),
    ("C2 sebep satırı çizilmez", MK, "{p.closeReason === 'trial-ended' ? (", "{p.closeReason === 'manual' ? (", ["jest"]),
    ("C3 sebep yerel metin", MK, "{sebepMetni(p.closeReason)}", "{'trial over'}", ["jest"]),
    ("C4 terminal sebep anahtarı sapar", PP, "'trial-ended': ['sk.terminal.sebep.trialEnded', 'trial ended'],",
     "'trial-ended': ['sk.terminal.sebep.legendLost', 'trial ended'],", ["jest"]),
    ("C5 terminal EN sebep metni sapar", TE, '"sk.terminal.sebep.trialEnded": "trial ended"', '"sk.terminal.sebep.trialEnded": "trial expired"', ["jest"]),
    # ── aynı rol: terminal (pozisyon satırı + EQUIPPED KEYBOARD kartı) ──
    ("R1 terminal satırı adı kaldıraçtan türetir (+0)", PP, "{pozisyon.keyboard?.name ?? klavyeAdi(kademe(pozisyon.leverage) ?? 'standard')}",
     "{klavyeAdi(kademe(pozisyon.leverage) ?? 'standard')}", ["jest"]),
    ("R2 klavye kartı sunucu adını yok sayar", KY, "{(kaldiracKotasyon !== null ? kotasyonKlavyesi?.name : pozisyon?.keyboard?.name) ?? klavyeAdi(kademe)}",
     "{(kaldiracKotasyon !== null ? kotasyonKlavyesi?.name : null) ?? klavyeAdi(kademe)}", ["jest"]),
    # ── tip = Server sözleşmesi ──
    ("T1 sebep kümesi genişler", TP, "export type ManipKapanisSebebi = 'manual' | 'liquidation' | 'trial-ended';",
     "export type ManipKapanisSebebi = 'manual' | 'liquidation' | 'trial-ended' | 'legend-lost';", ["jest"]),
    ("T2 klavye özeti alan tipi sapar", TP, "  trialEndsAt: string | null;\n}", "  trialEndsAt: number | null;\n}", ["jest"]),
    ("T3 keyboard undefined da olur", TP, "  keyboard: KlavyeOzeti | null;", "  keyboard: KlavyeOzeti | null | undefined;", ["jest"]),
    # ── üretici ──
    ("U1 typeof dizisi çözülmez", SE, "      if (dizi) return { t: 'enum'", "      if (false && dizi) return { t: 'enum'", ["piyasa"]),
    ("U2 terminal tipleri okunmaz", UR, "    ...SERVER_EK_DOSYALAR.map(d => ({ ad: d, metin: oku(resolve(SERVER, d)) })),\n", "", ["piyasa"]),
    # ── ⓘ aynası ──
    ("A1 EN ⓘ eski söz", IE,
     "The leverage comes from the keyboard you have equipped, the same rule as the terminal; with no keyboard equipped it is 1.0x (Standard), so 1 gold.",
     "Today every position is 1.0x (Standard) until keyboards arrive, so 1 gold.", ["ayna"]),
    ("A2 TR ⓘ eski söz", IT,
     "Kaldıraç kuşandığın klavyeden gelir, terminaldeki kuralın aynısı; kuşanılı klavye yoksa 1,0x (Standard), yani 1 gold.",
     "Klavyeler gelene dek bugün her pozisyon 1,0x (Standard), yani 1 gold.", ["ayna"]),
]


def kos(komut):
    return subprocess.run(komut, cwd=KOK, env=ENV, capture_output=True, text=True).returncode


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
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil.replace(eski, yeni, 1))
            derlendi = not yol.endswith((".ts", ".tsx")) or kos(TSC) == 0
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
    print(f"\nTUTTU {olen}/{len(liste)} · geçersiz {gecersiz}")
    temiz = subprocess.run(["git", "status", "--porcelain", "--", "src"], cwd=KOK, capture_output=True, text=True).stdout.strip()
    print("ağaç: temiz" if not temiz else f"ağaç KİRLİ:\n{temiz}")
    sys.exit(0 if olen == len(liste) and not temiz else 1)


if __name__ == "__main__":
    main()
