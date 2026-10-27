#!/usr/bin/env python3
"""TR YATIRILAN mutasyon koşusu (KARAR 59 k + 77 · sk-rn-tr-yatirilan, 2026-10-08; elle koşulur, nöbet değil).
RN Blok 99 (sk-rn-87-ayna): Y6 stake satırı + Y7 KARAR 78 Pazar tek ad; K1 (EN MarketPlace serbest) Y7 ile M19 oldu.
RN Blok 108 (sk-rn-info-101): Server 101 ⓘ aynası — Pazar istisnası kapandı (M28 · M30), Arena/bakiye çapası (M31–M33),
Y8 TP/SL TR adları (M34–M37), 77 b tür etiketi (M38 · K5; Blok 271 çapası bugünkü "Tuş kapakları"). Bir mutasyon birden çok (eski, yeni) çifti taşıyabilir.
her mutasyon tek çapayı değiştirir, `tr_yatirilan.py` koşar. M* KIRMIZI (vakum ⚪), K* (kontrol) YEŞİL beklenir.
Dosya her durumda geri yazılır; sonda git status temiz olmalı."""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
LO = "src/localization/locales/tr.json"
LO_EN = "src/localization/locales/en.json"
AY = "src/sk/ekranlar/ayarlar/dil/tr.json"
UY = "src/sk/uyanis/dil/tr.json"
UY_EN = "src/sk/uyanis/dil/en.json"
AR = "src/sk/bilgi/icerik-tr/arena.icerik.tr.json"
LF = "src/sk/bilgi/icerik-tr/lfa.icerik.tr.json"
MA = "src/sk/bilgi/icerik-tr/manip.icerik.tr.json"
PI = "src/sk/piyasa/dil/tr.json"
DE = "src/sk/ekranlar/defterler/dil/tr.json"
SA_EN = "src/sk/ekranlar/salon/dil/en.json"
PS = "src/sk/paket/SkPaketSonucu.tsx"
OY = "src/sk/ekranlar/salon/oyunlar.ts"
YO = "src/sk/kabuk/yol.ts"
NB = "tools/nobet/tr_yatirilan.py"
LC = "src/sk/ekranlar/lonca/dil/tr.json"
LC_EN = "src/sk/ekranlar/lonca/dil/en.json"
AN = "src/sk/ekranlar/ayarlar/dil/android.json"
CR = "src/sk/bilgi/icerik-tr/craft.icerik.tr.json"
TP = "src/sk/bilgi/icerik-tr/transparency.icerik.tr.json"
BA = "src/sk/bilgi/icerik-tr/bar.icerik.tr.json"
TE = "src/sk/terminal/bilgi/icerik-tr/terminal.icerik.tr.json"
PK = "src/sk/paket/dil/tr.json"
MG = "src/sk/ekranlar/magaza/dil/tr.json"
MG_EN = "src/sk/ekranlar/magaza/dil/en.json"
RH_EN = "src/sk/ekranlar/rehber/dil/en.json"
D489 = "tools/nobet/pazar489_onayli.txt"
D489_ONAYSIZ = "tools/nobet/pazar489_onaysiz_tr.txt"
RM = "src/sk/ekranlar/magaza/RehberModali.tsx"
M = [
    # Y3 bildirim konusu
    ("M1 ayar sayfası MARKETPLACE geri Pazar Yeri", "KIRMIZI", LO, '"MARKETPLACE": "Pazar",\n        "TRADE"', '"MARKETPLACE": "Pazar Yeri",\n        "TRADE"'),
    ("M2 SK ayarları TRADE → Ticaret", "KIRMIZI", AY, '"settings.notif.topic.trade": "İşlem"', '"settings.notif.topic.trade": "Ticaret"'),
    ("M3 konu açıklaması geri siz dili", "KIRMIZI", LO, "Almak istediğin bildirim türlerini seç", "Almak istediğiniz bildirim türlerini seçin"),
    ("M4 çapasız bildirim metni siz dili", "KIRMIZI", LO, "bildirimler burada görünecek.", "bildirimler burada görünecek, kontrol edin."),
    # Y1 stake sözü
    ("M5 TR bankrol (uyanış iade)", "KIRMIZI", UY, "tur geçersiz, yatırılan tutar geri döndü.", "tur geçersiz, BANKROL geri döndü."),
    ("M6 TR sermaye (ⓘ Arena)", "KIRMIZI", AR, "ortak bakiyenden yatırılan $1.000", "ortak sermayenden yatırılan $1.000"),
    ("M7 EN bankroll (uyanış iade)", "KIRMIZI", UY_EN, "Level with the lock: stake returned.", "Level with the lock: bankroll returned."),
    ("M8 kaynak dizesinde bankroll", "KIRMIZI", PS, "'Copy Scroll')", "'Copy bankroll')"),
    ("M9 silerek yeşil: ⓘ stake cümlesi yatır demiyor", "KIRMIZI", LF, "Seans ortak bakiyenden $1.000 yatırır.", "Seans ortak bakiyenden $1.000 alır."),
    # Y2 stake satırları
    ("M10 ölçüm kilidi: LSA ekranı geldi", "KIRMIZI", YO, "  lsa:                  { bos: 'RN: SK LSA", "  lsa:                  { ekran: 'RN: SK LSA"),
    ("M11 ölçüm kilidi: hareket kodu geldi", "KIRMIZI", OY, "export type M4Oyunu", "// SK_FOCUS_STAKE\nexport type M4Oyunu"),
    # Y4 sözlük
    ("M12 ⓘ şerit → bant", "KIRMIZI", MA, "emirlerini taşır, şerit", "emirlerini taşır, bant"),
    ("M13 piyasa ŞERİT başlığı → AKIŞ", "KIRMIZI", PI, '"sk.m3.piyasa.serit": "ŞERİT"', '"sk.m3.piyasa.serit": "AKIŞ"'),
    ("M14 ⓘ taş rolünde kapak", "KIRMIZI", LF, "Lazer sönmeden yanan tuşlara bas.", "Lazer sönmeden yanan kapaklara bas."),
    ("M15 ölü kapak istisnası: Dolap kapak sözü düştü", "KIRMIZI", DE, '"locker.subtitle": "Buradaki her kapak camdır."', '"locker.subtitle": "Buradaki her kapı camdır."'),
    ("M16 ölü tape istisnası: EN tape demiyor", "KIRMIZI", SA_EN, '"RESEND THE TAPE"', '"RESEND THE RECORD"'),
    # dedektör
    ("M17 dedektör: siz eki deseni düştü", "KIRMIZI", NB,
     'SIZ = re.compile(r"(?:iniz|ınız|unuz|ünüz)\\b|\\b(?:seçin',
     'SIZ = re.compile(r"\\b(?:seçin'),
    ("M18 dedektör: vakum tabanı aşılır", "OLCULEMEDI", NB,
     "EN_AZ_DEGER, EN_AZ_LITERAL = 4800, 1000", "EN_AZ_DEGER, EN_AZ_LITERAL = 6000, 1000"),
    # Y6 stake satırı (iOS tur 17 f5f65797)
    ("M20 Clash stake geri BAHİS", "KIRMIZI", LC, '"clash.match.stake": "YATIRILAN"', '"clash.match.stake": "BAHİS"'),
    ("M21 uyanış giriş geri miktar", "KIRMIZI", UY, "giriş %@ gold · yatırılan sanal $", "giriş %@ gold · miktar sanal $"),
    ("M22 uyanış void ayrılan", "KIRMIZI", UY, "tur geçersiz, yatırılan tutar geri döndü.", "tur geçersiz, ayrılan tutar geri döndü."),
    ("M23 Y6 vakum: EN stake satırı wager olur", "KIRMIZI", LC_EN, '"clash.match.stake": "STAKE"', '"clash.match.stake": "WAGER"'),
    # Y7 KARAR 78
    ("M19 EN konu adı MarketPlace yazımı", "KIRMIZI", LO_EN, '"marketplace": "Marketplace"', '"marketplace": "MarketPlace"'),
    ("M24 Android TR primer geri MarketPlace", "KIRMIZI", AN, "Sistem, Pazar, İşlem", "Sistem, MarketPlace, İşlem"),
    ("M25 Android EN primer geri MarketPlace", "KIRMIZI", AN, "System, Marketplace, Trade", "System, MarketPlace, Trade"),
    ("M26 1.3 kilit ekranı pazar yeri", "KIRMIZI", LO, "yakında açılacak pazarda al ve sat.", "yakında açılacak pazar yerinde al ve sat."),
    ("M27 ⓘ istisnasız sayfada pazar yeri", "KIRMIZI", LF, "Seans ortak bakiyenden $1.000 yatırır.", "Seans ortak bakiyenden $1.000 yatırır; ödül pazar yerinde."),
    ("M28 ⓘ craft geri pazar yeri (Blok 108: istisna kapandı)", "KIRMIZI", CR, "Paragon sonrası reforge, pazar, KEYS", "Paragon sonrası reforge, pazar yeri, KEYS"),
    ("M30 ⓘ transparency geri pazar yeri", "KIRMIZI", TP, "ayrıca pazar komisyonları", "ayrıca pazar yeri komisyonları"),
    ("M31 ⓘ arena.page geri bakiye/alınan", "KIRMIZI", AR, "aynı yatırılanla oynar: maç başında ortak bakiyenden yatırılan $1.000", "aynı sanal bakiyeyle oynar: maç başında ortak bakiyenden alınan $1.000"),
    ("M32 ⓘ arena.duel geri bakiye", "KIRMIZI", AR, [("Aynı piyasa, aynı yatırılan $1.000:", "Aynı piyasa, aynı $1.000 bakiye:"), ("Yatırılan $1.000 düello başında", "$1.000 düello başında")]),
    ("M33 ⓘ bar.usd geri alır", "KIRMIZI", BA, "$1.000'ı buradan yatırır", "$1.000'ını buradan alır"),
    ("M34 terminal ⓘ geri stop-loss", "KIRMIZI", TE, "zarar durdur tersi.", "stop-loss tersi."),
    ("M35 terminal ⓘ geri trailing stop", "KIRMIZI", TE, "Oynak piyasada izleyen stop erken satabilir.", "Oynak piyasada trailing stop erken satabilir."),
    ("M36 çapa: terminal ⓘ 'kâr al' yok (İngilizce adsız da)", "KIRMIZI", TE, [("likidasyon ve kâr al kesik", "likidasyon ve hedef kesik"), ("Kâr al long'da", "Hedef long'da"), ("Zarar durdur, kâr al, izleyen stop", "Zarar durdur, hedef, izleyen stop"), ("Kâr al, fiyat hedefine", "Hedef, fiyat hedefine")]),
    ("M37 dedektör: trailing deseni düştü", "KIRMIZI", NB, 'r"take[\\s-]*profit|stop[\\s-]*loss|trailing"', 'r"take[\\s-]*profit|stop[\\s-]*loss"'),
    # RN Blok 271: iOS Blok 117 (4f4a6604) blurb.cosmetic'i "Tuş kapakları, …" yaptı; çapa bugünkü metinde. M38 iki yolu da
    # (tuş · 77 b tür etiketi) kaldırır; K5 77 b tür etiketine dönüşün serbest olduğunu korur.
    ("M38 paket blurb.cosmetic: tür etiketi de tuş da yok", "KIRMIZI", PK, "Tuş kapakları, animasyonlar", "Klavye kaplamaları, animasyonlar"),
    ("M29 dedektör: pazar yeri deseni düştü", "KIRMIZI", NB, 'PAZAR_TR = re.compile(r"market\\s*place|pazar\\s*yer|oyuncu\\s+pazar")', 'PAZAR_TR = re.compile(r"market\\s*place|oyuncu\\s+pazar")'),
    # RN Blok 489 (KARAR 78 c): rol adı «oyuncu pazarı» / "player marketplace" + defter (onay 142)
    ("M39 TR guide.gold.i2 geri: oyuncu pazarının", "KIRMIZI", MG, '"Reforge bedeli + pazarın para birimi"', '"Reforge bedeli + oyuncu pazarının para birimi"'),
    ("M40 EN guide.gold.i2 geri: player marketplace", "KIRMIZI", MG_EN, '"Used for reforge cost + Marketplace currency"', '"Used for reforge cost + player marketplace currency"'),
    ("M41 dedektör: oyuncu pazarı deseni düştü", "KIRMIZI", NB, '|oyuncu\\s+pazar")\nPAZAR_EN_YAZIM', '")\nPAZAR_EN_YAZIM'),
    ("M42 defter 489 satırı silinir (yazan çıkaramaz)", "KIRMIZI", D489, "src/sk/ekranlar/magaza/dil/tr.json\tguide.gold.i2\tReforge bedeli + pazarın para birimi\n", ""),
    ("M42b onaylı satır onaysız deftere döner (ters kural, onay 142)", "KIRMIZI", D489_ONAYSIZ, "defter boş.", "defter boş.\nsrc/sk/ekranlar/magaza/dil/tr.json\tguide.gold.i2\tReforge bedeli + pazarın para birimi"),
    ("M45 EN rehber geri: Reforge and marketplace", "KIRMIZI", RH_EN, "Used for Reforge and Marketplace.", "Used for Reforge and marketplace."),
    ("M46 EN mağaza geri: Reforge cost + marketplace", "KIRMIZI", MG_EN, "Reforge cost + Marketplace. Virtual", "Reforge cost + marketplace. Virtual"),
    ("M47 EN kilit ekranı geri: upcoming marketplace", "KIRMIZI", LO_EN, "the upcoming Marketplace.", "the upcoming marketplace."),
    ("M49 ⓘ aynası EN geri: craft marketplace (Blok 491, /icerik/ dışlaması kapandı)", "KIRMIZI", "src/sk/bilgi/icerik/craft.icerik.json", "reforge after Paragon, Marketplace, KEYS", "reforge after Paragon, marketplace, KEYS"),
    ("M50 ⓘ aynası EN geri: transparency marketplace commissions", "KIRMIZI", "src/sk/bilgi/icerik/transparency.icerik.json", "plus Marketplace commissions", "plus marketplace commissions"),
    ("M48 Şartlar tür betimi istisnası bayatlar", "KIRMIZI", LO_EN, "includes an in-game marketplace where", "includes an in-game market where"),
    ("M43 canlı bayt defterden sapar", "KIRMIZI", MG, '"Reforge bedeli + pazarın para birimi"', '"Reforge bedeli + pazar para birimi"'),
    ("M44 kaynak dizesinde oyuncu pazarı", "KIRMIZI", RM, "['guide.gold.title',", "['oyuncu pazarı başlığı', 'guide.gold.title',"),
    # kontroller
    ("K1 KONTROL: EN konu adı yalnız harf büyüklüğüyle ayrışır (MARKETPLACE)", "YESIL", LO_EN, '"marketplace": "Marketplace"', '"marketplace": "MARKETPLACE"'),
    ("K5 KONTROL: blurb.cosmetic 77 b tür etiketini der (Klavye görünümleri)", "YESIL", PK, "Tuş kapakları, animasyonlar", "Klavye görünümleri, animasyonlar"),
    ("K4 KONTROL: TR pazar sözü serbest (pazar → pazarlar)", "YESIL", LO, "yakında açılacak pazarda al ve sat.", "yakında açılacak pazarlarda al ve sat."),
    ("K2 KONTROL: Dolap kapağı cümlesi değişir, kapak kalır", "YESIL", DE, '"locker.subtitle": "Buradaki her kapak camdır."', '"locker.subtitle": "Buradaki her kapak cam."'),
    ("K3 KONTROL: tuş kapağı biçimi serbest", "YESIL", LF, "Lazer sönmeden yanan tuşlara bas.", "Lazer sönmeden yanan tuşlara bas; tuş kapağı kozmetiktir."),
]


