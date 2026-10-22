#!/usr/bin/env python3
"""Kahraman unvanı (RN Blok 369, onay 66 §D-1) mutasyon koşusu — elle koşulur, nöbet değil.

Her mutasyon tek çapayı değiştirir; listelenen HER denetçi KIRMIZI vermeli (biri yeşil kalırsa YAŞADI):
  `nobet` = `tools/nobet/unvan_369.py` (iOS kökü/ref filo env'i: SK_IOS_KOK · SK_IOS_REF)
  `jest`  = `__tests__/kahraman-karti/kart.test.tsx` (ustalık sicili TR)
  `defter` = `tools/nobet/hata_sen.py` (onaysız defter ↔ BEKLENEN kümeleri)
  `jest_tally` = `src/sk/ekranlar/ilerleme/__tests__/ekranlar.test.tsx` (Tally kanal cümlesi TR; KARAR 116 f)
  `KONTROL` = sahte isabet sınavı: nöbet YEŞİL kalmalı («bir kerelik» relik sayılmaz).
Dosya her durumda bayt bayt geri yazılır. Koşu sürerken bu dosyalar düzenlenmez. Karne:
`tools/nobet/unvan-369-mutasyon-karnesi.txt`.
"""
import hashlib
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
TR = "src/sk/ekranlar/ilerleme/dil/tr.json"
SALON = "src/sk/ekranlar/salon/dil/tr.json"
DEFTER = "tools/i18n/onaysiz_tr.txt"
KUME = "tools/nobet/onaysiz_369.py"
KARNE = "tools/nobet/unvan-369-mutasyon-karnesi.txt"
DENETCI = {
    "nobet": ["python3", "tools/nobet/unvan_369.py"],
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "--no-cache", "-t", "ustalık sicili|relic sayacı|relic",
             "__tests__/kahraman-karti/kart.test.tsx"],
    "defter": ["python3", "tools/nobet/hata_sen.py"],
    "jest_tally": ["node_modules/.bin/jest", "--ci", "--silent", "--no-cache", "-t", "tally a11y: önce özet",
                   "src/sk/ekranlar/ilerleme/__tests__/ekranlar.test.tsx"],
}
PAKET = "src/sk/paket/dil/tr.json"
BILGI_CH = "src/sk/bilgi/icerik-tr/ch.icerik.tr.json"
BILGI_INV = "src/sk/bilgi/icerik-tr/inventory.icerik.tr.json"
SIFIR = '"a11y.relics.zero": "Henüz relic yok, başlamadı"'
D_L4 = ('src/sk/ekranlar/ilerleme/dil/tr.json:tally.sigil.the-long-wall.desc\t'
        '"Altı yüz. Hatlar tamamlanmış, parçalar yaldızlanmış, birçok relic tutulmuş."\n')
D_L4_ONAY = 'src/sk/ekranlar/ilerleme/dil/tr.json:tally.source.relic\t"İLK KAZANILMIŞ RELIC"\n'
D_SON74 = "# onaysiz_369.py ONAY_369_L4 beş satır (unvan_369 U12 ters kural). Blok 369 satırı 0; kalan 73 = Blok 364 cüzdan satırları (dokunulmadı).\n"
D_KANAL = ('src/sk/ekranlar/ilerleme/dil/tr.json:tally.channel\t"Bu duvardaki her şey odadan gelir: zincirler, yaldızlı '
           'parçalar, kazanılmış her RELIC, tamamlanmış hatlar. Başka hiçbir şey buraya yazmaz."\n')
