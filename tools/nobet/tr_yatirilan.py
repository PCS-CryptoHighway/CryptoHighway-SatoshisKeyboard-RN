#!/usr/bin/env python3
"""Stake sözü · stake satırları · bildirim adları · sözlük (KARAR 59 k + KARAR 77) — sk-rn-tr-yatirilan, 2026-10-08.

Web `tests/w-tr-yatirilan.test.ts` (Blok 92, d48e17f) ve iOS tur 16 (eee94bd6) RN eşi. Rol kuralı:
  · Arena/LFK/Royale'ye konan $1.000 → EN **stake**, TR **yatırılan (tutar)**; "bankroll/bankrol/sermaye" 0
  · stake hareket satırları (Server `SK_ARENA_STAKE` · `SK_EVENT_BUY` · `SK_FOCUS_STAKE`) → web sözleri
  · bildirim konusu (zil listesi · süzgeç · ayar sayfası · SK ayarları) → her yerde TEK ad, TR "sen" dili
  · oyun taşı (EN keycap) → TR **tuş**; kozmetik nesne → **tuş kapağı**; EN tape → TR **şerit**; "bant" yalnız EN band
EN ve anahtar/kod adı dokunulmaz (59 o · 77 d).

  Y1 — izlenen her TR değerinde "bankrol" 0, "sermaye" 0 (istisna adıyla: genel ders cümlesi, EN "capital");
       her EN değerinde "bankroll" 0; kaynak dizelerinde (src .ts/.tsx, testler hariç) ikisi de 0.
       Çapa: ⓘ'deki stake cümleleri TR "yatır" sözünü taşır (silerek yeşil olunmaz).
  Y2 — stake hareket satırları: kaynakta bir hareket kodu geçerse TR değerlerinde web'in sözü aynen bulunur.
       Ölçüm kilidi: bugün RN'de LSA · Arena · Royale · Events ekranı yok (dürüst boş kök) ve hareket kodu 0;
       ekran ya da kod gelirse 🔴 → sözler yeniden ölçülür (iOS tur 16: aynı rol, aynı söz).
  Y3 — beş bildirim konusu: TR adı dört yüzeyde bayt bayt aynı (iOS `settings.notif.topic.*`); EN adı
       büyük/küçük harf dışında aynı; bildirim metinlerinde TR "siz" eki/emri 0 (oyun "sen" der).
  Y4 — KARAR 77: TR "bant" yalnız EN band satırında; EN tape satırının TR'si "şerit" der (girdi kaydı istisnası
       adıyla); EN keycap satırının TR'si "tuş" der (ya da 77 b tür etiketi "Klavye görünümü"),
       çıplak "kapak" yalnız Dolap rolünde (adıyla).
  Y5 — vakum: en az EN_AZ_DEGER TR değeri + EN_AZ_LITERAL kaynak dosyası.
  Y6 — (RN Blok 99, iOS tur 17 f5f65797 · KARAR 57 e + 59 k) EN değeri stake diyen her satırın TR'si
       "yatır" sözünü taşır; "miktar" · "bahis" · "ayrılan" demez. Çapa: en az STAKE_CIFT_EN_AZ çift.
  Y7 — (KARAR 78) Pazar tek ad: TR değerlerinde "Marketplace / MarketPlace / pazar yeri" 0 (TR "Pazar/pazar");
       EN değerlerinde "MarketPlace" yazımı 0 (EN "Marketplace"). Android geçersiz kılması ve ⓘ dahil.
       (RN Blok 108: Server Blok 101 75524aee ⓘ'yi düzeltti → craft.fee · transparency.stock istisnası kapandı.)
       (RN Blok 489 · KARAR 78 c) TR "oyuncu pazarı" 0; EN "player marketplace" 0 (ad tek söz: Marketplace);
       kaynak dizelerinde (src .ts/.tsx) ikisi ve "pazar yeri" 0. Defter: `pazar489_onaysiz_tr.txt` (+ onaylı eşi)
       her satırının baytı canlı değere eşit, satır sayısı 1 (yazan çıkaramaz), iki defterde birden 🔴.
       (RN Blok 490 · onay 142 NOT a) EN değerlerinde cümle içi küçük "marketplace" 0 (özel ad Marketplace);
       API yolu "/marketplace" sayılmaz. (RN Blok 491) Server ⓘ EN de büyük yazınca (Server nöbeti
       `tr-info-tpsl-pazar` P4) ⓘ aynası (`/icerik/`) da taranır; dışlama kapandı.
  Y8 — (RN Blok 108, Server Blok 101 · KARAR 58 c) TR ⓘ (kabuk + terminal) emir adlarını Türkçe söyler:
       "take-profit / stop-loss / trailing" 0; çapa: terminal ⓘ TR "kâr al" · "zarar durdur" · "izleyen stop".

Dedektör her koşuda kendini sınar (Türkçe büyük/küçük harf). Değer basılmaz: yalnız dosya · anahtar · kural.
"""
import glob
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, KIRMIZI, OLCULEMEDI, YESIL, bitir, izlenen_dosyalar  # noqa: E402

