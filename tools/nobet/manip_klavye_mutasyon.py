#!/usr/bin/env python3
"""Manip pozisyonu klavye paritesi mutasyon koşusu (RN-birlesim-4 (b), Blok 82, 2026-10-08; elle koşulur, nöbet değil).
RN-manip-parite (Blok 90): Server Blok 83 `legend-lost` + iOS tur 15 (kapanış etiketi, klavye adı yalnız özetten).
RN-87-ayna (Blok 99): iOS tur 16 (Blok 87) kapanış etiketi m3 `piyasa.pozisyon.denemeBitti` · `.klavyeKaybedildi`.

Server Blok 73 `sk-manip-klavye` (KARAR 75 b): PozisyonDto `keyboard` + `closeReason`.
Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI
vermeli — biri yeşil kalırsa mutasyon YAŞADI:
  `jest`   = `src/sk/piyasa/__tests__` (ekran + sözleşme) + terminal `kok` · `kural` (sebep tablosu)
  `piyasa` = `src/sk/piyasa/sozlesme/nobet.sh` (üretici `--dogrula`)
  `ayna`   = `tools/sk-kabuk/bilgi-ayna.mjs --dogrula` (ⓘ)
Kaynak ağaçlar env ile: `SK_AYNA_SERVER` (vars. ../Server-birlesim-7) ·
`SK_AYNA_IOS` (vars. ../IOS-k6-birlesim-6). Dosya her durumda geri yazılır.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
ENV = dict(os.environ)
ENV.setdefault("SK_AYNA_SERVER", "../Server-birlesim-7")
ENV.setdefault("SK_AYNA_IOS", "../IOS-k6-birlesim-6")

MK = "src/sk/piyasa/ManipKartlari.tsx"
TP = "src/sk/piyasa/tipler.ts"
PP = "src/sk/terminal/SkPozisyonPaneli.tsx"
DE = "src/sk/piyasa/dil/en.json"
DT = "src/sk/piyasa/dil/tr.json"
SE = "src/sk/piyasa/sozlesme/sekil.js"
UR = "src/sk/piyasa/sozlesme/uret.mjs"
IE = "src/sk/bilgi/icerik/manip.icerik.json"
IT = "src/sk/bilgi/icerik-tr/manip.icerik.tr.json"
TE = "src/sk/terminal/dil/en.json"
KY = "src/sk/terminal/SkKlavyeYuvasi.tsx"

TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "src/sk/piyasa/__tests__", "src/sk/terminal/__tests__/kok.test.tsx", "src/sk/terminal/__tests__/kural.test.ts"],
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
    # ── kapanan satır: sunucunun kapattığı (trial-ended · legend-lost) — iOS tur 16 `kapanisEtiketi` (m3 anahtarı) ──
    ("C1 legend-lost düz CLOSED kalır", MK, "  if (p.closeReason === 'legend-lost') return piyasaT('sk.m3.piyasa.pozisyon.klavyeKaybedildi', 'KEYBOARD LOST');\n",
     "", ["jest"]),
    ("C2 trial-ended düz CLOSED kalır", MK, "  if (p.closeReason === 'trial-ended') return piyasaT('sk.m3.piyasa.pozisyon.denemeBitti', 'TRIAL ENDED');\n",
     "", ["jest"]),
    ("C3 sebep yerel metin (dil tablosu atlanır)", MK, "return piyasaT('sk.m3.piyasa.pozisyon.klavyeKaybedildi', 'KEYBOARD LOST');",
     "return 'KEYBOARD LOST';", ["jest"]),
    ("C3a m3 anahtarı sapar", MK, "piyasaT('sk.m3.piyasa.pozisyon.denemeBitti', 'TRIAL ENDED')",
     "piyasaT('sk.m3.piyasa.pozisyon.kapandi', 'TRIAL ENDED')", ["jest"]),
    ("C3c iki sebep yer değiştirir", MK, "if (p.closeReason === 'legend-lost') return",
     "if (p.closeReason === 'manual') return", ["jest"]),
    ("C3d TR m3 metni elle değişir", DT, '"sk.m3.piyasa.pozisyon.klavyeKaybedildi": "KLAVYE KAYBEDİLDİ"',
     '"sk.m3.piyasa.pozisyon.klavyeKaybedildi": "KLAVYE KAYBEDILDI"', ["jest", "piyasa"]),
    ("C3e EN m3 anahtarı düşer", DE, '  "sk.m3.piyasa.pozisyon.denemeBitti": "TRIAL ENDED",\n', "", ["piyasa"]),
    ("C3b etiket rolü düşer (büyütülmez)", MK, "<PYazi testID={`sk-manip-kapanis-${p.id}`} rol=\"etiket\"", "<PYazi testID={`sk-manip-kapanis-${p.id}`} rol=\"satirMetni\"", ["jest"]),
    ("C4 terminal sebep anahtarı sapar", PP, "'trial-ended': ['sk.terminal.sebep.trialEnded', 'trial ended'],",
     "'trial-ended': ['sk.terminal.sebep.legendLost', 'trial ended'],", ["jest"]),
    ("C5 terminal EN sebep metni sapar", TE, '"sk.terminal.sebep.trialEnded": "trial ended"', '"sk.terminal.sebep.trialEnded": "trial expired"', ["jest"]),
    ("C6 legend-lost anahtarı sapar", PP, "'legend-lost': ['sk.terminal.sebep.legendLost', 'keyboard lost'],",
     "'legend-lost': ['sk.terminal.sebep.trialEnded', 'keyboard lost'],", ["jest"]),
    ("C7 likidasyon sebebe ezilir", MK, "  if (p.status === 'LIQUIDATED') return piyasaT('sk.m3.piyasa.pozisyon.likide', 'LIQUIDATED');\n", "", ["jest"]),
    # ── aynı rol: terminal (pozisyon satırı + EQUIPPED KEYBOARD kartı) — iOS tur 15 M7 ──
    ("R1 terminal satırı adı kaldıraçtan türetir (+0)", PP,
     "{pozisyon.keyboard ? (\n            <Yazi rol=\"satirMetni\" renk={r.soluk} tekSatir>\n              {pozisyon.keyboard.name}",
     "{true ? (\n            <Yazi rol=\"satirMetni\" renk={r.soluk} tekSatir>\n              {pozisyon.keyboard?.name ?? \"Satoshi's Keyboard Standard +0\"}", ["jest"]),
    ("R2 klavye kartı pozisyon özetini yok sayar", KY, ": pozisyon?.keyboard?.name) ?? '—'}", ": null) ?? '—'}", ["jest"]),
    ("R3 kart yedeği Standard +0 uydurur", KY, ": pozisyon?.keyboard?.name) ?? '—'}", ": pozisyon?.keyboard?.name) ?? \"Satoshi's Keyboard Standard +0\"}", ["jest"]),
    ("R4 kart kotasyon özetini yok sayar", KY, "kaldiracKotasyon !== null ? kotasyonKlavyesi?.name :", "kaldiracKotasyon !== null ? null :", ["jest"]),
    # ── tip = Server sözleşmesi ──
    ("T1 sebep kümesi genişler", TP, "export type ManipKapanisSebebi = 'manual' | 'liquidation' | 'trial-ended' | 'legend-lost';",
     "export type ManipKapanisSebebi = 'manual' | 'liquidation' | 'trial-ended' | 'legend-lost' | 'expired';", ["jest"]),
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
    ("A3 EN ⓘ legend-lost cümlesi düşer", IE,
     " Satoshi’s Keyboard follows the same rule: when the next keeper takes it, a position opened with it closes, selling on the curve.", "", ["ayna"]),
    ("A4 TR ⓘ legend-lost cümlesi düşer", IT,
     " Satoshi’s Keyboard'da da kural aynı: sonraki koruyucu onu alınca, onunla açılan pozisyon kapanır, eğriye satar.", "", ["ayna"]),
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
