#!/usr/bin/env python3
"""TR SAYI EKİ mutasyon koşusu (RN-sayi-eki, Blok 109; RN-paket-113 Blok 120 E12–E15 + K5; elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant GEÇERSİZ sayılır (öldü
sayılmaz). Derlenen mutantta `tools/nobet/tr_sayi_eki.py` (S1 tablo + kapı testi jest'le · S2 kapılar · S5
vakum) KIRMIZI vermeli — yeşil kalırsa YAŞADI. Dosya her durumda geri yazılır; sonda ağaç temiz olmalı.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
Y = "src/sk/sayi/turkceSayiEki.ts"
GD = "src/sk/ekranlar/gunlukDonus/dil.ts"
SZ = "src/sk/ekranlar/sezon/bicim.ts"
SL = "src/sk/ekranlar/salon/dil.ts"
QS = "src/screens/ActivityScreen/components/QuestStrip/index.tsx"
NB = "tools/nobet/tr_sayi_eki.py"
TSC = ["node", "node_modules/typescript/bin/tsc", "--noEmit", "-p", "."]
NOBET = ["python3", NB]

M = [
    # ── yardımcı ──
    ("E1 belirtme kaynaştırması (y) düşer", Y, "case 'belirtme':\n      cikti = [...(o.unluyleBiter ? ['y'] : []), dar(v)];", "case 'belirtme':\n      cikti = [dar(v)];"),
    ("E2 bulunma sertleşmesi düşer", Y, "const d = SERTLER.has(o.sonHarf) ? 't' : 'd';", "const d: string = 'd';"),
    ("E3 dar ünlü o/u → ü", Y, "    case 'o':\n    case 'u':\n      return 'u';", "    case 'o':\n    case 'u':\n      return 'ü';"),
    ("E4 kesir iyeliği düşer", Y, "return [kesir ? 'iyelik' : 'belirtme', kalan];", "return ['belirtme', kalan];"),
    ("E5 saat '21:00' saat okunmaz", Y, "if (basamak.every(c => c === '0')) basamak", "if (basamak.length < 0) basamak"),
    ("E6 ayırıcı süzülmez", Y, ".filter(c => c !== '.' && c !== ',');", ".filter(c => c !== ',');"),
    ("E7 yüzler 'bin' okunur", Y, "if (n % 1000n !== 0n) return 'yüz';", "if (n % 1000n !== 0n) return 'bin';"),
    ("E8 büyük harf korunmaz", Y, "return buyukHarfli(yazili) ? buyuk(sonuc) : sonuc;", "return sonuc;"),
    ("E9 TR i büyütmesi I olur", Y, "i: 'İ',", "i: 'I',"),
    ("E10 EN de düzeltilir", Y, "if (!turkce(dil) || !(sablon.includes(\"'\")", "if (!(sablon.includes(\"'\")"),
    # Arka ekte d/t sertleşme dalı canlı hiçbir şablonda (iOS'ta da) ulaşılmaz: "-DAsIn" / "-(s)InA" arka eki d
    # taşımaz → o dalın mutantı eşdeğerdir (RN koşu 1'de yaşadı); yerine ulaşılan arka ek ünlü uyumu ölçülür.
    ("E11 arka ek ünlü uyumu düşer (Tier 6'dasın)", Y, "if (YUKSEK.has(h)) cikti.push(dar(onceki));", "if (YUKSEK.has(h)) cikti.push('i');"),
    # RN Blok 120 ← iOS Blok 117 (4f0a5489): ondalık + -ki + 'inki ilgisi.
    ("E12 ondalıkta virgül atılır (\"1,00\" yüz)", Y, "basamak = v >= 0 && v + 1 < govde.length", "basamak = v < -1 && v + 1 < govde.length"),
    ("E13 ondalıkta virgül öncesi okunur", Y, "? govde.slice(v + 1).filter(c => c !== '.')", "? govde.slice(0, v).filter(c => c !== '.')"),
    ("E14 -ki ünlü uyumuna girer (6'dakı)", Y, "if (kiYeri && (h === 'i' || h === 'ı')) {", "if (kiYeri && h === 'x') {"),
    ("E15 'inki ilgi tanınmaz (2'sinki)", Y, " || (kalan[0] === 'n' && kalan[1] === 'k')", ""),
    # ── kapılar ──
    # Blok 115 `dTf` konumlu argüman için `sayiEkiBicimle`ye geçti (eski çapa bayattı; RN Blok 120 taşıdı).
    ("K1 Daily Return kapısı yardımcıyı atlar", GD, "sayiEkiBicimle(dT(anahtar), degerler, skDil())", "sayiEkiBicimle(dT(anahtar), degerler, 'en')"),
    ("K2 sezon bicimle yardımcıyı atlar", SZ, "return sayiEkiDuzelt(kalip, degerler, skDil()).replace(", "return kalip.replace("),
    ("K3 salon kapısı dili hep EN sanır", SL, "sayiEkiDuzelt(kalip, argumanlar, skDil())", "sayiEkiDuzelt(kalip, argumanlar, 'en')"),
    ("K5 dövüş satırı TR sırasız (2 vuruşun 5'ine)", "src/sk/ekranlar/salon/dil/tr.json", "\"fight.bout.answered\": \"%2$d vuruşun %1$d'ine", "\"fight.bout.answered\": \"%d vuruşun %d'ine"),
    ("K4 QuestStrip yardımcıyı atlar", QS, "{sayiEkiDuzelt(t('quest.claimGold'), [q.rewardGold], seciliParaDili()).replace(", "{t('quest.claimGold').replace("),
    # ── nöbet ──
    ("N1 dedektör: dize biçimli kapıyı görmez", NB, """|['"]%[d@]['"])""", ")"),
]


def kos(komut):
    return subprocess.run(komut, cwd=KOK, capture_output=True, text=True).returncode


def main():
    olen = gecersiz = 0
    for ad, yol, eski, yeni in M:
        p = os.path.join(KOK, yol)
        with open(p, encoding="utf-8") as f:
            asil = f.read()
        if asil.count(eski) != 1:
            print(f"{ad}: ÇAPA YOK ({asil.count(eski)} eşleşme) — sayılmadı", flush=True)
            gecersiz += 1
            continue
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil.replace(eski, yeni, 1))
            derlendi = yol.endswith(".py") or kos(TSC) == 0
            sonuc = kos(NOBET) if derlendi else None
        finally:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil)
        if not derlendi:
            print(f"{ad}: GEÇERSİZ (tsc derlemedi)", flush=True)
            gecersiz += 1
        elif sonuc == 0:
            print(f"{ad}: YAŞADI (nöbet yeşil)", flush=True)
        else:
            olen += 1
            print(f"{ad}: öldü (nöbet={sonuc})", flush=True)
    taban = kos(NOBET)
    print(f"\nTUTTU {olen}/{len(M)} · geçersiz {gecersiz} · taban nöbet={taban}")
    temiz = subprocess.run(["git", "status", "--porcelain", "--", "src", "tools"], cwd=KOK, capture_output=True, text=True).stdout.strip()
    temiz = "\n".join(s for s in temiz.splitlines() if not s.endswith("tr_sayi_eki_mutasyon.py"))
    print("ağaç: temiz" if not temiz else f"ağaç KİRLİ:\n{temiz}")
    sys.exit(0 if olen == len(M) and taban == 0 and not temiz else 1)


if __name__ == "__main__":
    main()