EN_AZ_DEGER, EN_AZ_LITERAL = 4800, 1000  # 2026-10-08 ölçümü (tr_pano ile aynı taban)

LOCALES_TR = "src/localization/locales/tr.json"
LOCALES_EN = "src/localization/locales/en.json"
AYAR_TR = "src/sk/ekranlar/ayarlar/dil/tr.json"
AYAR_EN = "src/sk/ekranlar/ayarlar/dil/en.json"
SALON_TR = "src/sk/ekranlar/salon/dil/tr.json"
DEFTER_TR = "src/sk/ekranlar/defterler/dil/tr.json"
YOL = "src/sk/kabuk/yol.ts"
BILGI_EN = "src/sk/bilgi/icerik"
BILGI_TR = "src/sk/bilgi/icerik-tr"
# Terminalin kendi ⓘ aynası (A-9, `src/sk/terminal/araclar/ayna.mjs`; grupları terminal · perps · token).
TERMINAL_BILGI = {"en": "src/sk/terminal/bilgi/icerik", "tr": "src/sk/terminal/bilgi/icerik-tr"}

# ── Y1 ───────────────────────────────────────────────────────────────────────
SERMAYE_ISTISNA = {
    (LOCALES_TR, "walletScreen.barbell.whyBody"): "59 k dışı: EN 'capital' genel ders cümlesi, $1.000 stake değil",
    (LOCALES_TR, "walletScreen.barbell.learnBody"): "59 k dışı: EN 'limited capital' genel ders cümlesi, $1.000 stake değil",
}
# ⓘ stake cümleleri (Server aynası; sözü yatırılan) — dosya, sayfa, TR'de aranan kök
STAKE_CAPA = [
    ("lfa", "lfa.focus", "yatır"),
    ("arcade", "arcade.round", "yatırılan"),
    ("events", "events.page", "yatırılan"),
    # RN Blok 108 (Server Blok 101 df29de2b · KARAR 57 e): Arena + bakiye ⓘ'si $1.000'a yatırılan der.
    ("arena", "arena.page", "yatırılan"),
    ("arena", "arena.duel", "yatırılan"),
    ("bar", "bar.usd", "yatır"),
]
BANKROLL_EN = re.compile(r"bank\s*roll", re.I)
BANKROL_TR = re.compile(r"bankrol")
SERMAYE = re.compile(r"sermaye")

# ── Y2 ───────────────────────────────────────────────────────────────────────
HAREKET = {
    "SK_ARENA_STAKE": "PvP Arena'ya yatırılan",
    "SK_EVENT_BUY": "Olay piyasasına yatırılan",
    "SK_FOCUS_STAKE": "Odak seansına yatırılan",
}
STAKE_YOLLARI = ("lsa", "arenaDuel", "arenaRoyale", "events")

# ── Y3 ───────────────────────────────────────────────────────────────────────
KONULAR = ("SYSTEM", "MARKETPLACE", "TRADE", "MARKETING", "SOCIAL")


def konu_yuzeyleri(konu, dil):
    loc, ayar = (LOCALES_TR, AYAR_TR) if dil == "tr" else (LOCALES_EN, AYAR_EN)
    k = konu.lower()
    return [
        (loc, f"notificationsScreen.topics.{konu}"),       # zil listesi satırı
        (loc, f"notificationsScreen.filters.{k}"),         # liste süzgeci
        (loc, f"settingsScreen.notifications.topics.{konu}"),  # bildirim ayar sayfası (Profile)
        (ayar, f"settings.notif.topic.{k}"),               # SK ayarları (iOS aynası)
    ]


BILDIRIM_ONEK = ("notificationsScreen.", "settingsScreen.notifications.", "settings.notif.", "notifications.")
# "siz" dili: -iniz/-ınız/-unuz/-ünüz eki ya da -in/-ın emir kipi (seçin, edin, yapın, girin, kontrol edin)
SIZ = re.compile(r"(?:iniz|ınız|unuz|ünüz)\b|\b(?:seçin|edin|yapın|girin|açın|kapatın|dokunun|bakın)\b")
SEN_CAPA = {(LOCALES_TR, "settingsScreen.notifications.topicsDescription"): re.compile(r"istediğin\b")}