def nobet():
    r = subprocess.run([sys.executable, NB], cwd=KOK, capture_output=True, text=True)
    son = (r.stdout.strip().splitlines() or ["(çıktı yok)"])[-1]
    return r.returncode, son


def main():
    tutan = 0
    for ad, bekle, yol, *degisim in M:
        ciftler = degisim[0] if len(degisim) == 1 else [tuple(degisim)]
        p = os.path.join(KOK, yol)
        with open(p, encoding="utf-8") as f:
            asil = f.read()
        eksik = [e for e, _ in ciftler if asil.count(e) != 1]
        if eksik:
            print(f"{ad}: ÇAPA YOK ({eksik[0][:60]})", flush=True)
            continue
        yeni_metin = asil
        for eski, yeni in ciftler:
            yeni_metin = yeni_metin.replace(eski, yeni, 1)
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(yeni_metin)
            kod, ozet = nobet()
        finally:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil)
        sonuc = {0: "YESIL", 2: "OLCULEMEDI"}.get(kod, "KIRMIZI")
        tuttu = sonuc == bekle
        tutan += tuttu
        print(f"{ad}: bekle={bekle} sonuc={sonuc} {'TUTTU' if tuttu else 'KAÇIRDI'} · {ozet[:140]}", flush=True)
    kod0, ozet0 = nobet()
    durum = subprocess.run(["git", "status", "--short", "--", "src", "tools"], cwd=KOK, capture_output=True, text=True).stdout
    durum = "".join(s for s in durum.splitlines(True) if not s.rstrip().endswith("tr-yatirilan-mutasyon-karnesi.txt"))
    print(f"M0' geri alındı, taban: {'YESIL' if kod0 == 0 else 'KIRMIZI'} · {ozet0[:140]}")
    print(f"\nTUTTU {tutan}/{len(M)} · git status: {'temiz' if not durum.strip() else durum}")
    sys.exit(0 if tutan == len(M) and kod0 == 0 and not durum.strip() else 1)


if __name__ == "__main__":
    main()
