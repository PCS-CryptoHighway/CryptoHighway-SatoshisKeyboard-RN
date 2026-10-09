#!/usr/bin/env python3
"""THE TALLY a11y mutasyon koşusu (RN-tally-a11y, Blok 130; + KARAR 87 R1–R6, Blok 138; + KARAR 87 (e) E1–E8, Blok 157; elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI
vermeli — biri yeşil kalırsa mutasyon YAŞADI:
  `nobet` = `tools/nobet/tally_a11y.py` (`SK_IOS_KOK`/`SK_IOS_REF` ortamdan; Blok 138'den beri iOS 61efb4c0)
  `jest`  = `src/sk/ekranlar/ilerleme/__tests__/ekranlar.test.tsx`
  `ek`    = `tools/nobet/tr_sayi_eki.py` (S7 kapı)
  `uretec` = `node src/sk/ekranlar/ilerleme/kaynak/cikar.mjs --dogrula` (iOS stringsdict düzlemesi)
Dosya her durumda geri yazılır. Koşu sürerken bu dosyalar düzenlenmez.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
SERIT = "src/sk/ekranlar/ilerleme/TallySeridi.tsx"
ORTAK = "src/sk/ekranlar/ilerleme/ortak.tsx"
EN = "src/sk/ekranlar/ilerleme/dil/en.json"
TR = "src/sk/ekranlar/ilerleme/dil/tr.json"
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "nobet": ["python3", "tools/nobet/tally_a11y.py"],
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "src/sk/ekranlar/ilerleme/__tests__/ekranlar.test.tsx"],
    "ek": ["python3", "tools/nobet/tr_sayi_eki.py"],
    "uretec": ["node", "src/sk/ekranlar/ilerleme/kaynak/cikar.mjs", "--dogrula"],
}
URETEC = "src/sk/ekranlar/ilerleme/kaynak/cikar.mjs"
OZET = '<View testID="tally-ozet" accessible accessibilityLabel={sesli} accessibilityHint={t(\'tally.channel\')} style={stiller.satir}>'
NJ = ("nobet", "jest")
M = [
    # (ad, dosya, eski, yeni, denetçiler)
    ("K1 düğüm etiketi düşer", SERIT, "                    accessibilityLabel={dugumSesi(d, durum)}\n", "", NJ),
    ("K2 düğüm erişilebilir değil", SERIT, "                    accessible\n                    accessibilityRole", "                    accessibilityRole", NJ),
    ("K3 düğüm rolü düşer", SERIT, '                    accessibilityRole="text"\n', "", NJ),
    ("K4 bekleyen çekilmiş okunur", SERIT, "case 'bekliyor': return t('tally.a11y.knot.pending', ad);",
     "case 'bekliyor': return t('tally.a11y.knot.drawn', ad);", NJ),
    ("K5 kilitli eşiksiz", SERIT, "return t('tally.a11y.knot.locked', ad, d.esik);",
     "return t('tally.a11y.knot.locked', ad, 0);", NJ),
    ("K6 düğüm adı sigil kimliği", SERIT, "const ad = t(`tally.sigil.${d.sigilId}.name`);", "const ad = d.sigilId;", NJ),
    ("K7 kilitli argümansız (kapı değersiz)", SERIT, "return t('tally.a11y.knot.locked', ad, d.esik);",
     "return t('tally.a11y.knot.locked');", ("nobet", "jest", "ek")),
    ("H1 çekim ipucu düşer", SERIT,
     "      accessibilityHint={t('tally.a11y.draw', t(`tally.sigil.${d.sigilId}.name`))}\n", "", NJ),
    ("H2 Bas ipucunu geçirmez", ORTAK, "    accessibilityHint={accessibilityHint}\n", "", NJ),
    ("D1 TR kilitli satırı iOS'tan kayar", TR, "\"tally.a11y.knot.locked\": \"%1$@, kilitli, %2$d'de\"",
     "\"tally.a11y.knot.locked\": \"%1$@, kapalı, %2$d'de\"", NJ),
    # Eşdeğer mutant jest için: sayı eki 'da'yı çalışma anında 'de'ye düzeltir (çıktı aynı);
    # iOS'tan bayt kayması yalnız nöbetin işi (R1).
    ("D1b TR eki yazımı iOS'tan kayar", TR, "\"tally.a11y.knot.locked\": \"%1$@, kilitli, %2$d'de\"",
     "\"tally.a11y.knot.locked\": \"%1$@, kilitli, %2$d'da\"", ("nobet",)),
    ("D2 EN bekleyen satırı iOS'tan kayar", EN, "\"tally.a11y.knot.pending\": \"%1$@, waiting to be drawn\"",
     "\"tally.a11y.knot.pending\": \"%1$@, waiting\"", NJ),
    # KARAR 87 (Blok 138 ← iOS 132) — önce özet, ayrıntı istenince
    ("R1 hat kabı yine odak (çocukları yutar)", SERIT, '<View testID="tally-hat" style={stiller.gap8}>',
     '<View testID="tally-hat" accessible style={stiller.gap8}>', NJ),
    ("R2 özet düşer (üst satır odak değil)", SERIT, OZET,
     '<View testID="tally-ozet" accessibilityHint={t(\'tally.channel\')} style={stiller.satir}>', NJ),
    ("R3 özet kaba taşınır (iki öğe)", SERIT, '<View testID="tally-hat" style={stiller.gap8}>',
     '<View testID="tally-hat" accessibilityLabel={sesli} style={stiller.gap8}>', NJ),
    ("R4 tekrar satırı TalkBack'e açılır", SERIT, "              importantForAccessibility=\"no-hide-descendants\"\n", "", NJ),
    ("R5 tekrar satırı VoiceOver'a açılır", SERIT, "              accessibilityElementsHidden\n", "", NJ),
    ("R6 özet öğesi kaybolur (kimlik + odak)", SERIT, OZET,
     '<View testID="tally-ust" style={stiller.satir}>', NJ),
    # KARAR 87 (e) (Blok 157 ← iOS 143) — özet yalnız karar bilgisi
    ("E1 \"düğüm N / 8\" özete döner", SERIT, "? t('tally.a11y.line', vurus, sonrakiSesi)",
     "? t('tally.a11y.line', vurus, `${TallyHatti.ulasilan(vurus)} / ${TallyHatti.sayi}, ${sonrakiSesi}`)", NJ),
    ("E2 0 nişanda yan cümle kurulur", SERIT, "const sesli = bekleyen.length === 0", "const sesli = bekleyen.length < 0", NJ),
    ("E3 kanal ipucu kalkar", SERIT, OZET, OZET.replace(" accessibilityHint={t('tally.channel')}", ""), NJ),
    ("E4 kanal özete yazılır", SERIT, OZET,
     OZET.replace("accessibilityLabel={sesli} accessibilityHint={t('tally.channel')}", "accessibilityLabel={sesli + '. ' + t('tally.channel')}"), NJ),
    ("E5 EN tekil düşer", EN, '"tally.a11y.pending#one": "%d sigil waiting"', '"tally.a11y.pending#one": "%d sigils waiting"', NJ),
    ("E6 TR çoğul EN kopyası", TR, '"tally.a11y.pending#other": "%d nişan bekliyor"', '"tally.a11y.pending#other": "%d sigils waiting"', NJ),
    ("E7 çoğul kapısı yerine düz biçim", SERIT, "cogul('tally.a11y.pending', bekleyen.length)",
     "t('tally.a11y.pending#other', bekleyen.length)", NJ),
    ("E8 üreteç Tally çoğulunu okumaz", URETEC, "export const TALLY_COGULLAR = ['tally.a11y.pending'];",
     "export const TALLY_COGULLAR = [];", ("uretec",)),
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