# ── Y4 ───────────────────────────────────────────────────────────────────────
TAPE = re.compile(r"\btape\b", re.I)
BAND = re.compile(r"\bband", re.I)
KEYCAP = re.compile(r"\bkeycaps?\b", re.I)
KEYCAP_OZEL = re.compile(r"keycap sigil", re.I)
BANT = re.compile(r"\bbant")
SERIT = re.compile(r"şerit")
TUS = re.compile(r"\btuş")
# 77 b: kozmetik TÜR etiketi "Klavye görünümü" kalır (Server info-tr; RN Blok 108 paket `blurb.cosmetic`
# "Keycaps, animations…" → "Klavye görünümleri, animasyonlar…") — EN keycap satırının TR'si bunu da diyebilir.
TUR_ETIKETI = re.compile(r"klavye görünüm")
KAPAK = re.compile(r"kapa[kğ]")
TUS_KAPAGI = re.compile(r"tuş kapa[kğ]")
TAPE_ISTISNA = {
    (SALON_TR, "fight.bout.resendTape"): "77 d: dövüş girdi kaydı (bantGonder rolü), emir akışı değil",
}
# ── Y6 · Y7 ─────────────────────────────────────────────────────────────────
STAKE_EN = re.compile(r"\bstak(?:e|es|ed)\b", re.I)
STAKE_YANLIS = re.compile(r"miktar|bahis|ayrılan")
# RN Blok 490: tavan bugünkü çifte çivili (ölçüm 2026-10-27: 10). 4 iken bir stake satırı «wager»a dönünce
# vakum yeşil kalıyordu (M23 kaçtı). Çift eklenirse sayı yükseltilir; düşerse 🔴 (silerek yeşil olunmaz).
STAKE_CIFT_EN_AZ = 10  # 2026-10-08: 4 (lonca clash.match.stake + uyanış arcade giriş/iade/void)
PAZAR_TR = re.compile(r"market\s*place|pazar\s*yer|oyuncu\s+pazar")
PAZAR_EN_YAZIM = re.compile(r"MarketPlace|[Pp]layer\s+[Mm]arketplace")
PAZAR_LITERAL = re.compile(r"oyuncu\s+pazar|pazar\s*yer|player\s+marketplace")
DEFTER_489 = ("tools/nobet/pazar489_onaysiz_tr.txt", "tools/nobet/pazar489_onayli.txt")
DEFTER_489_SATIR = 1
PAZAR_EN_KUCUK = re.compile(r"(?<![/\w.])marketplace\b")
# Tür betimi (rol adı değil), Server hukuk baytı: «an in-game marketplace» (KARAR 78 · onay 126/142). Bayatlarsa 🔴.
PAZAR_EN_KUCUK_ISTISNA = {
    ("src/localization/locales/en.json", "termsOfUse.sections[2].content"): "Server TERMS_EN §3 baytı, tür betimi",
}
ANDROID_AYAR = "src/sk/ekranlar/ayarlar/dil/android.json"
# RN Blok 108: Server Blok 101 (2eb98a99) ⓘ'yi düzeltti; craft.fee · transparency.stock istisnası kapandı.
# Tablo boş kalır — yeni istisna gerekçe ve kapanış koşuluyla eklenir.
PAZAR_ISTISNA = {}
# Blok 480: katalogda tek adlı istisna vardı — Kullanım Şartları §3 «Oyuncu pazar yeri» Server baytı.
# Blok 485: Server 482 §3 «Pazar» / «bir oyun-içi pazar» (KARAR 78, onay 126) → istisna kapandı; tablo boş kalır,
# Şartlar Y7'nin tam kapsamında. Yeni istisna gerekçe ve kapanış koşuluyla eklenir.
PAZAR_HUKUKI = {}
# ── Y8 ───────────────────────────────────────────────────────────────────────
EMIR_EN_ADI = re.compile(r"take[\s-]*profit|stop[\s-]*loss|trailing")
# Sözcük sınırlı: "kâr alır" / "zarar durdurur" çapayı tutmaz (RN Blok 108 mutasyonu M36 yaşadı).
EMIR_CAPA = {k: re.compile(rf"\b{k}\b") for k in ("kâr al", "zarar durdur", "izleyen stop")}
KAPAK_ISTISNA = {
    (DEFTER_TR, "locker.lore"): "Dolap kapağı (cam), tuş değil",
    (DEFTER_TR, "locker.subtitle"): "Dolap kapağı (cam), tuş değil",
}


def kucuk(s):
    """Türkçe küçük harf: I → ı, İ → i (Python lower() I'yı i yapar)."""
    return s.replace("I", "ı").replace("İ", "i").lower()


