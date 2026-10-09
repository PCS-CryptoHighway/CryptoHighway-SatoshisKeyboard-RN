#!/usr/bin/env python3
"""Activity KAHRAMAN KARTI mutasyon koşusu (Blok 144; elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI
vermeli — biri yeşil kalırsa mutasyon YAŞADI:
  `nobet` = `tools/nobet/kahraman_karti.py` (`SK_IOS_KOK`/`SK_IOS_REF` ortamdan; iOS fac13623)
  `jest`  = `__tests__/kahraman-karti/kart.test.tsx`
Y* = sahte pozitif sınavı: anlamı değiştirmeyen düzenleme, iki denetçi de YEŞİL kalmalı.
Nöbet YÜZEYİ ölçer (anahtar · kanca · yol · ad); dal anlamı (hangi anahtar hangi hâlde)
jest'in işidir → K11/K15 yalnız jest (ilk koşuda nöbete atanmıştı, nöbet yeşil kaldı).
Dürüst seyir (Blok 144): ilk koşu 20/24 — Y1/Y2 SAHTE POZİTİF çünkü kart testi
renderer'ı sökmüyordu, giriş animasyonu ortam kapandıktan sonra koşup jest'i 1 ile
çıkarıyordu (testler geçse de) → jest "öldürmeleri" geçersizdi. Düzeltme: test her
kartı söker, kart yuva yayını ve rekor parıltısını unmount'ta durdurur.
Dosya her durumda geri yazılır. Koşu sürerken bu dosyalar düzenlenmez.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
KART = "src/screens/ActivityScreen/components/KahramanKarti/index.tsx"
MANTIK = "src/screens/ActivityScreen/components/KahramanKarti/kahraman.ts"
ACTIVITY = "src/screens/ActivityScreen/index.tsx"
DIL = "src/sk/ekranlar/ilerleme/dil.ts"
EN = "src/sk/ekranlar/ilerleme/dil/en.json"
TR = "src/sk/ekranlar/ilerleme/dil/tr.json"
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "nobet": ["python3", "tools/nobet/kahraman_karti.py"],
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "__tests__/kahraman-karti/kart.test.tsx"],
}
NJ = ("nobet", "jest")
J = ("jest",)
N = ("nobet",)
M = [
    # (ad, dosya, eski, yeni, denetçiler)
    # H1 — yüzey
    ("K1 Activity kartı çizmez", ACTIVITY, "        <KahramanKarti />\n", "", NJ[:1]),
    ("K2 kart PnlStats'ın altına kayar", ACTIVITY,
     "        <KahramanKarti />\n        <Spacer height={verticalScale(36)} />\n        <PnlStats />",
     "        <Spacer height={verticalScale(36)} />\n        <PnlStats />\n        <KahramanKarti />", N),
    # H2 — veri
    ("K3 bakiye uydurulur (cüzdan yerine sabit)", KART, "  const usd = cuzdan.data?.usdBalance;",
     "  const usd: string | undefined = cuzdan.data ? cuzdan.data.usdBalance : '0';", J),
    ("K4 cüzdan okunmaz", KART, "  const cuzdan = useWallet();", "  const cuzdan = { data: undefined as { usdBalance: string } | undefined };", NJ),
    ("K5 quantity 0 sahiplik sayılır", MANTIK, "g.esyalar.filter(e => e.quantity > 0 && e.itemCode)", "g.esyalar.filter(e => e.quantity >= 0 && e.itemCode)", J),
    ("K6 okunmamış seri 0 basılır", MANTIK, "    seri: g.ilerleme ? DurustSeri.gosterilecek(g.ilerleme.currentStreak, g.ilerleme.lastActiveDate, g.simdi) : null,",
     "    seri: g.ilerleme ? DurustSeri.gosterilecek(g.ilerleme.currentStreak, g.ilerleme.lastActiveDate, g.simdi) : 0,", J),
    ("K7 kırık seri ham sayaçla basılır", MANTIK, "DurustSeri.gosterilecek(g.ilerleme.currentStreak, g.ilerleme.lastActiveDate, g.simdi)",
     "g.ilerleme.currentStreak", J),
    # H3 — dil
    ("K8 TR köprü iOS'tan kayar", TR, '"relic.bridge#other": "◇  %2$@ İÇİN %1$d RELIC KALDI  ◇"',
     '"relic.bridge#other": "◇  %2$@ İÇİN %1$d RELIC  ◇"', NJ),
    ("K9 EN çoğul tekile düşer", EN, '"hero.streak.unit#other": "DAYS"', '"hero.streak.unit#other": "DAY"', NJ),
    ("K10 çoğul seçici ters", DIL, "${n === 1 ? 'one' : 'other'}", "${n !== 1 ? 'one' : 'other'}", J),
    ("K11 rütbe anahtarı kayar (earned → aspirant)", MANTIK, "t(kazanildi ? 'hero.rank.earned' : 'hero.rank.aspirant')",
     "t(kazanildi ? 'hero.rank.aspirant' : 'hero.rank.aspirant')", J),
    ("K12 köprü eşiği 3 → 4", MANTIK, "sahipSayisi >= 3 && sahipSayisi < SET_BOYU", "sahipSayisi >= 4 && sahipSayisi < SET_BOYU", J),
    # H4 — a11y
    ("K13 relic sayacı sesi düşer", KART, "              accessibilityLabel={sayacSesi}\n", "", NJ),
    ("K14 relic sıfır sesi sahip cümlesine kayar", KART, "        : t('a11y.relics.zero');", "        : t('a11y.relics.owned', 0, SET_BOYU);", NJ),
    ("K15 okunmamış seri sesi sıfır sesine kayar", KART, "  const seriSesi = h.seri === null ? t('sk.m3.durum.soruluyor') : ZeroLaw.daysVoice(h.seri);",
     "  const seriSesi = ZeroLaw.daysVoice(h.seri ?? 0);", J),
    ("K16 relic sesi i18next t'ye kayar (S7 kapısı dışı)", KART, "        ? t('a11y.relics.owned', h.sahipSayisi, SET_BOYU)",
     "        ? `${h.sahipSayisi} / ${SET_BOYU}`", NJ),
    # H5 — dokunuş
    ("K17 loadout yanlış salona (lfa)", KART, "onPress={() => dokun('lfaEquipment')}", "onPress={() => dokun('lfa')}", NJ),
    ("K18 anıt dokunuşu düşer", KART, "onPress={() => dokun('userStats')}", "onPress={() => undefined}", NJ),
    # H6 — ZERO LAW
    ("K19 sayaç '0/5' basar", KART, ": h.sahipSayisi > 0 ? `${h.sahipSayisi}/${SET_BOYU}` : SifirYasasi.notYet",
     ": `${h.sahipSayisi}/${SET_BOYU}`", J),
    ("K20 okunmamış sayaç NOT YET der", KART, "  const sayac = h.sahipSayisi === undefined ? SifirYasasi.unknownTight :",
     "  const sayac = h.sahipSayisi === undefined ? SifirYasasi.notYet :", J),
    # H7 — cihaz anahtarı
    ("K21 origin anahtarı iOS adından kayar", MANTIK, "export const ORIGIN_ANAHTARI = 'mastery.originStrand.v1';",
     "export const ORIGIN_ANAHTARI = 'mastery.originStrand';", NJ),
    ("K22 ustalık: eşitlik sırası bozulur", MANTIK, "    if (sayi > (en?.sayi ?? 0)) en = { dal, sayi };", "    if (sayi >= (en?.sayi ?? 1)) en = { dal, sayi };", J),
    # sahte pozitif sınavı
    ("Y1 yorum eklenir", KART, "  const cuzdan = useWallet();", "  const cuzdan = useWallet(); // cüzdan", ()),
    ("Y2 sarmalayıcıya yorum", KART, "  const dokun = (yol: SkYol) => {", "  const dokun = (yol: SkYol) => {\n    // iOS hapticFeedback()", ()),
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
        yesil_beklenir = not denetciler
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil.replace(eski, yeni, 1))
            derlendi = kos(TSC) == 0
            if derlendi:
                for d in (DENETCI if yesil_beklenir else denetciler):
                    sonuc[d] = kos(DENETCI[d])
        finally:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil)
        if not derlendi:
            print(f"{ad}: GEÇERSİZ (tsc derlemedi)", flush=True)
            gecersiz += 1
            continue
        if yesil_beklenir:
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
    temiz = subprocess.run(["git", "status", "--porcelain", "--", "src"], cwd=KOK, capture_output=True, text=True).stdout.strip()
    print("ağaç: temiz" if not temiz else f"ağaç KİRLİ:\n{temiz}")
    sys.exit(0 if olen == len(liste) and not temiz else 1)


if __name__ == "__main__":
    main()
