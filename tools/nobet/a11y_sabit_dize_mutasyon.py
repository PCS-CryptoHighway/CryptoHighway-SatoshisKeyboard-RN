#!/usr/bin/env python3
"""A11Y SABİT DİZE mutasyon koşusu (RN Blok 138 ← iOS 132 `a11y_sabit_dize_mutasyon.py`; elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` (yalnız .ts/.tsx değişince): derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI vermeli — biri yeşil
kalırsa mutasyon YAŞADI. `YESIL_KALIR` mutantları tersidir: söylenmeyen dizeye dokunur, nöbet
YEŞİL kalmalı (sahte pozitif sınavı).
  `nobet` = `tools/nobet/a11y_sabit_dize.py` (`SK_IOS_KOK`/`SK_IOS_REF` ortamdan; iOS 61efb4c0)
  `jil`   = jest `src/sk/ekranlar/ilerleme/__tests__/ekranlar.test.tsx`
  `jqs`   = jest `__tests__/quest-serit/serit.test.tsx`
Dosya her durumda geri yazılır. Koşu sürerken bu dosyalar düzenlenmez.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
GG = "src/sk/ekranlar/ilerleme/GunlukGorevEkrani.tsx"
BA = "src/sk/ekranlar/ilerleme/BasarimlarEkrani.tsx"
QS = "src/screens/ActivityScreen/components/QuestStrip/index.tsx"
EN = "src/sk/ekranlar/ilerleme/dil/en.json"
TR = "src/sk/ekranlar/ilerleme/dil/tr.json"
NOBET = "tools/nobet/a11y_sabit_dize.py"
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "nobet": ["python3", NOBET],
    "jil": ["node_modules/.bin/jest", "--ci", "--silent", "src/sk/ekranlar/ilerleme/__tests__/ekranlar.test.tsx", "-t", "a11y sayaç"],
    "jqs": ["node_modules/.bin/jest", "--ci", "--silent", "__tests__/quest-serit/serit.test.tsx", "-t", "a11y: halka"],
}
N = ("nobet",)
YESIL_KALIR = "YESIL"
M = [
    # (ad, dosya, eski, yeni, denetçiler)
    # A1 — sabit dize geri gelir (dört yerin her biri + yeni biçimler)
    ("K1 zincir sayacı sabit EN'e döner", GG, "t('a11y.chains.of', durum.currentChain, durum.targetChain)",
     "`${durum.currentChain} of ${durum.targetChain} chains`", ("nobet", "jil")),
    ("K2 rozet sıfırı sabit EN'e döner", BA, "t('a11y.target.zero', b.esik)", "`Not started, target ${b.esik}`", ("nobet", "jil")),
    ("K3 görev sayacı sıfırı sabit EN'e döner", QS, "ilerlemeT('a11y.quests.zero')", "'No quests claimed yet, not started'", ("nobet", "jqs")),
    ("K4 halka sabit EN'e döner", QS, "ilerlemeT('a11y.target.of', q.progress, q.target)", "`${q.progress} of ${q.target}`", ("nobet", "jqs")),
    ("K5 düz tırnaklı ipucu (JSX dizesi)", GG, "            testID=\"gunluk-ilerleme-sayi\"\n",
     "            testID=\"gunluk-ilerleme-sayi\"\n            accessibilityHint=\"Chains today\"\n", N),
    ("K6 aria-label sabit", GG, "            testID=\"gunluk-ilerleme-sayi\"\n",
     "            testID=\"gunluk-ilerleme-sayi\"\n            aria-label={'Chains today'}\n", N),
    ("K7 nesne alanı sabit", QS, "ilerlemeT('a11y.quests.zero')", "({ accessibilityLabel: 'No quests' }).accessibilityLabel", N),
    # A2 — anahtar yok / yanlış tablo
    ("K8 anahtar yazım hatası", GG, "t('a11y.chains.zero', durum.targetChain)", "t('a11y.chains.zer0', durum.targetChain)", ("nobet", "jil")),
    ("K9 i18next t'ye kayar (locales'te yok)", QS, "ilerlemeT('a11y.quests.zero')", "t('a11y.quests.zero')", ("nobet", "jqs")),
    ("K10 üçlü dal anahtarı bozulur", "src/sk/ekranlar/salon/DojoEviEkrani.tsx", "'dojo.worn.a11y.hint.locked'", "'dojo.worn.a11y.hint.lockd'", N),
    # A3 — ayna kayar
    ("K11 TR zincir kesri iOS'tan kayar", TR, "\"a11y.chains.of\": \"%2$d zincirin %1$d'i\"", "\"a11y.chains.of\": \"%2$d zincirden %1$d'i\"", ("nobet", "jil")),
    ("K12 EN hedef sıfırı iOS'tan kayar", EN, "\"a11y.target.zero\": \"Not started, target %d\"", "\"a11y.target.zero\": \"Not started yet, target %d\"", ("nobet", "jil")),
    ("K13 iOS anahtarı RN'den düşer (relic, çağıransız)", EN, "  \"a11y.relics.zero\": \"No relics yet, not started\",\n", "", N),
    # A4 — istisna bayatlar
    ("K14 istisnanın dizesi değişir", "src/sk/klavye/SkKlavyeSanati.tsx", "accessibilityLabel=\"Satoshi's Keyboard\"", "accessibilityLabel=\"Satoshis Keyboard\"", N),
    # A5 — vakum (ayrıştırıcı körleşir)
    ("K15 prop deseni körleşir", NOBET, "(accessibilityLabel|accessibilityHint|", "(accessibilityLabelX|accessibilityHint|", N),
    # A6 — argüman eksik
    ("K16 zincir kesri tek argüman", GG, "t('a11y.chains.of', durum.currentChain, durum.targetChain)", "t('a11y.chains.of', durum.currentChain)", ("nobet", "jil")),
    ("K17 yedekli kapıda argüman eksik", "src/sk/ekranlar/sezon/HighwayPassEkrani.tsx", "ad, k.kota.used, k.kota.dailyCap)", "ad, k.kota.used)", N),
    # sahte pozitif sınavı — YEŞİL kalmalı
    ("Y1 karşılaştırma işleneni söylenmez (solda)", "src/sk/ekranlar/sezon/HighwayPassEkrani.tsx", "durum === 'linkRequired' ?", "'linkRequired' === durum ?", YESIL_KALIR),
    ("Y2 eylem kimliği söylenmez", "src/sk/ekranlar/defterler/gunDefteri/GunDefteriEkrani.tsx", "{ name: 'activate' }", "{ name: 'activateX' }", YESIL_KALIR),
]


def kos(komut):
    return subprocess.run(komut, cwd=KOK, capture_output=True, text=True).returncode


def main():
    secim = sys.argv[1:]
    liste = [m for m in M if not secim or any(m[0].split()[0] == s for s in secim)]
    tutan = gecersiz = 0
    for ad, yol, eski, yeni, denetciler in liste:
        p = os.path.join(KOK, yol)
        with open(p, encoding="utf-8") as f:
            asil = f.read()
        if asil.count(eski) != 1:
            print(f"{ad}: ÇAPA YOK ({asil.count(eski)} eşleşme) — sayılmadı", flush=True)
            gecersiz += 1
            continue
        sonuc, derlendi = {}, True
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil.replace(eski, yeni, 1))
            if yol.endswith((".ts", ".tsx")):
                derlendi = kos(TSC) == 0
            if derlendi:
                for d in (("nobet",) if denetciler == YESIL_KALIR else denetciler):
                    sonuc[d] = kos(DENETCI[d])
        finally:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil)
        if not derlendi:
            print(f"{ad}: GEÇERSİZ (tsc derlemedi)", flush=True)
            gecersiz += 1
            continue
        if denetciler == YESIL_KALIR:
            if sonuc["nobet"] == 0:
                tutan += 1
                print(f"{ad}: yeşil kaldı ✓", flush=True)
            else:
                print(f"{ad}: SAHTE POZİTİF (nobet={sonuc['nobet']})", flush=True)
            continue
        yasayan = [d for d, k in sonuc.items() if k == 0]
        if yasayan:
            print(f"{ad}: YAŞADI ({', '.join(yasayan)} yeşil)", flush=True)
        else:
            tutan += 1
            print(f"{ad}: öldü ({', '.join(f'{d}={k}' for d, k in sonuc.items())})", flush=True)
    print(f"\nTUTTU {tutan}/{len(liste)} · geçersiz {gecersiz}")
    temiz = subprocess.run(["git", "status", "--porcelain", "--", "src", "tools/nobet/a11y_sabit_dize.py"], cwd=KOK, capture_output=True, text=True).stdout.strip()
    print("ağaç: temiz" if not temiz else f"ağaç KİRLİ:\n{temiz}")
    sys.exit(0 if tutan == len(liste) and not temiz else 1)


if __name__ == "__main__":
    main()