def yuru(o, yol, cikti):
    if isinstance(o, str):
        cikti.append((yol, o))
    elif isinstance(o, dict):
        for k, v in o.items():
            yuru(v, f"{yol}.{k}" if yol else k, cikti)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            yuru(v, f"{yol}[{i}]", cikti)


def oku(yol):
    with open(os.path.join(KOK, yol), encoding="utf-8") as f:
        return json.load(f)


def duz(yol):
    c = []
    yuru(oku(yol), "", c)
    return dict(c)


def degerler(*desen):
    sonuc = {}
    for d in sorted(set(izlenen_dosyalar(*desen))):
        for y, v in duz(d).items():
            sonuc[(d, y)] = v
    return sonuc


def tr_degerleri():
    return degerler("src/**/tr.json", "src/**/icerik-tr/*.json", "src/**/*.tr.json")


def en_degerleri():
    return degerler("src/**/en.json", "src/**/icerik/*.json", "src/**/*.en.json")


LITERAL = re.compile(r"""(['"`])((?:(?!\1)[^\\\n]|\\.)*)\1""")


def literal_isabetleri(dosyalar):
    isabet = []
    for d in dosyalar:
        with open(os.path.join(KOK, d), encoding="utf-8") as f:
            for no, satir in enumerate(f, 1):
                if satir.lstrip().startswith(("//", "*", "/*")):
                    continue
                for m in LITERAL.finditer(satir):
                    s = m.group(2)
                    if " " in s and (BANKROLL_EN.search(s) or BANKROL_TR.search(kucuk(s))):
                        isabet.append((d, f"satır {no}", "Y1 kaynak dizesinde bankroll/bankrol"))
                    if PAZAR_LITERAL.search(kucuk(s)):
                        isabet.append((d, f"satır {no}", "Y7 kaynak dizesinde oyuncu pazarı / pazar yeri / player marketplace (78)"))
    return isabet


def bilgi_sayfalari(dil):
    """ⓘ sayfa → birleşik metin (EN `icerik/X.icerik.json`, TR `icerik-tr/X.icerik.tr.json`)."""
    kok, ek = (BILGI_EN, ".icerik.json") if dil == "en" else (BILGI_TR, ".icerik.tr.json")
    sonuc = {}
    yollar = glob.glob(os.path.join(KOK, kok, f"*{ek}")) + glob.glob(os.path.join(KOK, TERMINAL_BILGI[dil], f"*{ek}"))
    for p in sorted(yollar):
        grup = os.path.basename(p)[: -len(ek)]
        with open(p, encoding="utf-8") as f:
            veri = json.load(f)
        for sid, sayfa in (veri.get("sayfalar") or {}).items():
            c = []
            yuru(sayfa, "", c)
            sonuc[(grup, sid)] = " ".join(v for _, v in c)
    return sonuc


def y1(tr, en):
    isabet = []
    for (d, y), v in tr.items():
        k = kucuk(v)
        if BANKROL_TR.search(k):
            isabet.append((d, y, "Y1 TR bankrol → yatırılan (59 k)"))
        if SERMAYE.search(k) and (d, y) not in SERMAYE_ISTISNA:
            isabet.append((d, y, "Y1 TR sermaye → yatırılan (59 k)"))
    for (d, y), v in en.items():
        if BANKROLL_EN.search(v):
            isabet.append((d, y, "Y1 EN bankroll → stake (59 k)"))
    for anahtar, karar in SERMAYE_ISTISNA.items():
        if anahtar not in tr or not SERMAYE.search(kucuk(tr[anahtar])):
            isabet.append((*anahtar, f"Y1 ölü istisna ({karar})"))
    return isabet


def stake_cumleleri(grup, sid):
    """ⓘ sayfasında $1.000'ın ortak bakiyeden çıktığını söyleyen cümleler (RN Blok 108: sayfanın başka bir
    cümlesi 'yatırılan' dediğinde stake cümlesi geri dönse de çapa tutuyordu — mutasyon M31 yaşadı)."""
    p = os.path.join(KOK, BILGI_TR, f"{grup}.icerik.tr.json")
    if not os.path.exists(p):
        return []
    with open(p, encoding="utf-8") as f:
        sayfa = (json.load(f).get("sayfalar") or {}).get(sid) or {}
    c = []
    yuru(sayfa, "", c)
    return [v for _, v in c if "$1.000" in v and "bakiye" in kucuk(v)]


