#!/usr/bin/env python3
"""Çoğul tablo okuyucusu mutasyon koşusu (RN Blok 164a; elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir. `.ts/.tsx` mutantı ÖNCE `tsc` ile derlenir: derlenmeyen
GEÇERSİZ sayılır. Listelenen HER denetçi KIRMIZI vermeli — biri yeşil kalırsa YAŞADI. `Y*`
satırları sahte pozitif sınavıdır: davranışı değiştirmeyen düzenlemede HER denetçi YEŞİL kalmalı.
  `nobet` = `tools/nobet/cogul_okuyucu.py` (statik: okuyucu çoğulu açıyor)
  `jest`  = `tools/jest/__tests__/cogulMetin.test.ts` (JS = Python = iOS `cogul_metin.py`; iOS 156 env'i)
  `a11y`  = `tools/nobet/a11y_sabit_dize.py` iOS 156 env'iyle (davranış: taşınan sayaç anahtarları "yok" → A3 vakum)
Dosya her durumda geri yazılır. Koşu sürerken bu dosyalar düzenlenmez.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
IOS156 = ["env", "SK_IOS_KOK=../IOS-cogul-156", "SK_IOS_REF=2aa4c8a9"]
DENETCI = {
    "nobet": ["python3", "tools/nobet/cogul_okuyucu.py"],
    "jest": IOS156 + ["node_modules/.bin/jest", "--ci", "--silent", "tools/jest/__tests__/cogulMetin.test.ts"],
    "a11y": IOS156 + ["python3", "tools/nobet/a11y_sabit_dize.py"],
}
JSY = "tools/jest/cogulMetin.js"
PYY = "tools/nobet/ortak.py"
SEZON = "src/sk/ekranlar/sezon/dil/cikar.mjs"
KAHRAMAN = "tools/nobet/kahraman_karti.py"
M = [
    # (ad, dosya, eski, yeni, denetçiler)
    ("M1 JS üreteç çoğulu açmaz", SEZON,
     "  for (const [k, v] of Object.entries(cogulMetin.cogulMetinleri(sozluk(dil)))) {\n"
     "    if (ONEKLER.some(o => k.startsWith(o)) || TEKLER.includes(k)) tablo[k] = v;\n  }\n", "", ("nobet",)),
    ("M2 Python nöbeti çoğulu açmaz", KAHRAMAN, "        tablo.update(cogul_metinleri(ham_c, haric=cogul))\n", "", ("nobet",)),
    ("M3 yardımcıya boş metin", "src/sk/ekranlar/salon/dil/uret.mjs",
     "cogulMetin.cogulMetinleri(goster(cogulMetin.cogulYolu(stringsYolu(dil))))", "cogulMetin.cogulMetinleri('')", ("nobet",)),
    ("M4 a11y nöbeti çoğulu bırakır (davranış)", "tools/nobet/a11y_sabit_dize.py",
     "    for d in ios:\n        ios[d].update(cogul_metinleri(ios_oku(cogul_yolu(f\"CryptoHighway/Localization/{d}.lproj/Localizable.strings\")) or \"\"))\n",
     "", ("nobet", "a11y")),
    ("M5 JS yardımcı jeton indisini yok sayar", JSY, "  if (!indis) return diger;\n", "  return diger;\n", ("jest",)),
    # RN Blok 179: yardımcı `kategori` alır; mutasyon varsayılanı `one`a çevirir (düz metin `one` açar).
    ("M6 Python yardımcı `one` açar", PYY, 'def cogul_metinleri(metin, haric=(), kategori="other"):', 'def cogul_metinleri(metin, haric=(), kategori="one"):', ("jest", "nobet")),
    ("M7 JS yardımcı %% korumaz", JSY, "(x === '%%' ? x : `%${indis}`)", "`%${indis}`", ("jest",)),
    ("M8 test geçici kopyaya çoğulu yazmaz", "src/sk/paket/__tests__/dil.test.ts",
     "          if (sozluk !== undefined) fs.writeFileSync(path.join(hedef, cogulYolu(d)), sozluk);\n", "", ("nobet",)),
    # RN Blok 179: sefer üreteci çağrıyı iki kez yapar (düz + #one/#other) → tek çağrılı salon üretecine taşındı.
    ("M9 çağrı yalnız yorumda", "src/sk/ekranlar/salon/dil/uret.mjs",
     "  const ios = { ...ayristir(ham), ...cogulMetin.cogulMetinleri(goster(cogulMetin.cogulYolu(stringsYolu(dil)))) };\n",
     "  const ios = { ...ayristir(ham) }; // ...cogulMetin.cogulMetinleri(goster(cogulMetin.cogulYolu(stringsYolu(dil))))\n", ("nobet",)),
    ("M10 JS plist varlık çözmez", JSY, "const ic = j => coz(metin.slice(j.index + j[0].length, jetonlar[i].index));",
     "const ic = j => metin.slice(j.index + j[0].length, jetonlar[i].index);", ("jest",)),
    ("M11 JS `haric` yok sayılır", JSY, "|| disari.has(anahtar)) continue;", ") continue;", ("jest",)),
    ("M12 Python tablo okuyucusu yeni ama çoğulsuz", "tools/nobet/toren_ses.py",
     "    dil_cogul = {k: cogul_metinleri(ios(cogul_yolu(v)) or \"\") for k, v in IOS_DIL.items()}\n",
     "    dil_cogul = {k: {} for k in IOS_DIL}\n", ("nobet",)),
    ("M13 çoğul yolu çift süslü f-string (164b'nin bulduğu hata)", "tools/nobet/gunluk_donus.py",
     'f"{IOS_REF}:{cogul_yolu(yol)}"', 'f"{{IOS_REF}}:{{cogul_yolu(yol)}}"', ("nobet",)),
    # Sahte pozitif sınavı (YEŞİL kalmalı)
    ("Y1 JS eşdeğer yazım", SEZON, "  for (const [k, v] of Object.entries(cogulMetin.cogulMetinleri(sozluk(dil)))) {\n",
     "  const { cogulMetinleri } = cogulMetin;\n  for (const [k, v] of Object.entries(cogulMetinleri(sozluk(dil)))) {\n", ("nobet",)),
    ("Y2 Python eşdeğer yazım", KAHRAMAN, "        tablo.update(cogul_metinleri(ham_c, haric=cogul))\n",
     "        tablo = {**tablo, **cogul_metinleri(ham_c, haric=tuple(cogul))}\n", ("nobet",)),
    ("Y3 Python eşdeğer yol yazımı", "tools/nobet/gunluk_donus.py",
     'f"{IOS_REF}:{cogul_yolu(yol)}"', 'f"{IOS_REF}:" + cogul_yolu(yol)', ("nobet",)),
]


def kos(komut):
    return subprocess.run(komut, cwd=KOK, capture_output=True, text=True).returncode


def durum():
    return subprocess.run(["git", "status", "--porcelain", "--", "src", "tools/jest", "tools/nobet"],
                          cwd=KOK, capture_output=True, text=True).stdout


def main():
    once = durum()
    secim = sys.argv[1:]
    liste = [m for m in M if not secim or any(m[0].split()[0] == s for s in secim)]
    olen = gecersiz = 0
    for ad, yol, eski, yeni, denetciler in liste:
        sahte = ad.startswith("Y")
        p = os.path.join(KOK, yol)
        with open(p, encoding="utf-8") as f:
            asil = f.read()
        if asil.count(eski) != 1:
            print(f"{ad}: ÇAPA YOK — sayılmadı", flush=True)
            gecersiz += 1
            continue
        mutant = asil.replace(eski, yeni, 1)
        sonuc = {}
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(mutant)
            derlendi = kos(TSC) == 0 if yol.endswith((".ts", ".tsx")) else True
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
        if sahte:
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
    temiz = durum() == once
    print("ağaç: koşu öncesiyle aynı" if temiz else f"ağaç DEĞİŞTİ:\n{durum()}")
    sys.exit(0 if olen == len(liste) and temiz else 1)


if __name__ == "__main__":
    main()