S = '  "hero.epithet.streak": "ALEVİN KORUYUCUSU",\n'
C = '  "hero.epithet.collector": "RELIC KORUYUCUSU",\n'
D_S = 'src/sk/ekranlar/ilerleme/dil/tr.json:hero.epithet.streak\t"ALEVİN KORUYUCUSU"\n'
D_SON = "# unvan_369 U6 ters kural. 364'ün 73 cüzdan satırına bu dalda dokunulmadı (onay 70 §D-6: birleşimde 364 tarafı alınır).\n"
D_L3 = 'src/sk/ekranlar/ilerleme/dil/tr.json:a11y.relics.owned#one\t"%2$d relic içinden %1$d elde"\n'
D_SON71 = "# unvan_369 U9 ters kural. 364'ün 73 cüzdan satırına bu dalda dokunulmadı (onay 71 §D-4).\n"
M = [
    # (ad, dosya, eski, yeni, denetçiler)
    ("K1 eski yarım çeviri «KEEPER · ALEV»", TR, S, '  "hero.epithet.streak": "KEEPER · ALEV",\n', ("nobet", "jest")),
    ("K2 EN birebir «KEEPER OF RELICS»", TR, C, '  "hero.epithet.collector": "KEEPER OF RELICS",\n', ("nobet", "jest")),
    ("K3 «·» biçimi TR sözlerle «KORUYUCU · ALEV»", TR, S, '  "hero.epithet.streak": "KORUYUCU · ALEV",\n', ("nobet", "jest")),
    ("K4 İngilizce söze ek «RELIC'LERİN KORUYUCUSU»", TR, C,
     '  "hero.epithet.collector": "RELIC\'LERİN KORUYUCUSU",\n', ("nobet", "jest")),
    ("K5 noktasız I «ALEVIN KORUYUCUSU»", TR, S, '  "hero.epithet.streak": "ALEVIN KORUYUCUSU",\n', ("nobet", "jest")),
    ("K6 başka söz «ALEVİN BEKÇİSİ» (59 g)", TR, S,
     '  "hero.epithet.streak": "ALEVİN BEKÇİSİ",\n', ("nobet", "jest")),
    ("K7 kardeş unvanda artık «MASTER · ZİNCİR»", TR, '  "hero.epithet.combat": "ZİNCİRİN USTASI",\n',
     '  "hero.epithet.combat": "MASTER · ZİNCİR",\n', ("nobet", "jest")),
    ("K8 onaylı satır deftere döner (onay 70 ters kural)", DEFTER, D_SON, D_SON + D_S, ("nobet", "defter")),
    ("K9 onaylı satır deftere sapmış baytla döner", DEFTER, D_SON, D_SON + D_S.replace("KORUYUCUSU", "KORUYUCU"), ("nobet", "defter")),
    ("K10 onaylı satır ONAY_369'dan düşer (ne BEKLENEN ne ONAY)", KUME,
     '    "src/sk/ekranlar/ilerleme/dil/tr.json:hero.epithet.collector",\n})',
     '})', ("nobet",)),
    ("K11 onaylı satır BEKLENEN'e geri yazılır (defterde yok)", KUME,
     'BEKLENEN_369 = frozenset()', 'BEKLENEN_369 = frozenset({"src/sk/ekranlar/ilerleme/dil/tr.json:hero.epithet.streak"})',
     ("nobet", "defter")),
    # onay 70 §L L3 — relic eki
    ("K12 kart sayacı «relic'ten»e döner", TR, '  "a11y.relics.owned#other": "%2$d relic içinden %1$d elde",\n',
     '  "a11y.relics.owned#other": "%2$d relic\'ten %1$d elde",\n', ("nobet", "jest")),
    ("K13 Dōjō boş hâli «relic'i»ye döner", SALON, "Aynı hattan üç relic o hattın", "Bir hattın üç relic\'i o hattın", ("nobet",)),
    ("K14 başka TR satırda kesmeli ek «relic'ler»", TR, '"a11y.relics.zero": "Henüz relic yok, başlamadı"',
     '"a11y.relics.zero": "Henüz relic\'ler yok, başlamadı"', ("nobet",)),
    ("K15 Dōjō cümlesinin kalanı sapar (ek yok, çapa)", SALON, "Aynı hattan üç relic o hattın", "Aynı hattan üç relic hattın", ("nobet",)),
    ("K16 ONAY_369_L3 satırı deftere döner (onay 71 ters kural)", DEFTER, D_SON71, D_SON71 + D_L3, ("nobet", "defter")),
    ("K17 satır ONAY_369_L3'ten düşer (ne BEKLENEN ne ONAY)", KUME,
     '    "src/sk/ekranlar/salon/dil/tr.json:dojo.worn.empty",\n    "src/sk/ekranlar/ilerleme/dil/tr.json:a11y.relics.owned#one",\n    "src/sk/ekranlar/ilerleme/dil/tr.json:a11y.relics.owned#other",\n})\n',
     '    "src/sk/ekranlar/ilerleme/dil/tr.json:a11y.relics.owned#one",\n    "src/sk/ekranlar/ilerleme/dil/tr.json:a11y.relics.owned#other",\n})\n', ("nobet",)),
    # KARAR 116 eki f–g — eşya türü relic TR'de RELIC; derece «Kalıntı» kalır
    ("K18 Tally «İLK KAZANILMIŞ RELİK» geri döner", TR, '"İLK KAZANILMIŞ RELIC"', '"İLK KAZANILMIŞ RELİK"', ("nobet",)),
    ("K19 Tally kanal «kazanılmış relikler» geri döner", TR, "kazanılmış her RELIC,", "kazanılmış relikler,",
     ("nobet", "jest_tally")),
    ("K20 yumuşamış «reliği» başka satırda", TR, SIFIR, '"a11y.relics.zero": "Henüz reliği yok, başlamadı"', ("nobet",)),
    ("K21 tür rolünde «kalıntı» başka satırda", TR, SIFIR, '"a11y.relics.zero": "Henüz kalıntı yok, başlamadı"', ("nobet",)),
    ("K22 nadirlik derecesi RELIC'e çekilir (DERECE istisnası bayat; KARAR 116 g)", PAKET,
     '"sk.paket.nadirlik.relic": "Kalıntı",', '"sk.paket.nadirlik.relic": "Relic",', ("nobet",)),
    ("K23 ⓘ aynada derece dışı «relik» (envanter)", BILGI_INV, "destansı ya da kalıntı", "destansı ya da relik", ("nobet",)),
    ("K24 Server ayna geri döner «Doktrin relikleri» (AYNA_BEKLER kapalı; RN 379 ters yön)", BILGI_CH,
     "Doktrin hattından relic düşmez; kazanılır.", "Doktrin relikleri düşmez; kazanılır.", ("nobet",)),
    ("K25 Tally kanal çapadan sapar «kazanılmış RELIC»", TR, "kazanılmış her RELIC,", "kazanılmış RELIC,",
     ("nobet", "jest_tally")),
    ("K26 onaylı duvar satırı deftere döner (onay 75 ters kural)", DEFTER, D_SON74, D_SON74 + D_L4, ("nobet", "defter")),
    ("K27 onay 75 satırı ONAY_369_L4'ten düşer (ne BEKLENEN ne ONAY)", KUME,
     '    "src/sk/ekranlar/ilerleme/dil/tr.json:tally.sigil.the-long-wall.desc",\n', "", ("nobet",)),
    ("K33 onaylı kanal satırı deftere döner (onay 75 ters kural)", DEFTER, D_SON74, D_SON74 + D_KANAL, ("nobet", "defter")),
    ("K34 onaylı kanal satırı BEKLENEN'e geri yazılır (defterde yok)", KUME, "BEKLENEN_369_L4 = frozenset()",
     'BEKLENEN_369_L4 = frozenset({"src/sk/ekranlar/ilerleme/dil/tr.json:tally.channel"})', ("nobet", "defter")),
    # onay 74 §A / §L — ters kural + iki DÜZELT
    ("K29 kanal «her relic» küçük geri döner (onay 74 #3 DÜZELT öncesi; ekranda RELİC)", TR, "kazanılmış her RELIC,",
     "kazanılmış her relic,", ("nobet", "jest_tally")),
    ("K30 duvar «her relic tutulmuş» geri döner (onay 74 #6 DÜZELT öncesi)", TR, "birçok relic tutulmuş.",
     "her relic tutulmuş.", ("nobet",)),
    ("K31 onaylı L4 satırı deftere döner (onay 74 ters kural)", DEFTER, D_SON74, D_SON74 + D_L4_ONAY, ("nobet", "defter")),
    ("K32 satır ONAY_369_L4'ten düşer (ne BEKLENEN ne ONAY)", KUME,
     '    "src/sk/ekranlar/ilerleme/dil/tr.json:tally.source.relic",\n', "", ("nobet",)),
    ("K28 kontrol: «bir kerelik» relik sayılmaz (söz başı sınırı) — nöbet YEŞİL kalmalı", TR, SIFIR,
     '"a11y.relics.zero": "Henüz relic yok, bir kerelik başlamadı"', ("KONTROL",)),
]