def y1_capa():
    """ⓘ stake cümleleri yatırılan sözünü taşır (silerek yeşil olunmaz); öz sınavdan ayrı, gerçek dosyayı okur.
    Sayfada "$1.000 … bakiye" cümlesi varsa HER biri kökü taşır; yoksa sayfanın tamamı."""
    isabet = []
    trb = bilgi_sayfalari("tr")
    for grup, sid, kok in STAKE_CAPA:
        metin = trb.get((grup, sid))
        cumleler = stake_cumleleri(grup, sid)
        if metin is None:
            isabet.append((f"{BILGI_TR}/{grup}", sid, "Y1 stake çapası yok (ⓘ sayfası)"))
        elif cumleler:
            if any(kok not in kucuk(c) for c in cumleler):
                isabet.append((f"{BILGI_TR}/{grup}", sid, f"Y1 $1.000 bakiye cümlesi '{kok}' demiyor"))
        elif kok not in kucuk(metin):
            isabet.append((f"{BILGI_TR}/{grup}", sid, f"Y1 stake cümlesi '{kok}' demiyor"))
    return isabet


def y2(tr, kaynak):
    isabet = []
    kod_gecen = set()
    for d in kaynak:
        with open(os.path.join(KOK, d), encoding="utf-8") as f:
            metin = f.read()
        kod_gecen |= {k for k in HAREKET if k in metin}
    trdeg = set(tr.values())
    for kod in sorted(kod_gecen):
        if HAREKET[kod] not in trdeg:
            isabet.append(("src", kod, "Y2 stake hareket satırı TR'de web sözünü taşımıyor"))
    # Ölçüm kilidi: stake ekranları dürüst boş kök.
    with open(os.path.join(KOK, YOL), encoding="utf-8") as f:
        yol = f.read()
    for ad in STAKE_YOLLARI:
        if not re.search(rf"^\s*{ad}:\s*\{{\s*bos:", yol, re.M):
            isabet.append((YOL, ad, "Y2 ölçüm değişti: stake ekranı geldi → stake/iade satırlarını ölç, nöbeti genişlet"))
    if kod_gecen:
        isabet.append(("src", ",".join(sorted(kod_gecen)), "Y2 ölçüm değişti: hareket listesi geldi → satırları nöbete bağla"))
    return isabet


def y3(tr, en):
    isabet = []
    for konu in KONULAR:
        for dil, deg, esit in (("tr", tr, lambda a, b: a == b), ("en", en, lambda a, b: a.lower() == b.lower())):
            yuzey = konu_yuzeyleri(konu, dil)
            eksik = [a for a in yuzey if a not in deg]
            for a in eksik:
                isabet.append((*a, f"Y3 bildirim konusu yüzeyi yok ({dil})"))
            adlar = [deg[a] for a in yuzey if a in deg]
            if adlar and not all(esit(adlar[0], x) for x in adlar):
                isabet.append((yuzey[0][0], f"{konu}", f"Y3 bildirim konusu {len(set(adlar))} farklı adla yazılıyor ({dil})"))
    for (d, y), v in tr.items():
        if d in (LOCALES_TR, AYAR_TR) and y.startswith(BILDIRIM_ONEK) and SIZ.search(kucuk(v)):
            isabet.append((d, y, "Y3 bildirim metni 'siz' diyor → sen dili"))
    for anahtar, desen in SEN_CAPA.items():
        if anahtar not in tr or not desen.search(kucuk(tr[anahtar])):
            isabet.append((*anahtar, "Y3 sen dili çapası yok"))
    return isabet


def kardes_en(d):
    """`…/tr.json` → `…/en.json`; `*.tr.json` → `*.en.json`."""
    if d.endswith("/tr.json"):
        return d[: -len("tr.json")] + "en.json"
    if d.endswith(".tr.json"):
        return d[: -len(".tr.json")] + ".en.json"
    return None


