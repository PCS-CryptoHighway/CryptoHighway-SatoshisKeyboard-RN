#!/usr/bin/env python3
"""PACKS adı + oran etiketi mutasyon koşusu (RN-paket-113, Blok 120; elle koşulur, nöbet değil).
Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI
vermeli — biri yeşil kalırsa mutasyon YAŞADI:
  `nobet` = `tools/nobet/paket_ad_oran.py` (Server b59befa4 + RN)
  `jest`  = `src/sk/paket` (`SK_AYNA_IOS` ortamdan; `dil.test` ayna denetimi iOS ağacını okur)
Dosya her durumda geri yazılır. Koşu sürerken bu dosyalar düzenlenmez.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
DIL = "src/sk/paket/dil.ts"
KART = "src/sk/paket/SkPaketKarti.tsx"
ORAN = "src/sk/paket/SkOranTablosu.tsx"
KOKE = "src/sk/paket/SkPaketlerKoku.tsx"
AYNA = "src/sk/paket/araclar/ayna.mjs"
EN = "src/sk/paket/dil/en.json"
TR = "src/sk/paket/dil/tr.json"
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "nobet": ["python3", "tools/nobet/paket_ad_oran.py"],
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "src/sk/paket"],
}
NJ = ("nobet", "jest")
CAPA = "export const paketDili = skDil;"
M = [
    # (ad, dosya, eski, yeni, denetçiler)
    # ── ad ──
    ("A1 kart başlığı DTO name", KART, "tekSatir>{paketAdi(paket)}</PaketYazi>", "tekSatir>{paket.name}</PaketYazi>", NJ),
    ("A2 onay ilk satırı DTO name", KOKE, "const satirlar = [paketAdi(i.paket)];", "const satirlar = [i.paket.name];", NJ),
    ("A3 sandık başlığı (hediye) DTO name", KOKE,
     "`${paketAdi(a.istek.paket)} · ${paketT", "`${a.istek.paket.name} · ${paketT", NJ),
    ("A4 sandık başlığı (hediyesiz) DTO name", KOKE, ": paketAdi(a.istek.paket);", ": a.istek.paket.name;", NJ),
    ("A5 scroll yanlış anahtar", DIL,
     "return paketT('sk.paket.ad.scroll', paket.name);", "return paketT('sk.paket.ad.cosmetic', paket.name);", NJ),
    ("A6 tanınmayan kimlik ham id", DIL, "    default:\n      return paket.name;", "    default:\n      return paket.id;", NJ),
    # ── oran ──
    ("O1 satır metni DTO label", ORAN, "            {oranEtiketi(paketId, o)}\n", "            {o.label}\n", NJ),
    ("O2 a11y DTO label", ORAN,
     "accessibilityLabel={`${oranEtiketi(paketId, o)} ", "accessibilityLabel={`${o.label} ", NJ),
    ("O3 oran anahtarı paket kimliksiz", DIL,
     "paketT(`sk.paket.oran.${paketId}.${oran.id}`, oran.label);", "paketT(`sk.paket.oran.${oran.id}`, oran.label);", NJ),
    # ── dil tablosu + ayna ──
    ("D1 TR ad Server'dan kaydı (EN ad)", TR,
     '"sk.paket.ad.cosmetic": "Kozmetik Paketi"', '"sk.paket.ad.cosmetic": "Cosmetic Pack"', NJ),
    ("D2 EN oran Server'dan kaydı", EN,
     '"sk.paket.oran.scroll.boost-5": "5 Boost Scrolls"', '"sk.paket.oran.scroll.boost-5": "5 Boost Scroll"', NJ),
    ("D3 ayna iOS ≠ Server ayrışmasını yutuyor", AYNA, "  if (ayrisan.length) {", "  if (ayrisan.length < 0) {", ("jest",)),
    ("D4 ayna Server okunamazsa boş tablo", AYNA,
     "    console.error(`⚪ ölçülemedi: Server ${SERVER.repo} @ ${SERVER.ref} paket.json (${dil}) okunamadı`);\n    process.exit(2);",
     "    return {};", ("jest",)),
    ("D5 ayna oran önekini almıyor", AYNA, "const SERVER_ONEKLERI = ['ad.', 'oran.'];", "const SERVER_ONEKLERI = ['ad.'];", ("jest",)),
    # ── forge reddi + Legend gerekçesi (yüzey yok; kapı) ──
    ("F1 forge ret cümlesi kopyası", DIL, CAPA, CAPA + "\nexport const forgeRet = 'Copy Scroll kalmadı. Bir Scroll paketi aç.';", ("nobet",)),
    ("F2 forge kodu blockerText'siz", DIL, CAPA, CAPA + "\nexport const forgeKod = 'NO_BOOST_SCROLL';", ("nobet",)),
    ("F3 eski katalog cümlesi", DIL, CAPA, CAPA + "\nexport const forgeEski = 'No Boost Scroll left — switch Boost off.';", ("nobet",)),
    ("L1 Legend gerekçesi kopyası", DIL, CAPA, CAPA + "\nexport const legendRet = 'Koruyucu sonraki kesime dek kalkanlı.';", ("nobet",)),
    ("L2 /sk/legend reasonText'siz", DIL, CAPA, CAPA + "\nexport const legendUc = '/sk/legend';", ("nobet",)),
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
    print(f"\nTUTTU {olen}/{len(liste)} · geçersiz {gecersiz}")
    temiz = subprocess.run(["git", "status", "--porcelain", "--", "src"], cwd=KOK, capture_output=True, text=True).stdout.strip()
    print("ağaç: temiz" if not temiz else f"ağaç KİRLİ:\n{temiz}")
    sys.exit(0 if olen == len(liste) and not temiz else 1)


if __name__ == "__main__":
    main()