def sha(p):
    return hashlib.sha256(open(os.path.join(KOK, p), "rb").read()).hexdigest()


def kos(ad):
    r = subprocess.run(DENETCI[ad], cwd=KOK, capture_output=True, text=True)
    return r.returncode


def main():
    dosyalar = (TR, DEFTER, KUME, SALON, PAKET, BILGI_CH, BILGI_INV)
    once = {p: sha(p) for p in dosyalar}
    for ad in DENETCI:
        if kos(ad) != 0:
            print(f"🔴 KONTROL: temiz ağaçta {ad} kırmızı — koşu yok")
            return 1
    satirlar = ["✅ kontrol: nobet · jest · defter temiz ağaçta yeşil"]
    oldu = 0
    for ad, dosya, eski, yeni, denetciler in M:
        yol = os.path.join(KOK, dosya)
        asil = open(yol, "rb").read()
        metin = asil.decode("utf-8")
        if metin.count(eski) != 1:
            satirlar.append(f"⚪ {ad}: çapa tekil değil — GEÇERSİZ")
            continue
        try:
            open(yol, "w", encoding="utf-8").write(metin.replace(eski, yeni))
            if denetciler == ("KONTROL",):
                sonuc = {"nobet": kos("nobet")}
            else:
                sonuc = {d: kos(d) for d in denetciler}
        finally:
            open(yol, "wb").write(asil)
        if denetciler == ("KONTROL",):
            if sonuc["nobet"] == 0:
                oldu += 1
                satirlar.append(f"✅ {ad} → 🟢 nobet")
            else:
                satirlar.append(f"🔴 {ad}: kontrol kırmızı (sahte isabet)")
            continue
        yasayan = [d for d, k in sonuc.items() if k == 0]
        if yasayan:
            satirlar.append(f"🔴 {ad}: YAŞADI ({', '.join(yasayan)} yeşil kaldı)")
        else:
            oldu += 1
            satirlar.append(f"✅ {ad} → 🔴 {' + '.join(denetciler)}")
    if {p: sha(p) for p in dosyalar} != once:
        satirlar.append("🔴 dosyalar geri yazılamadı — SHA farkı")
        oldu = -1
    satirlar.append(f"{'✅' if oldu == len(M) else '🔴'} MUTASYON {max(oldu, 0)}/{len(M)} · dosyalar bayt bayt geri")
    print("\n".join(satirlar))
    with open(os.path.join(KOK, KARNE), "w", encoding="utf-8") as f:
        f.write("# unvan_369 mutasyon karnesi (RN Blok 369) — tools/nobet/unvan_369_mutasyon.py\n")
        f.write("\n".join(satirlar) + "\n")
    return 0 if oldu == len(M) else 1


if __name__ == "__main__":
    sys.exit(main())