def y4(tr, en):
    isabet = []
    # (a) dil dosyaları: anahtar eşlemesi
    for (d, y), v in tr.items():
        if "/icerik-tr/" in d:
            continue
        k = kucuk(v)
        e = en.get((kardes_en(d), y), "")
        if BANT.search(k) and not BAND.search(e):
            isabet.append((d, y, "Y4 bant yalnız EN band rolünde (77 c)"))
        if TAPE.search(e) and (d, y) not in TAPE_ISTISNA and not SERIT.search(k):
            isabet.append((d, y, "Y4 EN tape → TR şerit (77 c)"))
        if KEYCAP.search(KEYCAP_OZEL.sub("", e)) and not TUS.search(k) and not TUR_ETIKETI.search(k):
            isabet.append((d, y, "Y4 EN keycap → TR tuş (77 a)"))
        if KAPAK.search(k) and not TUS_KAPAGI.search(k) and (d, y) not in KAPAK_ISTISNA:
            isabet.append((d, y, "Y4 çıplak kapak → tuş / tuş kapağı (77 a/b)"))
    # (b) ⓘ: sayfa eşlemesi (dizi boyları dile göre değişir)
    enb, trb = bilgi_sayfalari("en"), bilgi_sayfalari("tr")
    for anahtar, e in enb.items():
        t = trb.get(anahtar)
        if t is None:
            continue
        k = kucuk(t)
        yer = (f"{BILGI_TR}/{anahtar[0]}", anahtar[1])
        if BANT.search(k) and not BAND.search(e):
            isabet.append((*yer, "Y4 ⓘ bant yalnız EN band rolünde (77 c)"))
        if TAPE.search(e) and not SERIT.search(k):
            isabet.append((*yer, "Y4 ⓘ EN tape → TR şerit (77 c)"))
        if KEYCAP.search(KEYCAP_OZEL.sub("", e)) and not TUS.search(k) and not TUR_ETIKETI.search(k):
            isabet.append((*yer, "Y4 ⓘ EN keycap → TR tuş (77 a)"))
        if KAPAK.search(k) and not TUS_KAPAGI.search(k):
            isabet.append((*yer, "Y4 ⓘ çıplak kapak → tuş / tuş kapağı (77 a/b)"))
    for tablo, ad in ((TAPE_ISTISNA, "tape"), (KAPAK_ISTISNA, "kapak")):
        for anahtar, karar in tablo.items():
            if anahtar not in tr:
                isabet.append((*anahtar, f"Y4 ölü {ad} istisnası — anahtar yok ({karar})"))
    for anahtar in KAPAK_ISTISNA:
        if anahtar in tr and not KAPAK.search(kucuk(tr[anahtar])):
            isabet.append((*anahtar, "Y4 ölü kapak istisnası — kapak yok, satırı sil"))
    for anahtar in TAPE_ISTISNA:
        e = en.get((kardes_en(anahtar[0]), anahtar[1]), "")
        if not TAPE.search(e):
            isabet.append((*anahtar, "Y4 ölü tape istisnası — EN tape demiyor"))
    return isabet


def android_degerleri():
    veri = oku(ANDROID_AYAR)
    return ({(ANDROID_AYAR, f"tr.{k}"): v for k, v in veri["tr"].items()},
            {(ANDROID_AYAR, f"en.{k}"): v for k, v in veri["en"].items()})


def y6(tr, en):
    isabet, cift = [], 0
    for (d, y), e in en.items():
        if "/icerik/" in d or not STAKE_EN.search(e):
            continue
        t = tr.get((d.replace("en.json", "tr.json") if d.endswith("/en.json") else d, y))
        if t is None:
            continue
        cift += 1
        k = kucuk(t)
        if "yatır" not in k:
            isabet.append((d, y, "Y6 EN stake → TR yatırılan (57 e · 59 k)"))
        if STAKE_YANLIS.search(k):
            isabet.append((d, y, "Y6 stake satırı miktar/bahis/ayrılan diyor → yatırılan"))
    if cift < STAKE_CIFT_EN_AZ:
        isabet.append(("src", "stake", f"Y6 vakum: {cift} EN stake ↔ TR çifti (en az {STAKE_CIFT_EN_AZ})"))
    return isabet


def y7(tr, en, trb=None):
    """`trb` = ⓘ TR sayfaları (main gerçek dosyayı verir; öz sınav vermez)."""
    isabet = []
    for (d, y), v in tr.items():
        if "/icerik-tr/" not in d and PAZAR_TR.search(kucuk(v)) and (d, y) not in PAZAR_HUKUKI:  # ⓘ aşağıda sayfa olarak (istisna sayfa adıyla)
            isabet.append((d, y, "Y7 TR Marketplace / pazar yeri → Pazar (78)"))
    dosyalar = {d for d, _ in tr}
    for yer, karar in PAZAR_HUKUKI.items():  # öz sınav başka tablo verir; ölçü yalnız gerçek katalogda
        if yer[0] in dosyalar and not PAZAR_TR.search(kucuk(tr.get(yer, ""))):
            isabet.append((*yer, f"Y7 ölü hukuki pazar istisnası — «pazar yeri» yok, satırı sil ({karar})"))
    for (d, y), v in en.items():
        if PAZAR_EN_YAZIM.search(v):
            isabet.append((d, y, "Y7 EN MarketPlace → Marketplace (78)"))
        elif PAZAR_EN_KUCUK.search(v) and (d, y) not in PAZAR_EN_KUCUK_ISTISNA:
            isabet.append((d, y, "Y7 EN cümle içi küçük marketplace → Marketplace (onay 142 a)"))
    for yer, gerekce in PAZAR_EN_KUCUK_ISTISNA.items():  # öz sınav başka tablo verir; ölçü yalnız gerçek katalogda
        if yer[0] in {d for d, _ in en} and not PAZAR_EN_KUCUK.search(en.get(yer, "")):
            isabet.append((*yer, f"Y7 bayat EN küçük marketplace istisnası — satırı sil ({gerekce})"))
    trb = trb or {}
    for (grup, sid), v in trb.items():
        yer = (f"{BILGI_TR}/{grup}", sid)
        if PAZAR_TR.search(kucuk(v)) and yer not in PAZAR_ISTISNA:
            isabet.append((*yer, "Y7 ⓘ TR pazar yeri → pazar (78)"))
    for yer, karar in PAZAR_ISTISNA.items():
        if not PAZAR_TR.search(kucuk(trb.get((yer[0].split("/")[-1], yer[1]), ""))):
            isabet.append((*yer, f"Y7 ölü istisna — Server düzeltti, satırı sil ({karar})"))
    return isabet


