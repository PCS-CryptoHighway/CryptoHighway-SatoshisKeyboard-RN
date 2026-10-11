#!/usr/bin/env python3
"""RN Blok 179 ayna kapıları mutasyon koşusu (elle koşulur, nöbet değil).

Blok 179 (RN ← Server 180 220571a1 + iOS 185 792aa12e) dört yeni iddia kurdu:
  · çoğul yardımcısı `one` varyantını açar (JS + Python tek kural)
  · Sefer çoğulu (`sefer.returned.body`) kategoriyi saat sayısından seçer
  · Boards `sk.boards.puan` Server `_one/_other` → "1 pt"
  · Salon: iOS 171/185 Fight Arena metni tablodan; `styleSignature` ayrıştırıcısı `AppLocale.t` çözer
Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` (TS dosyası ise) — derlenmeyen mutant GEÇERSİZ.
Derlenenlerde listelenen HER denetçi KIRMIZI vermeli; biri yeşilse mutasyon YAŞADI.
Denetçiler filo env'iyle koşulur (SK_* → IOS-ayna-185 / Server-180). Dosya her durumda geri yazılır.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()

TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
JEST = ["node_modules/.bin/jest", "--ci", "--silent"]
DENETCI = {
    "cogul": JEST + ["tools/jest/__tests__/cogulMetin.test.ts"],
    "sefer": JEST + ["src/sk/ekranlar/sefer"],
    "tahta": JEST + ["src/sk/tahta"],
    "tahta_nobet": ["python3", "tools/nobet/tahta_serit.py"],
    "salon": JEST + ["__tests__/sk-salon"],
}

M = [
    # (ad, dosya, eski, yeni, denetçiler)
    ("Y1 JS çoğul `kategori` yok sayılır", "tools/jest/cogulMetin.js",
     "const varyant = degisken && typeof degisken === 'object' ? degisken[kategori] : undefined;",
     "const varyant = degisken && typeof degisken === 'object' ? degisken.other : undefined;", ("cogul",)),
    ("Y2 Python çoğul `kategori` yok sayılır", "tools/nobet/ortak.py",
     'varyant = degisken.get(kategori) if isinstance(degisken, dict) else None',
     'varyant = degisken.get("other") if isinstance(degisken, dict) else None', ("cogul",)),
    ("S1 Sefer çoğulu kategoriyi ters seçer", "src/sk/ekranlar/sefer/dil.ts",
     "const k = `${anahtar}#${n === 1 ? 'one' : 'other'}`;\n  const dil",
     "const k = `${anahtar}#${n !== 1 ? 'one' : 'other'}`;\n  const dil", ("sefer",)),
    ("S2 Sefer ekranı düz satıra döner (1 hours)", "src/sk/ekranlar/sefer/SeferEkrani.tsx",
     "{cogulTf('sefer.returned.body', s.saatSayisi, s.saatSayisi)}", "{tf('sefer.returned.body', s.saatSayisi)}", ("sefer",)),
    ("S3 Sefer üreteci #one satırı yazmaz", "src/sk/ekranlar/sefer/dil/cikar.mjs",
     "for (const kategori of ['one', 'other']) {", "for (const kategori of ['other']) {", ("sefer",)),
    ("B1 Boards puan çoğulsuz", "src/sk/tahta/kulvar.ts",
     "return tahtaCogulTf('sk.boards.puan', Math.sign(v) * Math.round(Math.abs(v)), hane(v, dil, 0));",
     "return tahtaTf('sk.boards.puan', hane(v, dil, 0));", ("tahta",)),
    ("B2 Boards EN #one Server'dan kaydı", "src/sk/tahta/dil/en.json",
     '"sk.boards.puan#one": "%@ pt"', '"sk.boards.puan#one": "%@ pts"', ("tahta", "tahta_nobet")),
    ("B3 Boards nöbeti Server çoğulunu düz anahtar sayar", "tools/nobet/tahta_serit.py",
     '        m = re.match(r"^(.+)_(one|other)$", k)\n', '        m = None\n', ("tahta_nobet",)),
    ("B4 Boards dil kapısı kategoriyi ters seçer", "src/sk/tahta/dil.ts",
     "const k = `${anahtar}#${n === 1 ? 'one' : 'other'}`;", "const k = `${anahtar}#${n !== 1 ? 'one' : 'other'}`;", ("tahta",)),
    ("F1 duruş imzası sabit EN'e döner", "src/sk/ekranlar/salon/dovus.ts",
     "export const durusImzasi = (d: Durus): string => salonT(DURUS_IMZASI_ANAHTARI[d]);",
     "export const durusImzasi = (d: Durus): string => ({ ronin: 'BALANCED FORM', bushido: 'PARRY DISCIPLINE', tempest: 'STRIKE VELOCITY', tetsu: 'ENDURANCE STANCE' })[d];",
     ("salon",)),
    ("F2 KUŞANILI çipi sabit EN", "src/sk/ekranlar/salon/DurusOdasiEkrani.tsx",
     "metin={salonT('fight.stance.equipped')}", 'metin="EQUIPPED"', ("salon",)),
    ("F3 FIRST CLEAR çipi sabit EN (anahtar koddan düşer)", "src/sk/ekranlar/salon/DovusSahnesi.tsx",
     "metin={salonT('fight.bout.firstClear')}", 'metin="FIRST CLEAR"', ("salon",)),
    ("F4 imza anahtarı kayar", "src/sk/ekranlar/salon/dovus.ts",
     "  tempest: 'fight.stance.style.tempest',", "  tempest: 'fight.stance.style.tetsu',", ("salon",)),
    ("F5 ayrıştırıcı `AppLocale.t` dalını bilmez", "src/sk/ekranlar/salon/sozlesme/uret.mjs",
     "    if (anahtarlar) sonuc[m[1]] = m[2];\n    else if (m[2] in iosEn) sonuc[m[1]] = iosEn[m[2]];",
     "    if (anahtarlar) sonuc[m[1]] = m[2];\n    else if (false) sonuc[m[1]] = iosEn[m[2]];", ("salon",)),
]


def kos(komut):
    return subprocess.run(komut, cwd=KOK, capture_output=True, text=True, stdin=subprocess.DEVNULL).returncode


def main():
    olen = gecersiz = 0
    for ad, dosya, eski, yeni, denetciler in M:
        p = os.path.join(KOK, dosya)
        with open(p, encoding="utf-8") as f:
            asil = f.read()
        if asil.count(eski) != 1:
            print(f"{ad}: ÇAPA YOK ya da tek değil ({asil.count(eski)})", flush=True)
            gecersiz += 1
            continue
        sonuc = {}
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil.replace(eski, yeni, 1))
            derlendi = not dosya.endswith((".ts", ".tsx")) or kos(TSC) == 0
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
    print(f"\nTUTTU {olen}/{len(M)} · geçersiz {gecersiz}")
    temiz = subprocess.run(["git", "status", "--porcelain", "--untracked-files=no", "--", "src", "tools"], cwd=KOK, capture_output=True, text=True).stdout.strip()
    print("ağaç: temiz" if not temiz else f"ağaç KİRLİ:\n{temiz}")
    sys.exit(0 if olen == len(M) and not temiz else 1)


if __name__ == "__main__":
    main()