def y7_defter(tr):
    """Blok 489 defteri (onay 142): her satırın baytı canlı TR değerine eşit; yazan çıkaramaz."""
    isabet, gorulen = [], {}
    for ad in DEFTER_489:
        yol = os.path.join(KOK, ad)
        if not os.path.isfile(yol):
            continue
        with open(yol, encoding="utf-8") as f:
            for s in f.read().splitlines():
                if not s.strip() or s.startswith("#"):
                    continue
                p = s.split("\t")
                if len(p) != 3:
                    isabet.append((ad, s[:40], "Y7 defter 489 bozuk satır"))
                    continue
                gorulen[(p[0], p[1])] = gorulen.get((p[0], p[1]), 0) + 1
                if tr.get((p[0], p[1])) != p[2]:
                    isabet.append((p[0], p[1], "Y7 defter 489 baytı canlı değerden sapıyor"))
    for (d, y), adet in gorulen.items():
        if adet > 1:
            isabet.append((d, y, "Y7 defter 489: satır iki defterde birden"))
    if len(gorulen) != DEFTER_489_SATIR:
        isabet.append(("tools/nobet", "pazar489", f"Y7 defter 489 {len(gorulen)} satır ≠ {DEFTER_489_SATIR} (KARAR 81 c)"))
    return isabet


def y8(trb):
    """TR ⓘ'de emir adları Türkçe (58 c); çapa terminal ⓘ'sinde (silerek yeşil olunmaz)."""
    isabet = []
    for (grup, sid), v in trb.items():
        if EMIR_EN_ADI.search(v.lower()):  # İngilizce ad: Python lower (Türkçe I → ı "TRAILING"i kaçırır)
            isabet.append((f"ⓘ/{grup}", sid, "Y8 TR ⓘ take-profit/stop-loss/trailing → kâr al/zarar durdur/izleyen stop (58 c)"))
    terminal = kucuk(" ".join(v for (g, _), v in trb.items() if g == "terminal"))
    for kok, desen in EMIR_CAPA.items():
        if not desen.search(terminal):
            isabet.append((TERMINAL_BILGI["tr"], "terminal", f"Y8 çapa: terminal ⓘ TR '{kok}' demiyor"))
    return isabet


def oz_sinama():
    tr0 = {(LOCALES_TR, "walletScreen.barbell.whyBody"): "tüm sermayelerini",
           (LOCALES_TR, "walletScreen.barbell.learnBody"): "Sınırlı sermaye ile"}
    beklenen = [
        (y1({("x", "a"): "Seans BANKROLÜ geri döndü", **tr0}, {}), 1),
        (y1({("x", "a"): "SERMAYE iadesi", **tr0}, {}), 1),
        (y1(tr0, {("x", "a"): "the Bankroll went back"}), 1),
        (y1({("x", "a"): "YATIRILAN TUTAR", **tr0}, {}), 0),
        (SIZ.search(kucuk("Almak istediğiniz türleri seçin")) is not None, True),
        (SIZ.search(kucuk("Almak istediğin türleri seç")) is not None, False),
        (SIZ.search(kucuk("KAYDINIZ")) is not None, True),
        (bool(KAPAK.search(kucuk("TUŞ KAPAĞI"))) and bool(TUS_KAPAGI.search(kucuk("TUŞ KAPAĞI"))), True),
        (bool(BANT.search(kucuk("BANT OKUNUYOR"))), True),
        (bool(SERIT.search(kucuk("ŞERİT"))), True),
        (bool(KEYCAP.search(KEYCAP_OZEL.sub("", "Keycap Sigil"))), False),
        (len(literal_satir("t('a', 'the bankroll went back')")), 1),
        (len(literal_satir("// yorum 'bankrol geri'")), 0),
        (len(y7({("x", "a"): "PAZAR YERİ GEÇMİŞİ"}, {})), 1),
        (len(y7({("x", "a"): "Marketplace Geçmişi"}, {})), 1),
        (len(y7({("x", "a"): "Pazarı Aç"}, {("x", "a"): "Open Marketplace"})), 0),
        (len(y7({}, {("x", "a"): "System, MarketPlace, Trade"})), 1),
        (len(y7({("x", "a"): "Reforge bedeli + OYUNCU PAZARININ para birimi"}, {})), 1),
        (len(y7({}, {("x", "a"): "Used for reforge cost + player marketplace currency"})), 1),
        (len(y7({}, {("x", "a"): "Used for Reforge and marketplace."})), 1),
        (len(y7({}, {("x", "a"): "GET /marketplace/pairs"})), 0),
        (len(y7({}, {("src/sk/bilgi/icerik/craft.icerik.json", "a"): "plus marketplace commissions"})), 1),
        (len(y7({("x", "a"): "Reforge bedeli + pazarın para birimi"}, {("x", "a"): "Used for reforge cost + Marketplace currency"})), 0),
        (bool(STAKE_YANLIS.search(kucuk("MİKTAR GERİ DÖNDÜ"))), True),
        (len(y8({("terminal", "a"): "Stop-Loss ve TRAILING stop", ("terminal", "b"): "kâr al zarar durdur izleyen stop"})), 1),
        (len(y8({("terminal", "a"): "Take profit", ("terminal", "b"): "kâr al zarar durdur izleyen stop"})), 1),
        (len(y8({("terminal", "a"): "TRAILING stop", ("terminal", "b"): "kâr al zarar durdur izleyen stop"})), 1),
        (len(y8({("terminal", "a"): "Kâr al, ZARAR DURDUR, İzleyen stop"})), 0),
        (len(y8({("terminal", "a"): "kâr al ve zarar durdur"})), 1),
        (len(y8({("terminal", "a"): "kâr alır, zarar durdurur, izleyen stop"})), 2),
        (len(y7({}, {}, {("craft", "a"): "pazar YERİ"})), 1),
        (len(y7({}, {}, {("craft", "a"): "Pazar komisyonu"})), 0),
        (bool(TUR_ETIKETI.search(kucuk("KLAVYE GÖRÜNÜMLERİ"))), True),
        (bool(TUR_ETIKETI.search(kucuk("Klavye görevleri"))), False),
    ]
    return [i for i, (r, n) in enumerate(beklenen) if (len(r) if isinstance(r, list) else r) != n]


def literal_satir(satir):
    if satir.lstrip().startswith(("//", "*", "/*")):
        return []
    return [m for m in LITERAL.finditer(satir)
            if " " in m.group(2) and (BANKROLL_EN.search(m.group(2)) or BANKROL_TR.search(kucuk(m.group(2))))]


def main():
    bozuk = oz_sinama()
    if bozuk:
        bitir(KIRMIZI, f"tr_yatirilan: dedektör kendi sınavından kaldı (vaka {bozuk})")
    tr, en = tr_degerleri(), en_degerleri()
    kaynak = [d for d in izlenen_dosyalar("src/**/*.ts", "src/**/*.tsx") if "/__tests__/" not in d]
    if len(tr) < EN_AZ_DEGER or len(kaynak) < EN_AZ_LITERAL:
        bitir(OLCULEMEDI, f"tr_yatirilan: vakum — {len(tr)} TR değeri (en az {EN_AZ_DEGER}) · "
                          f"{len(kaynak)} kaynak dosyası (en az {EN_AZ_LITERAL})")
    atr, aen = android_degerleri()
    trb = bilgi_sayfalari("tr")
    isabet = (y1(tr, en) + y1_capa() + literal_isabetleri(kaynak) + y2(tr, kaynak) + y3(tr, en) + y4(tr, en)
              + y6(tr, en) + y7({**tr, **atr}, {**en, **aen}, trb) + y7_defter(tr) + y8(trb))
    for d, y, k in isabet:
        print(f"  {d} · {y} · {k}")
    ozet = (f"{len(tr)} TR · {len(en)} EN değeri · {len(kaynak)} kaynak · {len(KONULAR)} bildirim konusu × 4 yüzey · "
            f"istisna {len(SERMAYE_ISTISNA) + len(TAPE_ISTISNA) + len(KAPAK_ISTISNA) + len(PAZAR_ISTISNA) + len(PAZAR_HUKUKI)}")
    if isabet:
        bitir(KIRMIZI, f"tr_yatirilan: {len(isabet)} ihlal (KARAR 59 k · 77 · 78 · 58 c) · {ozet}")
    bitir(YESIL, f"tr_yatirilan: stake = yatırılan · Pazar tek ad · ⓘ emir adları TR · bildirim konusu tek ad, sen dili · tuş/şerit sözlüğü · {ozet}")


if __name__ == "__main__":
    main()
