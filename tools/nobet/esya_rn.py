#!/usr/bin/env python3
"""KARAR 94 (eşya) · 95 (trade = işlem / al ve sat · barter = takas) · 96 (sacrifice = feda) — RN TR metni (Blok 255;
denetim DENETIM-ESYA-ISLEM-YUZEY-2026-10-15 §A · §B · §C · §L).

  E1 Bütün RN TR katalogları (`src/localization/locales/tr.json` · `src/sk/**/dil/tr.json` · `src/sk/**/icerik-tr/*.tr.json`),
     her yaprak (dizi dahil): oyun eşyası rolünde "item" 0 · "nesne" 0 · "ürün" yalnız `iap.*` (mağaza/IAP malı).
     Kalanlar (KARAR 94): Item Terminal modül adı (`Item Terminal` · `ITEM TERMINAL` · `item.title` · `terminal.modules.item`)
     ve `{{item}}` yer tutucu (eşya adı sunucudan).
  E2 "takas" yalnız barter rolünde ve "hediye · takas · satış" üçlüsünde (adıyla izin listesi `TAKAS_IZIN`); trade/exchange
     rolünde "takas" → "al ve sat" (KARAR 95 ek).
  E3 "kurban" 0 (KARAR 96: feda · feda eşyası · feda et).
  E5 (onay 11 §L, Blok 255 eki) "öge" 0 (KARAR 94) · "trade yap…" / "trade işlem…" 0 (KARAR 95: işlem; nesneli fiil "al ve sat")
     · "Teklif işlem…" 0 (rol adı cümlede küçük, "işlem" trade rolünde değil).
     Onay 12 §L (Blok 255 eki 3): "BID" 0 (bid rolü = teklif) · üç ayrı nokta "..." 0 (tek karakter "…").
     (Onay 15 §B: emir defteri Bid/Ask etiketi istisnası reddedildi → «Alış/Satış»; BID istisnasız.)
  Dar istisna (adıyla; kendiliğinden kapanır — yaprak artık sözü taşımıyorsa ya da yoksa BAYAT/VAKUM = kırmızı):
     · AYNA: iOS'tan bayt bayt aynalanan magaza 23 · lonca 3 · rehber 7 "item" satırı + magaza `subs.p1xRule` "takas" —
       iOS 244/248 `sk`ye inince ayrı ayna dilimi; iOS metni gelince satır sözü bırakır → kırmızı → listeden sil.
     · HUKUKİ: `termsOfUse.sections[1].content` (karar Reader).
     · KÖKEN NOTU: `ch.icerik.tr.json › kaynak` (editör sözü, çizilmez).
  E6 (Blok 272; Denetim 270 DENETIM-ROL-SOZU-2026-10-15 · KARAR 98–102) TR: "tıkla…" 0 · "tık" 0 (tap birimi = vuruş) ·
     "buton" 0 (button = düğme) · "slot" 0 (yuva) · EN "button" taşıyan yaprağın TR'sinde "tuş" 0 (tuş yalnız klavye/aksiyon
     tuşu) · EN "click" 0 (tap) · iç ad (LFAStore · LFA3Store · LFAGameStore · Zustand · AsyncStorage) EN + TR 0.
     Ek (onay 15 §L D-3 · D-4): TR "Pair" 0 (çift) · "Al-Sat" 0 (işlem). Blok 272 satırları onaysız defterde bayt bayt (`onaysiz_272.py`).
     Ek 2 (KARAR 103 · Denetim 274 DENETIM-KARAR95-SAYIM-2026-10-15 §A R1–R9 · §L L2): TR değerde İngilizce
     `trade/trading/trader` 0 (ek takılı biçimler dahil) · "alım-satım / alım satım / al-sat" 0 (fiil tek aile: işlem yap ·
     al ve sat) · barter dışı "takas" 0 (mecaz ve yuva değişimi dahil; E2 izin listesi daraldı) · `trades.filter.trades`
     = «İşlemler» ("Geçmiş" değil; KARAR 103 b). Katalog kümesine Android dar geçersiz kılması (`ayarlar/dil/android.json`
     › tr) eklendi. Marka adı "TradingView" (`SIL`) söz değildir.
     Dar istisna (adıyla, kendiliğinden kapanır): AYNA_TRADE — Server ⓘ / çekmece aynası (S1–S6; Server L3 inince
     `bilgi-ayna.mjs` / iOS `dil-cikar` ile iner, söz kalkınca BAYAT) · HUKUKİ `termsOfUse.sections[4].content`.
     Ek 3 (onay 16 §D-1 · §D-2, orkestra KARARI; KARAR 98 c + 102 emsali): oyuncu metninde "CPC" 0 (EN + TR katalog ve
     `.tsx` dize/JSX metni; tap rolünün kısaltması CPT — kod adı `cpc` kalır) · EN "backend" 0 (server).
     Ek 4 (onay 17 §L RN · KARAR 101 · 104; DENETIM-TR-ONAY-17-IOS-2026-10-15 §A #18 · §D-2/3/5) TR: "tamamlanamadı / yerleşmedi" 0
     (101: tamamlanmadı) · "eşit seviye / eş seviye / eşit seviyeli" + İngilizce "Sacrifice" 0 (104 a: aynı seviye feda) ·
     eşyaya teklif CTA'sı `terminal.sheet.bid` = «Teklif Ver» ve "Teklif/Satış" 0 (104 b; emir defteri Alış/Satış ayrı rol) ·
     realize düğmesi "Realize Et / Realize ediliyor / Gerçekleştir" 0 (104 c: kapat).
     Ek 6 (orkestra KARARI, KARAR 57 f; iOS `page.quantumForge` «Quantum Reforge» onaylı ad): oyuncu metninde "Refinement" 0 —
     EN+TR katalog değeri ve `.tsx` `t('anahtar', 'yedek')` yedek metni; Classic çekmece satırı + Refinement ekran başlığı
     katalogdan EN = TR = «Quantum Reforge». Dar istisna adıyla (yedek söz kalkınca BAYAT): `refinement.failed` ·
     `refinement.errorDesc` (ekranın 12 anahtarı katalogda yok — ayrı dilim).
     Ek 8 (Blok 283, orkestra 571a6c0f; KARAR 57 · 94–104): `src/screens/RefinementScreen/**.tsx` içindeki her `t('anahtar')`
     EN + TR katalogda (`locales/{en,tr}.json`) dize yaprağı olarak var (eksik 0) · `t()` yedeği katalog EN'iyle bayt bayt ·
     TR değeri EN'den farklı (yalnız onaylı ad EN = TR: `refinement.title` · `refinement.refineBtn` «Quantum Reforge») ·
     ekran anahtarı ≥ 15 (yoksa ÖLÇÜLEMEDİ) · `item_stats` EN ↔ TR aynı anahtar kümesi · Refinement yedek istisnası kapandı
     (küme boş) · KARAR 102 (iç ad 0): API alan/yol adı (`itemCode` · `/users` yolu) EN + TR katalogda ve `t()` yedeğinde 0.
     Ek 9 (Blok 283 D-1, onay 23 §D-1 · orkestra KARARI, KARAR 102): Reforge stat satırı `t(blueprint.translationKey)`
     okur → RN `item_stats` (EN + TR) ⊇ Server `item.blueprint.ts` `translationKey` kümesi (Server kökü/ref filo env'inden,
     `ortak.kardes_kaynak('Server')`; okunamaz ya da küme < 8 ise ÖLÇÜLEMEDİ = kırmızı) · TR ≠ EN. Server'da olmayan
     RN anahtarları (`mugetsu_multiplier` · `cps_limit`) kalır (eksiltme yok; silme Reader).
     Ek 11 (onay 24 §D-2 · orkestra KARARI, KARAR 57; iOS onaylı `stat.*` 2/2 + Reforge ekranı 3/3 «… Tavanı»): stat "Limit"
     rolü tek TR söz **Tavanı** — TR stat etiketlerinde (`item_stats.*` · `lfa.items.*.statLabel`) "Limit/Limiti" 0. Dar
     istisna adıyla: ölü `item_stats.cps_limit` (Server'da 0, çizim 0; silme Reader) — söz kalkınca BAYAT, anahtar gidince VAKUM.
     Ek 13 (Blok 297 · KARAR 105 L2; Denetim 287 DENETIM-ESYA-AD-2026-10-15 §A · §B · §D · §L): eşya adının tek kaynağı
     Server kataloğu (`Item.name`); istemci ad ÜRETMEZ, `name ?? itemCode`.
       (a) EN + TR katalog değerlerinde "Mugetsu Master" / "Karanlık Usta" 0; `lfa.items.MUGETSU_MASTER.name` EN = TR =
           «Omegatsu Master» (anahtar/kod adı KALIR). (b) EN + TR değerde eşya kodu `ITM_\\d+` 0; LFA Classic bilgi kartının
           dört başlığı kod parantezsiz, EN = TR (`BILGI_BASLIK`). (e) EN + TR değerde "Atack" 0.
       (c) koddan ad üretimi 0: `src/**/*.{ts,tsx}` (test dışı) `split('_')` 0 · istemci ad tablosu (`'OmegatsuMaster'` …
           dize sabiti) 0 · üç ad işlevinin gövdesinde (`kurallar.esyaAdi` · `rozetPasif.esyaAdi` · `ekipman.setEsyaAdi`)
           harf oyunu (`toUpperCase/toLowerCase/charAt/split/replace`) 0; işlev yoksa VAKUM.
       (f) yetim liste: RN `item_stats` − Server `translationKey` kümesi = `YETIM_STAT` (adıyla; silme Reader). Yeni yetim
           kırmızı; listedeki anahtar gider ya da Server'a girerse VAKUM/BAYAT kırmızı.
       (a′ · e, orkestra ek; Mimari 298 §3) RN Classic `CPS_MASTER` = Server `APS_MASTER`: bilgi başlığı «⚡ APS Master»,
           eşya adı anahtarı `lfa.items.APS_MASTER.name` «APS Master» (EN = TR); EN + TR değerde "CPS Master" 0 — yalnız yetim
           `lfa.items.CPS_MASTER.name` (`YETIM_AD`; silme Reader) katalogda durur ve hiçbir `src` dosyası onu okumaz.
       Mağaza aynası: `sunucu-aynasi/sunucu.json` `paketSatiri` + `kurucuPaketSatiri` ∋ `name` (Server 290 add-only) ve
       `sozlesme.ts` `OKUNAN_ALANLAR.paketSatiri` ∋ `name` (istemci okuduğunu sözleşmeye yazar).
  E7 (Blok 320 · KARAR 110 L2; Denetim 316 DENETIM-ROL-SOZU-2-2026-10-16 §B · §C · §F) TR: loot "drop" + ek 0 (drop · Drop ·
     drop'lar · droplar · DROP …; KARAR 110 b → «düşüş / düşer», kod/anahtar adı kalır) · "Unrealized/Realized" 0 ve
     "Gerçekleşmemiş/Gerçekleşmiş PnL" 0 (110 c → «Açık PnL» · «Sonuçlanmış PnL»; üç RN satırı bayt bayt) · TR kesmesiz
     "Dōjōda" 0 (110 f + KARAR 60 b). EN: makronsuz "dojo/DOJO" 0 (110 f: dōjō tek yazım). Blok 320 satırları onaysız
     defterde bayt bayt (`onaysiz_320.py`). Taban ölçüsü: TR "düşüş" ailesi ≥ 29 yaprak (yoksa ÖLÇÜLEMEDİ).
  E4 KARAR 81 (c): Blok 255 satırları RN onaysız defterinde (`tools/i18n/onaysiz_tr.txt`), tabloda bayt bayt;
     beklenen küme `onaysiz_255.py`.
  Sayım 0 ise ÖLÇÜLEMEDİ = kırmızı.
"""
import glob
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, YESIL, KIRMIZI, bitir, kardes_kaynak  # noqa: E402
from onaysiz_255 import BEKLENEN_255  # noqa: E402
from onaysiz_259 import BEKLENEN_259, ONAY_259, tr_tablosu as tr_tablosu_259  # noqa: E402 — Blok 259 grafik OFFLINE katmanı (onay 80: ters kural)
from onaysiz_272 import BEKLENEN_272  # noqa: E402
from onaysiz_299 import BEKLENEN_299  # noqa: E402 — Blok 299 eki: rehber «Refine Master» (onay başka göz)
from onaysiz_309 import BEKLENEN_309  # noqa: E402 — Blok 309: bilgi kartı gövdeleri ↔ Server künye (onay başka göz)
from onaysiz_320 import BEKLENEN_320  # noqa: E402 — Blok 320 (KARAR 110 L2): düşüş + Açık/Sonuçlanmış PNL (onay başka göz)
from onaysiz_334 import BEKLENEN_334  # noqa: E402 — Blok 334 (KARAR 110 c): sonuçlanmış kâr + sefer düz kesme (onay başka göz)
from onaysiz_338 import BEKLENEN_338  # noqa: E402 — Blok 338 (KARAR 111): LFA Laser bilgi kartı; bayt bayt laser_etki N5 (onay başka göz)
from onaysiz_340 import BEKLENEN_340  # noqa: E402 — Blok 340 (KARAR 112): Laser Verimi kartı; bayt bayt laser_hasat N5 (onay başka göz)
from onaysiz_341 import BEKLENEN_341  # noqa: E402 — Blok 341 (KARAR 113): ilan + harvest rolü (onay başka göz)
from onaysiz_343 import BEKLENEN_343  # noqa: E402 — Blok 343 (KARAR 94): mağaza rehberi item → eşya (onay başka göz)
from onaysiz_354 import BEKLENEN_354  # noqa: E402 — Blok 354 (KARAR 114 b): Realize All count = 1 (onay başka göz)
from onaysiz_364 import BEKLENEN_364, BEKLENEN_364_L2  # noqa: E402 — Blok 364 (KARAR 115 S4): cüzdan geçmişi etiketleri (cuzdan_gecmisi H6 bayt bayt bakar)
from onaysiz_369 import BEKLENEN_369, BEKLENEN_369_L3, BEKLENEN_369_L4  # noqa: E402 — Blok 369 (KARAR 116 taslağı): kahraman unvanı (unvan_369 U4/U6 bayt bayt bakar)
from onaysiz_233 import BEKLENEN_233  # noqa: E402 — boş-defter kuralı (onay 22)
from onaysiz_x151 import BEKLENEN_X151  # noqa: E402 — X151 açık kaynak lisansları başlık + giriş (Onay 278)

AD = "esya_rn"
DEFTER = "tools/i18n/onaysiz_tr.txt"
_TR = "src/localization/locales/tr.json"
_MAG = "src/sk/ekranlar/magaza/dil/tr.json"
_LON = "src/sk/ekranlar/lonca/dil/tr.json"
_REH = "src/sk/ekranlar/rehber/dil/tr.json"
_CH = "src/sk/bilgi/icerik-tr/ch.icerik.tr.json"

ITEM = re.compile(r"\bitem\w*(?:'\w+)?", re.I)
NESNE = re.compile(r"\bnesne\w*", re.I)
URUN = re.compile(r"\bürün\w*", re.I)
TAKAS = re.compile(r"\btakas\w*", re.I)
KURBAN = re.compile(r"\bkurban\w*", re.I)
OGE = re.compile(r"\bö[gğ]e\w*", re.I)  # onay 19 D-1: "öğe" (ğ'li yazım) da KARAR 94 → eşya
TRADE_YAP = re.compile(r"\btrade\w* (?:yap|işlem)\w*", re.I)
TEKLIF_ISLEM = re.compile(r"\bteklif işlem\w*", re.I)
BID = re.compile(r"\bbids?\b", re.I)
UC_NOKTA = re.compile(r"\.\.\.")
TIKLA = re.compile(r"\btıkla\w*|\bTIKLA\w*", re.I)
TIK = re.compile(r"\btık\b|\bTIK\b")
BUTON = re.compile(r"\bbuton\w*", re.I)
SLOT = re.compile(r"\bslot\w*", re.I)
TUS = re.compile(r"\btuş\w*", re.I)
BUTTON = re.compile(r"\bbutton", re.I)
CLICK = re.compile(r"\bclick\w*", re.I)
IC_AD = re.compile(r"Zustand|AsyncStorage|LFA3Store|LFAStore|LFAGameStore")
PAIR = re.compile(r"\bPair\w*")  # onay 15 §L D-3: pair = çift
AL_SAT = re.compile(r"\bal-sat\b|\balım[- ]?satım\w*", re.I)  # onay 15 §L D-4 · KARAR 103 (d): fiil tek aile
TAMAMLANAMADI = re.compile(r"\btamamlanamad\w*|\byerleşmedi\b", re.I)  # KARAR 101
ESIT_SEVIYE = re.compile(r"\beşit[- ]?seviye\w*|\beş[- ]?seviye\w*|\bsacrifice\w*", re.I)  # KARAR 104 (a); ek 7: tireli "eş-seviye" de
TEKLIF_SATIS = re.compile(r"\bteklif\s*/\s*satış\b", re.I)  # KARAR 104 (b): iki rolün karışık sözü
REALIZE = re.compile(r"\bRealize (?:Et|ediliyor)\w*|\bGerçekleştir\b")  # KARAR 104 (c): realize düğmesi = kapat
REFINEMENT = re.compile(r"\brefinement\b", re.I)  # ek 6: Classic adı Quantum Reforge (kod/rota adı `Refinement` kalır)
T_YEDEK = re.compile(r"""\bt\(\s*['"`]([^'"`]+)['"`]\s*,\s*(['"`])(.*?)\2""")
REFINEMENT_YEDEK_IZIN = set()  # ek 8 (Blok 283): ekranın anahtarları kataloğa girdi → `refinement.failed` · `refinement.errorDesc` istisnası kapandı
QR_ANAHTAR = ("sidebar.sections.inventory.refinement", "refinement.title")
T_ANAHTAR = re.compile(r"""\bt\(\s*['"]([\w.]+)['"]\s*(?:,\s*(['"`])((?:(?!\2).)*?)\2)?""", re.S)  # ek 8: çok satırlı t() çağrısı
API_AD = re.compile(r"\bitemCode\b|/users?/")  # ek 8 (KARAR 102): API alan/yol adı oyuncu cümlesinde 0
_RS = "src/screens/RefinementScreen"
EN_ESIT_TR = {"refinement.title", "refinement.refineBtn"}  # onaylı ad «Quantum Reforge» (KARAR 57 f; iOS forge.quantumReforge.caps)
CPC = re.compile(r"\bCPC\b")  # onay 16 D-1: combo per tap = CPT (Laser ile tek kısaltma)
CPC_TSX = re.compile(r""">\s*CPC\s*<|['"`]CPC['"`]""")  # oyuncuya çizilen JSX metni / dize (yorum değil)
BACKEND = re.compile(r"\bbackend\b", re.I)  # onay 16 D-2: geliştirici sözü → server
TRADE = re.compile(r"\btrad(?:e|ing|er)\w*(?:'\w+)?", re.I)  # KARAR 103 (a) · (c): trade = işlem · trader = oyuncu
SIL = re.compile(r"Item Terminal|ITEM TERMINAL|TradingView|\{\{[^}]*\}\}")
MODUL_ADI = {(_TR, "item.title"), (_TR, "terminal.modules.item")}

# Blok 343 (KARAR 94; onay 44): iOS ayna istisnası KAPANDI — RN tabloları iOS 317 (0a89b667, iOS 333 «eşya» 42 satır) ile
# yeniden üretildi; iOS'un kaçırdığı 4 mağaza satırı `dil-ustune` ile. TR «item» yalnız adlı istisnada: dünya adı (MODUL_ADI ·
# SIL «Item Terminal»), hukuki metin (Reader) ve editör köken notu (oyuncuya çizilmez).
AYNA_ITEM = set()
# Blok 320 (KARAR 110 b · 94): rehber `lfa.tut.rates.{normal,paragon,ancient,primal}.t` düşüş satırında item → eşya
# (Denetim 316 §B (b) bayt bayt, `dil-ustune`) → ayna istisnasından çıktı.
# Blok 480: termsOfUse Server TERMS_TR'ye bayt bayt eşitlendi (kosullar_esitlik) → «(Itemler)» kalktı, iki istisna kapandı.
HUKUKI_ITEM = set()
HUKUKI_OGE = set()
# Blok 480: Server TERMS_TR §4 «SANAL ÜRÜNLER VE UYGULAMA-İÇİ SATIN ALMALAR» · «Sanal ürünlerin» — Server baytı (IAP malı rolü,
# Apple «virtual goods»); RN kopyası Server'a uyar. KARAR 94 ile ad sorusu orkestrada; söz kalkarsa BAYAT 🔴.
HUKUKI_URUN = {(_TR, "termsOfUse.sections[3].title"), (_TR, "termsOfUse.sections[3].content")}
NOT_ITEM = {(_CH, "kaynak")}  # dosyanın köken notu (editör sözü, oyuncuya çizilmez; denetim §A-1 Server ikizi)
TAKAS_IZIN = {  # barter · "takas edilemez" üçlüsü · mecaz/yuva değişimi (denetim §B "kalır")
    (_TR, "errors.sk.notTransferable"),
    (_CH, "sayfalar.ch.item.offers.nedir"),
    (_CH, "sayfalar.ch.item.offers.nasil[3]"),
    ("src/sk/bilgi/icerik-tr/inventory.icerik.tr.json", "sayfalar.inventory.nft.nasil[0]"),
    ("src/sk/bilgi/icerik-tr/trial.icerik.tr.json", "sayfalar.trial.unlock.nasil[1]"),
    (_REH, "lfa.tut.virtual.p1x.d"),
    (_TR, "termsOfUse.sections[3].content"),  # Blok 480 Server TERMS_TR §4 «satılamaz veya takas edilemez» (barter)
    (_TR, "termsOfUse.sections[7].content"),  # Blok 480 Server TERMS_TR §8 «satmaya veya takas etmeye çalışmak» (barter)
}
# KARAR 103 (e): mecaz ("okunurluk takas edilmez") ve yuva değişimi ("takas için") izinden çıktı; magaza `subs.p1xRule`
# trade rolü → «el değiştirir» (iOS 244 sözü, `dil-ustune` üstüne yazma) → ayna istisnası kapandı.
AYNA_TAKAS = set()
_KAB = "src/sk/kabuk/dil/tr.json"
_AN = "src/sk/ekranlar/ayarlar/dil/android.json"
# KARAR 103 (a)/(f): Server ⓘ ve çekmece aynası (Denetim 274 S1–S6) — Server L3 inince ayna ile iner; söz kalkınca BAYAT.
# RN 364: Server 215ac54a aynasıyla ch.activity.market.baslik · ch.item.offers.nasil[0] · mf.speed.dengeler[0] «trade»yi bıraktı → istisna kapandı.
# Birleşim 1022: iOS 71c8b062 kabuk aynası sk.bolum.market.trade · sk.cekmece.trade «İŞLEM» yazıyor → iki satır kapandı.
# RN 379: terminal ⓘ aynası Server aa597097 → costs.nasil[4] «Yeni oyuncuları…» (trade söz yok) → son satır kapandı.
AYNA_TRADE = set()
# RN 477 (Server 476 aynası · onay 121 E2/B15): Koşullar §8 «(gerçek dünya işlemi)» → hukuki trade istisnası kapandı.
HUKUKI_TRADE = set()
# Denetim 270 §B (b) "kalır": aynı cümlede klavye tuşları (1, 2, 3 = tuş) ve yuva düğmeleri (button = düğme) — iki rol, iki söz.
# RN 471 (Server 466 aynası, KARAR 134 j · onay 116 #13): prototip «Yuva düğmeleri.» — tuş sözü kalktı → istisna kapandı.
TUS_IZIN = set()
BID_IZIN = set()  # onay 15 §B: `terminalPro.bidShort` istisnası reddedildi (Bid/Ask → Alış/Satış); küme boş, BID deseni istisnasız


def yapraklar(d, yol=""):
    if isinstance(d, dict):
        for k, v in d.items():
            yield from yapraklar(v, f"{yol}.{k}" if yol else k)
    elif isinstance(d, list):
        for i, v in enumerate(d):
            yield from yapraklar(v, f"{yol}[{i}]")
    elif isinstance(d, str):
        yield yol, d


kataloglar = [_TR] + sorted(os.path.relpath(p, KOK) for p in
                            glob.glob(os.path.join(KOK, "src/sk/**/dil/tr.json"), recursive=True)
                            + glob.glob(os.path.join(KOK, "src/sk/**/icerik-tr/*.tr.json"), recursive=True)) + [_AN]
tablo = {}
for c in kataloglar:
    with open(os.path.join(KOK, c), encoding="utf-8") as f:
        d = json.load(f)
        for k, v in yapraklar(d["tr"] if c == _AN else d):  # Android dar geçersiz kılması: yalnız TR dalı
            tablo[(c, k)] = v


def bul(desen, v):
    return [m.group(0) for m in desen.finditer(SIL.sub(" ", v))]


kirmizi = []
for (c, k), v in sorted(tablo.items()):
    if (c, k) in MODUL_ADI:
        continue
    h = bul(ITEM, v)
    if h and (c, k) not in AYNA_ITEM | HUKUKI_ITEM | NOT_ITEM:
        kirmizi.append(f"E1 {c}: {k} \"item\" «{' · '.join(h[:3])}» (KARAR 94 → eşya)")
    h = bul(NESNE, v)
    if h:
        kirmizi.append(f"E1 {c}: {k} \"nesne\" «{h[0]}» (KARAR 94 → eşya)")
    h = bul(URUN, v)
    if h and not (c == _TR and k.startswith("iap.")) and (c, k) not in HUKUKI_URUN:
        kirmizi.append(f"E1 {c}: {k} \"ürün\" «{h[0]}» (KARAR 94 → eşya; yalnız iap.* mağaza malı)")
    h = bul(TAKAS, v)
    if h and (c, k) not in TAKAS_IZIN | AYNA_TAKAS:
        kirmizi.append(f"E2 {c}: {k} \"takas\" «{h[0]}» (KARAR 95: trade → al ve sat; takas yalnız barter)")
    h = bul(KURBAN, v)
    if h:
        kirmizi.append(f"E3 {c}: {k} \"kurban\" «{h[0]}» (KARAR 96 → feda)")
    for desen, ad, ne in ((OGE, "öge", "KARAR 94 → eşya"), (TRADE_YAP, "trade yap", "KARAR 95 → işlem / al ve sat"),
                          (TEKLIF_ISLEM, "Teklif işlem", "KARAR 95 → teklif"), (BID, "BID", "bid rolü → teklif"),
                          (UC_NOKTA, "...", "üç nokta tek karakter …")):
        h = bul(desen, v)
        if h and not (desen is BID and (c, k) in BID_IZIN) and not (desen is OGE and (c, k) in HUKUKI_OGE):
            kirmizi.append(f"E5 {c}: {k} \"{ad}\" «{h[0]}» ({ne})")
for ist, desen, ad in ((AYNA_ITEM, ITEM, "ayna item"), (HUKUKI_ITEM, ITEM, "hukuki item"),
                       (NOT_ITEM, ITEM, "köken notu"), (HUKUKI_OGE, OGE, "hukuki öğe"), (HUKUKI_URUN, URUN, "hukuki ürün"),
                       (TAKAS_IZIN, TAKAS, "takas izni"), (AYNA_TAKAS, TAKAS, "ayna takas"),
                       (AYNA_TRADE, TRADE, "ayna trade (Server L3)"), (HUKUKI_TRADE, TRADE, "hukuki trade"),
                       (BID_IZIN, BID, "Bid/Ask etiketi"), (TUS_IZIN, TUS, "tuş + düğme (Denetim 270 §B kalır)")):
    for y in sorted(ist):
        if y not in tablo:
            kirmizi.append(f"istisna yaprağı yok ({ad}): {y[0]}: {y[1]} (VAKUM)")
        elif not bul(desen, tablo[y]):
            kirmizi.append(f"istisna BAYAT ({ad}; söz artık yok, listeden çıkar): {y[0]}: {y[1]}")
# E6
for (c, k), v in sorted(tablo.items()):
    for desen, ad, ne in ((TIKLA, "tıkla", "KARAR 98 → dokun / dokunuş"), (TIK, "tık", "KARAR 98 → vuruş (tap birimi)"),
                          (BUTON, "buton", "KARAR 99 → düğme"), (SLOT, "slot", "KARAR 100 → yuva"),
                          (IC_AD, "iç ad", "KARAR 102 → oyuncu sözü"), (PAIR, "Pair", "onay 15 D-3 → çift"),
                          (AL_SAT, "alım-satım", "KARAR 103 d → işlem yap / al ve sat"),
                          (TRADE, "trade", "KARAR 103 a/c → işlem / oyuncu"),
                          (CPC, "CPC", "onay 16 D-1 → CPT"),
                          (REFINEMENT, "Refinement", "KARAR 57 f → Quantum Reforge"),
                          (TAMAMLANAMADI, "tamamlanamadı", "KARAR 101 → tamamlanmadı"),
                          (ESIT_SEVIYE, "eşit seviye", "KARAR 104 a → aynı seviye feda"),
                          (TEKLIF_SATIS, "Teklif/Satış", "KARAR 104 b → Teklif Ver"),
                          (REALIZE, "Realize/Gerçekleştir", "KARAR 104 c → kapat")):
        h = bul(desen, v)
        if h and not (desen is TRADE and (c, k) in AYNA_TRADE | HUKUKI_TRADE):
            kirmizi.append(f"E6 {c}: {k} \"{ad}\" «{h[0]}» ({ne})")
_FILTRE = (_TR, "trades.filter.trades")  # KARAR 103 (b): Positions · Orders · Trades → Pozisyon · Emir · İşlemler
_BID = (_TR, "terminal.sheet.bid")  # KARAR 104 (b): eşyaya teklif CTA'sı (kardeşi `buy` «Satın Al»); çizim 0 — metin yine düzelir
if tablo.get(_BID) != "Teklif Ver":
    kirmizi.append(f"E6 {_TR}: terminal.sheet.bid «{tablo.get(_BID)}» ≠ «Teklif Ver» (KARAR 104 b)")
if tablo.get(_FILTRE) != "İşlemler":
    kirmizi.append(f"E6 {_TR}: trades.filter.trades «{tablo.get(_FILTRE)}» ≠ «İşlemler» (KARAR 103 b; iOS tr \"Trades\")")
en_tablo = {}
for c in kataloglar:
    e = c.replace("/locales/tr.json", "/locales/en.json").replace("/dil/tr.json", "/dil/en.json") \
         .replace("/icerik-tr/", "/icerik/").replace(".tr.json", ".json")
    if e != c and os.path.exists(os.path.join(KOK, e)):
        with open(os.path.join(KOK, e), encoding="utf-8") as f:
            for k, v in yapraklar(json.load(f)):
                en_tablo[(c, k)] = v
for (c, k), v in sorted(en_tablo.items()):
    if CLICK.search(v):
        kirmizi.append(f"E6 EN {c.replace('tr', 'en')}: {k} \"click\" (KARAR 98 → tap)")
    if REFINEMENT.search(v):
        kirmizi.append(f"E6 EN {c.replace('tr', 'en')}: {k} \"Refinement\" (KARAR 57 f → Quantum Reforge)")
    if CPC.search(v):
        kirmizi.append(f"E6 EN {c.replace('tr', 'en')}: {k} \"CPC\" (onay 16 D-1 → CPT)")
    if BACKEND.search(v):
        kirmizi.append(f"E6 EN {c.replace('tr', 'en')}: {k} \"backend\" (onay 16 D-2 → server)")
    if IC_AD.search(v):
        kirmizi.append(f"E6 EN {c.replace('tr', 'en')}: {k} iç ad «{IC_AD.search(v).group(0)}» (KARAR 102)")
    if BUTTON.search(v) and (c, k) in tablo and bul(TUS, tablo[(c, k)]) and (c, k) not in TUS_IZIN:
        kirmizi.append(f"E6 {c}: {k} EN \"button\" ↔ TR \"tuş\" (KARAR 99 → düğme)")
_yedek_canli = set()
_tsx = [p for p in glob.glob(os.path.join(KOK, "src/**/*.tsx"), recursive=True) if "__tests__" not in p]
for p in sorted(_tsx):
    with open(p, encoding="utf-8") as f:
        for n, satir in enumerate(f, 1):
            for m in T_YEDEK.finditer(satir):
                if REFINEMENT.search(m.group(3)) and m.group(1) not in REFINEMENT_YEDEK_IZIN:
                    kirmizi.append(f"E6 {os.path.relpath(p, KOK)}:{n} t('{m.group(1)}') yedeğinde \"Refinement\" (KARAR 57 f → katalog «Quantum Reforge»)")
                if m.group(1) in REFINEMENT_YEDEK_IZIN and REFINEMENT.search(m.group(3)):
                    _yedek_canli.add(m.group(1))
            if CPC_TSX.search(satir):
                kirmizi.append(f"E6 {os.path.relpath(p, KOK)}:{n} oyuncu metninde \"CPC\" (onay 16 D-1 → CPT)")
for a in sorted(REFINEMENT_YEDEK_IZIN - _yedek_canli):
    kirmizi.append(f"istisna BAYAT (Refinement yedeği; söz artık yok, listeden çıkar): t('{a}')")
for a in QR_ANAHTAR:
    for dil, tb in (("tr", {k: v for (c, k), v in tablo.items() if c == _TR}),
                    ("en", {k: v for (c, k), v in en_tablo.items() if c == _TR})):
        if tb.get(a) != "Quantum Reforge":
            kirmizi.append(f"E6 locales/{dil}.json: {a} «{tb.get(a)}» ≠ «Quantum Reforge» (KARAR 57 f; iOS page.quantumForge)")
# Ek 8 (Blok 283): RefinementScreen Türkçesi
_loc_en = {k: v for (c, k), v in en_tablo.items() if c == _TR}
_loc_tr = {k: v for (c, k), v in tablo.items() if c == _TR}
for (c, k), v in sorted(tablo.items()):
    if API_AD.search(v):
        kirmizi.append(f"E6 {c}: {k} API adı «{API_AD.search(v).group(0)}» (KARAR 102 → oyuncu sözü)")
for (c, k), v in sorted(en_tablo.items()):
    if API_AD.search(v):
        kirmizi.append(f"E6 EN {c.replace('tr', 'en')}: {k} API adı «{API_AD.search(v).group(0)}» (KARAR 102 → oyuncu sözü)")
_rs_anahtar = {}
for p in sorted(glob.glob(os.path.join(KOK, _RS, "**/*.tsx"), recursive=True)):
    with open(p, encoding="utf-8") as f:
        _metin = f.read()
    for m in T_ANAHTAR.finditer(_metin):
        _rs_anahtar.setdefault(m.group(1), []).append(
            (os.path.relpath(p, KOK), _metin.count("\n", 0, m.start()) + 1, m.group(3)))
for a, yerler in sorted(_rs_anahtar.items()):
    en_d, tr_d = _loc_en.get(a), _loc_tr.get(a)
    for dil, d in (("en", en_d), ("tr", tr_d)):
        if not isinstance(d, str):
            kirmizi.append(f"E6 locales/{dil}.json: {a} yok — RefinementScreen t('{a}') yedeğe düşer (ek 8, eksik 0)")
    if isinstance(en_d, str) and isinstance(tr_d, str) and en_d == tr_d and a not in EN_ESIT_TR:
        kirmizi.append(f"E6 locales/tr.json: {a} «{tr_d}» EN ile aynı — TR yazılmamış (ek 8)")
    for dosya, n, yedek in yerler:
        if yedek is not None and isinstance(en_d, str) and yedek != en_d:
            kirmizi.append(f"E6 {dosya}:{n} t('{a}') yedeği «{yedek}» ≠ katalog EN «{en_d}» (ek 8)")
        if yedek is not None and API_AD.search(yedek):
            kirmizi.append(f"E6 {dosya}:{n} t('{a}') yedeğinde API adı «{API_AD.search(yedek).group(0)}» (KARAR 102)")
for a in sorted(EN_ESIT_TR):
    if _loc_en.get(a) != "Quantum Reforge" or _loc_tr.get(a) != "Quantum Reforge":
        kirmizi.append(f"E6 locales: {a} EN «{_loc_en.get(a)}» / TR «{_loc_tr.get(a)}» ≠ «Quantum Reforge» (KARAR 57 f)")
_ist_en = {k.split(".", 1)[1] for k in _loc_en if k.startswith("item_stats.")}
_ist_tr = {k.split(".", 1)[1] for k in _loc_tr if k.startswith("item_stats.")}
if not _ist_en or _ist_en != _ist_tr:
    kirmizi.append(f"E6 locales: item_stats EN {sorted(_ist_en)} ↔ TR {sorted(_ist_tr)} (RefinementStats stat satırı, ek 8)")
# Ek 9 (Blok 283 D-1): RN item_stats ⊇ Server translationKey kümesi
_sv = kardes_kaynak("Server")
_sv_env = {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}  # kanca GIT_DIR sızdırır
_sv_r = subprocess.run(["git", "-C", _sv["kok"], "show", f"{_sv['ref']}:src/features/items/item.blueprint.ts"],
                       capture_output=True, text=True, env=_sv_env)
_sv_anahtar = set(re.findall(r"translationKey:\s*['\"]item_stats\.(\w+)['\"]", _sv_r.stdout)) if _sv_r.returncode == 0 else set()
if len(_sv_anahtar) < 8:
    kirmizi.append(f"E6 Server {_sv['ref']} item.blueprint.ts translationKey {len(_sv_anahtar)} < 8 — ÖLÇÜLEMEDİ ({_sv['kok']})")
for a in sorted(_sv_anahtar):
    for dil, kume in (("en", _ist_en), ("tr", _ist_tr)):
        if a not in kume:
            kirmizi.append(f"E6 locales/{dil}.json: item_stats.{a} yok — Server translationKey, Reforge stat satırı ham anahtar basar (KARAR 102)")
    if a in _ist_en and a in _ist_tr and _loc_en.get(f"item_stats.{a}") == _loc_tr.get(f"item_stats.{a}"):
        kirmizi.append(f"E6 locales/tr.json: item_stats.{a} «{_loc_tr.get(f'item_stats.{a}')}» EN ile aynı — TR yazılmamış (ek 9)")
# Ek 11 (onay 24 §D-2): stat "Limit" rolü TR'de tek söz «Tavanı»
LIMIT = re.compile(r"\blimit\w*", re.I)
LIMIT_OLU = {"item_stats.cps_limit"}  # ölü anahtar (Server translationKey kümesinde 0); silme Reader
_stat_tr = {k: v for k, v in _loc_tr.items()
            if k.startswith("item_stats.") or (k.startswith("lfa.items.") and k.endswith(".statLabel"))}
for k, v in sorted(_stat_tr.items()):
    if LIMIT.search(v) and k not in LIMIT_OLU:
        kirmizi.append(f"E6 locales/tr.json: {k} «{v}» stat \"Limit\" (KARAR 57 → «… Tavanı»; iOS stat.* onaylı)")
for k in sorted(LIMIT_OLU):
    if k not in _stat_tr:
        kirmizi.append(f"istisna yaprağı yok (ölü stat Limit): {k} (VAKUM — listeden çıkar)")
    elif not LIMIT.search(_stat_tr[k]):
        kirmizi.append(f"istisna BAYAT (ölü stat Limit; söz artık yok, listeden çıkar): {k}")
if len(_stat_tr) < 10:
    kirmizi.append(f"E6 TR stat etiketi {len(_stat_tr)} < 10 — ÖLÇÜLEMEDİ")
# Ek 13 (Blok 297 · KARAR 105 L2): eşya adı tek kaynak Server kataloğu; istemci ad üretmez
MUGETSU_ESYA = re.compile(r"mugetsu master|karanlık usta|KARANLIK USTA", re.I)
ITM_KOD = re.compile(r"\bITM_\d+")
ATACK = re.compile(r"\batack", re.I)
# Ek 14 (orkestra · Denetim 33 `DENETIM-TR-ONAY-33-IOS-2026-10-15` §E-1; KARAR 105 e): Master yazımı boşluklu tek biçim —
# EN + TR her katalogda (rehber tablosu dahil) bitişik "RefineMaster/REFINEMASTER" 0 (kod adı REFINE_MASTER değişmez).
REFINE_BITISIK = re.compile(r"RefineMaster|REFINEMASTER")
_OMEGATSU = "Omegatsu Master"
BILGI_BASLIK = {  # LFA Classic bilgi kartı (`LFAScreen` info) — kod parantezi düşer, EN = TR (KARAR 105 a · b)
    "lfa.classic.info.fireTitle": "🔥 Fire Master",  # onay 30 DÜZELT #2 (KARAR 105 e · 106: ITM_104 = Server FIRE_MASTER)
    "lfa.classic.info.ultimateTitle": "👑 Ultimate Master",
    "lfa.classic.info.cpsMasterTitle": "⚡ APS Master",  # ek 13′: RN CPS_MASTER = Server APS_MASTER (Mimari 298 §3)
    "lfa.items.APS_MASTER.name": "APS Master",
    "lfa.classic.info.mugetsuTitle": f"🌙 {_OMEGATSU}",
    "lfa.items.MUGETSU_MASTER.name": _OMEGATSU,
}
for etiket, tb in (("", tablo), ("EN ", en_tablo)):
    for (c, k), v in sorted(tb.items()):
        for desen, ad, ne in ((MUGETSU_ESYA, "Mugetsu Master/Karanlık Usta", "KARAR 105 a → «Omegatsu Master»"),
                              (ITM_KOD, "ITM_", "KARAR 105 b → eşya kodu oyuncu metninde 0"),
                              (ATACK, "Atack", "KARAR 105 e → kod yazım hatası oyuncuya 0"),
                              (REFINE_BITISIK, "RefineMaster", "KARAR 105 e → «Refine Master», boşluklu")):
            h = desen.search(v)
            if h:
                kirmizi.append(f"E6 {etiket}{c.replace('tr', 'en') if etiket else c}: {k} \"{ad}\" «{h.group(0)}» ({ne})")
for a, beklenen in sorted(BILGI_BASLIK.items()):
    for dil, tb in (("en", _loc_en), ("tr", _loc_tr)):
        if tb.get(a) != beklenen:
            kirmizi.append(f"E6 locales/{dil}.json: {a} «{tb.get(a)}» ≠ «{beklenen}» (KARAR 105 a/b; EN = TR)")
AD_URET = re.compile(r"""\.split\(\s*['"]_['"]\s*\)""")
AD_TABLOSU = re.compile(r"""['"](?:APS|Aps|Atack|Attack|Fire|Omegatsu|Ultimate|Refine)Master['"]""")
HARF_OYUNU = re.compile(r"toUpperCase|toLowerCase|charAt|\.split\(|\.replace\(|capitaliz", re.I)
AD_ISLEVLERI = (("src/sk/ekranlar/magaza/kurallar.ts", "esyaAdi"), ("src/sk/lfa/rozetPasif.ts", "esyaAdi"),
                ("src/sk/ekranlar/aktivite/ekipman.ts", "setEsyaAdi"))
_ts = [p for p in glob.glob(os.path.join(KOK, "src/**/*.ts"), recursive=True) + _tsx
       if "__tests__" not in p and not p.endswith(".d.ts")]
for p in sorted(set(_ts)):
    with open(p, encoding="utf-8") as f:
        for n, satir in enumerate(f, 1):
            for desen, ne in ((AD_URET, "koddan ad üretimi `split('_')`"), (AD_TABLOSU, "istemci eşya ad tablosu")):
                if desen.search(satir):
                    kirmizi.append(f"E6 {os.path.relpath(p, KOK)}:{n} {ne} (KARAR 105: ad sunucudan, `name ?? itemCode`)")
for dosya, islev in AD_ISLEVLERI:
    with open(os.path.join(KOK, dosya), encoding="utf-8") as f:
        _m = re.search(rf"^export const {islev} =(.*?)(?=^\S)", f.read() + "\n.", re.S | re.M)
    if not _m:
        kirmizi.append(f"E6 {dosya}: `{islev}` yok (VAKUM — ad işlevi taşındıysa listeyi güncelle)")
    elif HARF_OYUNU.search(_m.group(1)):
        kirmizi.append(f"E6 {dosya}: `{islev}` gövdesinde harf oyunu «{HARF_OYUNU.search(_m.group(1)).group(0)}» (KARAR 105: koddan ad üretilmez)")
YETIM_STAT = {"mugetsu_multiplier", "cps_limit"}  # KARAR 105 f: Server'da karşılığı yok; silme Reader (DENETIM-ESYA-AD §D)
# Ek 13′ (orkestra, Mimari 298 `RN-CLASSIC-KATALOG-MIMARI-NOTU` §3; KARAR 105 a/e): RN Classic `CPS_MASTER` = Server `APS_MASTER`
# → eşya rolünde "CPS Master" 0. Ad anahtarı silinmez (silme Reader), yetim: katalogda durur, hiçbir kod okumaz.
YETIM_AD = {"lfa.items.CPS_MASTER.name"}
CPS_MASTER_AD = re.compile(r"\bCPS Master\b", re.I)
for etiket, tb in (("", tablo), ("EN ", en_tablo)):
    for (c, k), v in sorted(tb.items()):
        if CPS_MASTER_AD.search(v) and not (c == _TR and k in YETIM_AD):
            kirmizi.append(f"E6 {etiket}{c.replace('tr', 'en') if etiket else c}: {k} \"CPS Master\" (KARAR 105 a/e → «APS Master»; Server kodu APS_MASTER)")
for a in sorted(YETIM_AD):
    for dil, tb in (("en", _loc_en), ("tr", _loc_tr)):
        if not isinstance(tb.get(a), str):
            kirmizi.append(f"istisna yaprağı yok (yetim ad): locales/{dil}.json {a} (VAKUM — silindiyse YETIM_AD'dan çıkar)")
    for p in sorted(set(_ts)):
        with open(p, encoding="utf-8") as f:
            if a in f.read():
                kirmizi.append(f"E6 {os.path.relpath(p, KOK)}: yetim ad anahtarı {a} okunuyor (KARAR 105: eşya rolünde 0)")
if len(_sv_anahtar) >= 8:
    _yetim = _ist_en - _sv_anahtar
    for a in sorted(_yetim - YETIM_STAT):
        kirmizi.append(f"E6 locales: item_stats.{a} Server translationKey kümesinde yok — yeni yetim (KARAR 105 f)")
    for a in sorted(YETIM_STAT - _yetim):
        kirmizi.append(f"istisna VAKUM/BAYAT (yetim item_stats.{a} artık yetim değil ya da silindi; YETIM_STAT'tan çıkar)")
_AYNA = "src/sk/ekranlar/magaza/sunucu-aynasi/sunucu.json"
with open(os.path.join(KOK, _AYNA), encoding="utf-8") as f:
    _ayna = json.load(f)
for alan in ("paketSatiri", "kurucuPaketSatiri"):
    if "name" not in (_ayna.get(alan) or []):
        kirmizi.append(f"E6 {_AYNA}: {alan} «{_ayna.get(alan)}» ∌ name (Server 290 add-only; `uret.mjs --server <Server-ad-290>`)")
with open(os.path.join(KOK, "src/sk/ekranlar/magaza/sozlesme.ts"), encoding="utf-8") as f:
    _okunan = re.search(r"paketSatiri:\s*\[([^\]]*)\]", f.read())
if not _okunan or "'name'" not in _okunan.group(1):
    kirmizi.append("E6 src/sk/ekranlar/magaza/sozlesme.ts: OKUNAN_ALANLAR.paketSatiri ∌ 'name' (istemci sunucu adını okur)")
if len(_rs_anahtar) < 15:
    kirmizi.append(f"E6 RefinementScreen t() anahtarı {len(_rs_anahtar)} < 15 — ÖLÇÜLEMEDİ")
if len(_tsx) < 100:
    kirmizi.append(f"E6 .tsx taraması {len(_tsx)} dosya < 100 — ÖLÇÜLEMEDİ")
if len(en_tablo) < 1000:
    kirmizi.append(f"E6 EN katalog eşleşmesi {len(en_tablo)} < 1000 — ÖLÇÜLEMEDİ")

# E7 (Blok 320 · KARAR 110 L2)
DROP = re.compile(r"\bdrop\w*(?:['’]\w+)?", re.I)  # 110 b: loot drop → düşüş (TR'de İngilizce kelime + ek 0)
UNREALIZED = re.compile(r"\b(?:un)?realized\b", re.I)  # 110 c: TR = EN kalmış PnL adı
GERCEKLESM_PNL = re.compile(r"(?:[Gg]erçekleşm|GERÇEKLEŞM)\w*\s+(?:PnL|PNL)")  # 110 c: «Açık / Sonuçlanmış PnL»
DOJO_EKSIZ = re.compile(r"[Dd]ōjō(?!['’])[a-zçğıöşü]|DŌJŌ(?!['’])[A-ZÇĞİÖŞÜ]")  # 110 f + 60 b: özel ad eki kesmeyle
DOJO_EN = re.compile(r"\b[Dd]ojo\b|\bDOJO\b")  # 110 f: dōjō tek yazım (makron)
DUSUS = re.compile(r"\b[Dd]üşüş|DÜŞÜŞ")
PNL_320 = {"pnlAnalysis.pnl.unrealizedPnl": "Açık PNL", "pnlAnalysis.pnl.realizedPnl": "Sonuçlanmış PNL",
           "realizeSheet.unrealizedPnl": "Açık PNL"}  # 110 c b-satırları (EN yazımı PNL, K4)
# Onay 40 A-5/A-6 DÜZELT → onay 43 ONAY (DENETIM-TR-ONAY-43-IOS-RN-2026-10-15): defter boşaldı, onaylı metin burada çivili
# (tablo değeri bayt bayt; `dil-ustune` parçası iOS/Server inince kapanır, metin değişmez).
ONAY_320 = {
    ("src/sk/ekranlar/defterler/dil/tr.json", "dayLedger.day.capFull.hxp"):
        "Koşuların sayılmaya devam ediyor: skor, Sanal $ ve düşüş etkilenmiyor. Yalnız HXP sonraki güne kalıyor; o gün 00:00 UTC'de açılıyor.",
    ("src/sk/ekranlar/sezon/dil/tr.json", "highway.earn.capReached"):
        "Sönük satırların bugünkü HXP kotası doldu. Koşuların sayılmaya devam ediyor — skor, Sanal $ ve düşüş etkilenmiyor. HXP yarın yenilenir.",
}
_dusus = 0
for (c, k), v in sorted(tablo.items()):
    if DUSUS.search(v):
        _dusus += 1
    for desen, ad, ne in ((DROP, "drop", "KARAR 110 b → düşüş / düşüşler / düşüşü"),
                          (UNREALIZED, "Unrealized/Realized", "KARAR 110 c → Açık PnL / Sonuçlanmış PnL"),
                          (GERCEKLESM_PNL, "Gerçekleşm… PnL", "KARAR 110 c → Açık PnL / Sonuçlanmış PnL"),
                          (DOJO_EKSIZ, "Dōjō + kesmesiz ek", "KARAR 110 f + 60 b → Dōjō'da")):
        h = bul(desen, v)
        if h:
            kirmizi.append(f"E7 {c}: {k} \"{ad}\" «{h[0]}» ({ne})")
for (c, k), v in sorted(en_tablo.items()):
    if DOJO_EN.search(v):
        kirmizi.append(f"E7 EN {c.replace('tr', 'en')}: {k} \"{DOJO_EN.search(v).group(0)}\" (KARAR 110 f → dōjō / DŌJŌ)")
for a, beklenen in sorted(PNL_320.items()):
    if _loc_tr.get(a) != beklenen:
        kirmizi.append(f"E7 locales/tr.json: {a} «{_loc_tr.get(a)}» ≠ «{beklenen}» (KARAR 110 c)")
for (c, k), beklenen in sorted(ONAY_320.items()):
    if tablo.get((c, k)) != beklenen:
        kirmizi.append(f"E7 {c}: {k} «{tablo.get((c, k))}» ≠ onay 43 metni (onaylı satır bayt bayt çivili)")
# E8 (Blok 334 · KARAR 110 c realize = sonuçlanmış · 104 eylem = kapat; onay 40 D-3): TR «gerçekleş» ailesi yalnız ADLI
# istisnada — her biri başka rol (emir dolumu · hukuki) ya da başka evin aynası (Server ⓘ); istisna bayatlarsa (söz gitti) 🔴.
GERCEKLES = re.compile(r"[Gg]erçekleş\w*|GERÇEKLEŞ\w*")
_PIY = "src/sk/piyasa/dil/tr.json"
_MANIP = "src/sk/bilgi/icerik-tr/manip.icerik.tr.json"
GERCEKLES_IZIN = {
    (_TR, "lastTransaction.timeTypeDesc.limit"): "emir dolumu rolü (fill/execute; iOS trade.locked.limitOnBuy «gerçekleşir»)",
    (_TR, "lastTransaction.timeTypeDesc.market"): "emir dolumu rolü (fill/execute)",
    (_TR, "lastTransaction.timeStatusDesc.filled"): "emir dolumu rolü (filled; iOS market.filledAt «gerçekleşti»)",
    # Blok 480: termsOfUse Server TERMS_TR'ye eşitlendi → eski [4]/[6] istisnaları kapandı.
    (_TR, "termsOfUse.sections[2].content"): "Server TERMS_TR §3 Pazar maddesi baytı «sonuçlanma … gerçekleşir» (onay 121 · 482 «Pazar»), rol «yer almak»",
    # RN 364: manip.board.nedir · nasil[1] · prototip Server 215ac54a aynasında «sonuçlanmış» — istisna kapandı (E8 bayat yakaladı).
}
# Onay 45 (DENETIM-TR-ONAY-45-RN-WEB-2026-10-15): defter 334 boşaldı, onaylı metin burada bayt bayt çivili (onay 43 kalıbı).
# Blok 354 (KARAR 114 b): `realizeSheet.explanationOne/Other` yeni metinle defter 354'te (onay başka göz) → bu çividen çıktı,
# E12 bayt bayt çiviler.
ONAY_334 = {
    (_PIY, "sk.m3.piyasa.board.bos"): "BOŞ · BUGÜN SONUÇLANMIŞ İŞLEM YOK",
    # RN 402: sefer.empty Server 417 / iOS 415 d3d45916 baytı (KARAR 124, onay 98 ONAY); aynı bayt `soz_402` R1 + R1b.
    ("src/sk/ekranlar/sefer/dil/tr.json", "sefer.empty"):
        "Sefere yollayacak teçhizat yok. Yol yalnız kazandığını alır: LFA'da düşen ya da tablonun ödediği teçhizat.",
}
for (c, k), beklenen in sorted(ONAY_334.items()):
    if tablo.get((c, k)) != beklenen:
        kirmizi.append(f"E8 {c}: {k} «{tablo.get((c, k))}» ≠ onay 45 metni (onaylı satır bayt bayt çivili)")
_gerceklesen = set()
for (c, k), v in sorted(tablo.items()):
    if not GERCEKLES.search(v):
        continue
    if (c, k) in GERCEKLES_IZIN:
        _gerceklesen.add((c, k))
        continue
    kirmizi.append(f"E8 {c}: {k} «{GERCEKLES.search(v).group(0)}» (KARAR 110 c realize = «sonuçlanmış» · 104 eylem = «kapat»)")
for ck in sorted(set(GERCEKLES_IZIN) - _gerceklesen):
    kirmizi.append(f"E8 istisna bayat: {ck[0]}: {ck[1]} artık «gerçekleş» taşımıyor — GERCEKLES_IZIN satırını sil")
# E9 (Blok 341 · KARAR 113; Denetim 3 §A–§B · §D D-1): ilan rolü «İlan Aç» / «Listele» — «Merchant» TR tabloda yalnız adlı
# dünya adı (kenar çubuğu, EN = TR; D-2) · «Satışa Çıkar» 0 · harvest «hasadı» («Hasatı» 0) · şapkasız «kar» (kâr) 0 (58 c) ·
# ilan birimi GOLD (Server `createStoreItem` çifti GOLD'la kurar) → `openMerchant.*` EN+TR «sanal $ / virtual $» 0.
MERCHANT = re.compile(r"Merchant\w*")
MERCHANT_IZIN = {(_TR, "sidebar.sections.train.merchant"): "Terminal modülünün kenar çubuğu adı (EN = TR; Denetim 3 D-2, dünya adı)"}
SATISA_CIKAR = re.compile(r"[Ss]atışa\s+[Çç]ıkar\w*|SATIŞA\s+ÇIKAR\w*")
HASATI = re.compile(r"[Hh]asat(?:ı|ın)\b|HASAT(?:I|IN)\b")
KAR_SAPKASIZ = re.compile(r"(?<!\w)(?:[Kk]ar|KAR)(?:ı|ın|lar\w*|LAR\w*|a|da|dan|I)?(?!\w)")
SANAL_DOLAR = re.compile(r"[Ss]anal \$|[Vv]irtual \$|VIRTUAL \$")
_merchant = set()
for (c, k), v in sorted(tablo.items()):
    if MERCHANT.search(v):
        if (c, k) in MERCHANT_IZIN:
            _merchant.add((c, k))
        else:
            kirmizi.append(f"E9 {c}: {k} «{MERCHANT.search(v).group(0)}» (KARAR 113 a: ilan rolü «İlan Aç»; kişi/yer «tüccar»)")
    for desen, ne in ((SATISA_CIKAR, "KARAR 113 a: CTA «Listele»"), (HASATI, "KARAR 113 b: «hasadı»"),
                      (KAR_SAPKASIZ, "KARAR 113 b · 58 c: «kâr»")):
        h = desen.search(v)
        if h:
            kirmizi.append(f"E9 {c}: {k} «{h.group(0)}» ({ne})")
EN_341 = {"openMerchant.price": "Price (GOLD)", "openMerchant.total": "Total (GOLD)",
          "openMerchant.errors.priceRequired": "Enter a valid GOLD amount."}  # D-1 EN (iOS merchant.field.*Gold bayt bayt)
for k, beklenen in sorted(EN_341.items()):
    if en_tablo.get((_TR, k)) != beklenen:
        kirmizi.append(f"E9 EN locales/en.json: {k} «{en_tablo.get((_TR, k))}» ≠ «{beklenen}» (ilan birimi GOLD)")
# Onay 47 (DENETIM-TR-ONAY-47-2026-10-15): defter 341 boşaldı, onaylı metin burada bayt bayt çivili (onay 43/45 kalıbı).
ONAY_341 = {
    "openMerchant.title": "İlan Aç",
    "openMerchant.listForSale": "Listele",
    "openMerchant.price": "Fiyat (GOLD)",
    "openMerchant.total": "Toplam (GOLD)",
    "openMerchant.errors.priceRequired": "Geçerli bir GOLD miktarı gir.",
    "trades.harvest.dialog.title": "Kâr Hasadı",
    "trades.harvest.dialog.message":
        "{{count}} pozisyon için sanal {{profit}} kâr hasadı.\nÜcret: {{gold}} GOLD. Devam edilsin mi?",
    "trades.harvest.dialog.freeHarvest":
        "{{count}} pozisyon için sanal {{profit}} kâr hasadı.\nÜcretsiz. Devam edilsin mi?",
    "trades.action.harvestMessage":
        "{{harvested}} pozisyon için sanal {{profit}} kâr hasadı. Ücret: {{gold}} GOLD. Devam edilsin mi?",
}
for k, beklenen in sorted(ONAY_341.items()):
    if tablo.get((_TR, k)) != beklenen:
        kirmizi.append(f"E9 {_TR}: {k} «{tablo.get((_TR, k))}» ≠ onay 47 metni (onaylı satır bayt bayt çivili)")
for ck in sorted(set(MERCHANT_IZIN) - _merchant):
    kirmizi.append(f"E9 istisna bayat: {ck[0]}: {ck[1]} artık «Merchant» taşımıyor — MERCHANT_IZIN satırını sil")
for (c, k), v in sorted(list(tablo.items()) + [((c2, "EN " + k2), v2) for (c2, k2), v2 in en_tablo.items()]):
    if k.replace("EN ", "").startswith("openMerchant.") and SANAL_DOLAR.search(v):
        kirmizi.append(f"E9 {c}: {k} «{SANAL_DOLAR.search(v).group(0)}» (ilan birimi GOLD — Server createStoreItem; Denetim 3 D-1)")
# E12 (Blok 354 · KARAR 114 b; Denetim 4 §B.3 · §L L3): Realize All onay gövdesi, count = 1 — "all"/«tüm» tek pozisyonla
# yazılmaz (RealizeSheet `openCount === 1` → `explanationOne`). EN one "your {{count}} open position", other "all {{count}} open
# positions" (değişmez); TR one «{{count}} açık pozisyonunu», other «{{count}} açık pozisyonun tümünü» (düğme «Tümünü Kapat» sözü;
# «tüm {{count}} … pozisyonu» · «tamamını» 0; KARAR 104 c «kapat» korunur). Çizilmiş sheet: __tests__/realize-sheet/tekPozisyon.test.tsx.
# Onay 57 (DENETIM-TR-ONAY-57-2026-10-16 §A.3 #12–#13, başka göz): 2/2 ONAY → defter 354 boşaldı; onaylı TR metin burada bayt bayt çivili.
ONAY_354 = {
    "realizeSheet.explanationOne":
        "Bu işlem, {{count}} açık pozisyonunu güncel piyasa fiyatından kapatır. Sonuçlanmış kâr ya da zararın cüzdan bakiyene yansır.",
    "realizeSheet.explanationOther":
        "Bu işlem, {{count}} açık pozisyonun tümünü güncel piyasa fiyatlarından kapatır. Sonuçlanmış kâr ya da zararın cüzdan bakiyene yansır.",
}
REALIZE_354_EN = {
    "realizeSheet.explanationOne":
        "This will close your {{count}} open position at the current market price. Your realized profit or loss will be reflected in your wallet balance.",
    "realizeSheet.explanationOther":
        "This will close all {{count}} open positions at current market prices. Your realized profit or loss will be reflected in your wallet balance.",
}
TUM_TEK = re.compile(r"[Tt]üm\w*|TÜM\w*")
ALL_TEK = re.compile(r"\b[Aa]ll\b|\bALL\b")
TUM_SAYI = re.compile(r"[Tt]üm\s+\{\{count\}\}|[Tt]amamını")
_one_tr = _loc_tr.get("realizeSheet.explanationOne") or ""
_one_en = _loc_en.get("realizeSheet.explanationOne") or ""
if TUM_TEK.search(_one_tr):
    kirmizi.append(f"E12 {_TR}: realizeSheet.explanationOne «{TUM_TEK.search(_one_tr).group(0)}» (count = 1 — KARAR 114 b: «{{{{count}}}} açık pozisyonunu»)")
if ALL_TEK.search(_one_en):
    kirmizi.append(f"E12 EN locales/en.json: realizeSheet.explanationOne \"{ALL_TEK.search(_one_en).group(0)}\" (count = 1 — KARAR 114 b: \"your {{{{count}}}} open position\")")
for k in sorted(a for a in _loc_tr if a.startswith("realizeSheet.explanation")):
    if TUM_SAYI.search(_loc_tr[k]):
        kirmizi.append(f"E12 {_TR}: {k} «{TUM_SAYI.search(_loc_tr[k]).group(0)}» (KARAR 114 b: «{{{{count}}}} açık pozisyonun tümünü»)")
for k, beklenen in sorted(ONAY_354.items()):
    if _loc_tr.get(k) != beklenen:
        kirmizi.append(f"E12 {_TR}: {k} «{_loc_tr.get(k)}» ≠ onay 57 metni (KARAR 114 b; onaylı satır bayt bayt çivili)")
for k, beklenen in sorted(REALIZE_354_EN.items()):
    if _loc_en.get(k) != beklenen:
        kirmizi.append(f"E12 EN locales/en.json: {k} «{_loc_en.get(k)}» ≠ KARAR 114 b metni (bayt bayt)")
with open(os.path.join(KOK, "src/screens/TerminalScreen/Contents/CryptoContent/components/RealizeSheet/index.tsx"), encoding="utf-8") as f:
    _rs = re.sub(r"\s+", " ", f.read())
if "openCount === 1 ? t('realizeSheet.explanationOne', { count: openCount }) : t('realizeSheet.explanationOther', { count: openCount })" not in _rs:
    kirmizi.append("E12 RealizeSheet/index.tsx: `openCount === 1 ? explanationOne : explanationOther` dalı bulunamadı (KARAR 114 b count = 1 dalı)")
if _dusus < 29:
    kirmizi.append(f"E7 TR \"düşüş\" ailesi {_dusus} yaprak < 29 — ÖLÇÜLEMEDİ ya da düşüş satırları geri döndü")

# E4
defter = {}
with open(os.path.join(KOK, DEFTER), encoding="utf-8") as f:
    for s in f.read().splitlines():
        if s and not s.startswith("#"):
            a, d = s.split("\t", 1)
            defter[a] = json.loads(d)
# Boş-defter kuralı (onay 19 · 22): defterdeki her satır bir BEKLENEN kümesinde olmalı — onaylanıp çıkan satır geri
# girerse ya da kümeye yazılmadan satır eklenirse kırmızı (küme boşken bayt karşılaştırması tek başına bunu görmez).
for a in sorted(set(defter) - (BEKLENEN_233 | BEKLENEN_255 | BEKLENEN_259 | BEKLENEN_272 | BEKLENEN_299 | BEKLENEN_309 | BEKLENEN_320 | BEKLENEN_334 | BEKLENEN_338 | BEKLENEN_340 | BEKLENEN_341 | BEKLENEN_343 | BEKLENEN_354 | BEKLENEN_364 | BEKLENEN_364_L2 | BEKLENEN_369 | BEKLENEN_369_L3 | BEKLENEN_369_L4 | BEKLENEN_X151)):
    kirmizi.append(f"E4 {DEFTER}: {a} hiçbir BEKLENEN kümesinde yok (onaysız satır kümeye yazılmadan girdi ya da onaylı satır geri geldi)")
_tablo_259 = {}
for a in sorted(BEKLENEN_259 | set(ONAY_259)):
    c, k = a.split(":", 1)
    if c not in _tablo_259:
        with open(os.path.join(KOK, c), encoding="utf-8") as f:
            _tablo_259[c] = tr_tablosu_259(c, json.load(f))
    if a in ONAY_259:
        # Onay 80 ters kuralı: onaylı satır deftere dönmez, tablo onaylı bayttan sapmaz.
        if a in defter:
            kirmizi.append(f"E4 {DEFTER}: {a} onaylı (onay 80) ama deftere döndü")
        if _tablo_259[c].get(k) != ONAY_259[a]:
            kirmizi.append(f"E4 {c}: {k} «{_tablo_259[c].get(k)}» ≠ onay 80 baytı «{ONAY_259[a]}»")
    elif a not in defter:
        kirmizi.append(f"E4 {DEFTER}: {a} yok (Blok 259 yazdı, onay başka göz — KARAR 81 c)")
    elif _tablo_259[c].get(k) != defter[a]:
        kirmizi.append(f"E4 {DEFTER}: {a} {c} TR ile bayt bayt değil")
for a in sorted(BEKLENEN_272):
    c, k = a.split(":", 1) if ":" in a else (_TR, a)
    if a not in defter:
        kirmizi.append(f"E6 {DEFTER}: {a} yok (Blok 272 yazdı, onay başka göz — KARAR 81 c)")
    elif tablo.get((c, k)) != defter[a]:
        kirmizi.append(f"E6 {DEFTER}: {a} tablodaki TR ile bayt bayt değil")
for a in sorted(BEKLENEN_299 | BEKLENEN_309):
    c, k = a.split(":", 1) if ":" in a else (_TR, a)
    if a not in defter:
        kirmizi.append(f"E6 {DEFTER}: {a} yok (Blok 299 eki yazdı, onay başka göz — KARAR 81 c)")
    elif tablo.get((c, k)) != defter[a]:
        kirmizi.append(f"E6 {DEFTER}: {a} tablodaki TR ile bayt bayt değil")
for a in sorted(BEKLENEN_320):
    c, k = a.split(":", 1) if ":" in a else (_TR, a)
    if a not in defter:
        kirmizi.append(f"E7 {DEFTER}: {a} yok (Blok 320 yazdı, onay başka göz — KARAR 81 c)")
    elif tablo.get((c, k)) != defter[a]:
        kirmizi.append(f"E7 {DEFTER}: {a} tablodaki TR ile bayt bayt değil")
# Onay 48 (DENETIM-TR-ONAY-48-SERVER-RN-2026-10-15): defter 343 boşaldı, onaylı metin burada bayt bayt çivili (onay 43/45/47 kalıbı;
# iOS 317 6e3e79c9 aynı baytı taşır, `dil-ustune` magaza KAPANDI). RN 389: `guide.forge.i4` (KARAR 118 S6) · `guide.subs.i3`
# («işlev», 118 S2) iOS 382 baytına geçti — onay 82 (DENETIM-TR-ONAY-82-IOS-2026-10-22 #16 · #17) ONAY.
# RN 402: `guide.forge.i4` iOS 395 f3821ffa baytına geçti (KARAR 120 a, iki motor) — onay 88 (DENETIM-TR-ONAY-88-IOS-2026-10-23) ONAY;
# aynı bayt `soz_402` R1'de de çivili.
ONAY_343 = {
    (_MAG, "guide.forge.i1"):
        "Eşyaları 4 kademede yükselt: Standard > Paragon > Ancient > Primal Ancient",
    (_MAG, "guide.forge.i4"):
        "Copy Scroll feda eşyasının yerine geçer: klavyede ve Quantum Reforge Master'ında her adımda; teçhizatta yalnız Standard'da +9'a kadar — Paragon geçişi ve üstü gerçek feda ister.",
    (_MAG, "guide.subs.i2"):
        "Premium: girişte tüm taban eşyalar Standard + APS Master — sonra 4.000 Gold ve taban set yeniden",
    (_MAG, "guide.subs.i3"):
        "Pro: girişte tüm taban ve işlev eşyaları Paragon +0 + iki Master — ikinci ay Standard'a döner",
}
for (c, k), beklenen in sorted(ONAY_343.items()):
    if tablo.get((c, k)) != beklenen:
        kirmizi.append(f"E10 {c}: {k} «{tablo.get((c, k))}» ≠ onay 48 metni (onaylı satır bayt bayt çivili)")
# Blok 350 (iOS 317 a250a961; DENETIM-TR-ONAY-52-IOS-2026-10-15 §A #4/#5 ONAY + §D D-1 · onay 50 B-2): iOS'tan üretilen rehber
# satırları onaylı iOS baytıyla gelir, defter satırı değildir (iOS onay 52 okudu). Geri dönüş (eski «İşlem kızardığındaki» ·
# «Master verimi — hasat merkezi» KARAR 111 ihlali) iOS ile ayrışmadan önce burada yakalanır; EN alt satır da çivili.
_REH_EN = "src/sk/ekranlar/rehber/dil/en.json"
ONAY_350 = {
    (_REH, "lfa.tutorial.hurts.i1.d"):
        "Canlı grafikler senden izin almadan hareket eder. Pozisyon kızardığındaki o batma — antrenman tam olarak o.",
    (_REH, "lfa.tut.nav.laser.sub"): "Laser Verimi — sunucu hasadı",
}
ONAY_350_EN = {(_REH, "lfa.tut.nav.laser.sub"): "Laser Yield — server harvest"}
for (c, k), beklenen in sorted(ONAY_350.items()):
    if tablo.get((c, k)) != beklenen:
        kirmizi.append(f"E11 {c}: {k} «{tablo.get((c, k))}» ≠ onay 52 metni (iOS a250a961, bayt bayt çivili)")
for (c, k), beklenen in sorted(ONAY_350_EN.items()):
    if en_tablo.get((c, k)) != beklenen:
        kirmizi.append(f"E11 EN {_REH_EN}: {k} «{en_tablo.get((c, k))}» ≠ iOS a250a961 metni (KARAR 111)")
for a in sorted(BEKLENEN_354):
    c, k = a.split(":", 1) if ":" in a else (_TR, a)
    if a not in defter:
        kirmizi.append(f"E12 {DEFTER}: {a} yok (Blok 354 yazdı, onay başka göz — KARAR 81 c)")
    elif tablo.get((c, k)) != defter[a]:
        kirmizi.append(f"E12 {DEFTER}: {a} tablodaki TR ile bayt bayt değil")
for a in sorted(BEKLENEN_343):
    c, k = a.split(":", 1) if ":" in a else (_TR, a)
    if a not in defter:
        kirmizi.append(f"E10 {DEFTER}: {a} yok (Blok 343 yazdı, onay başka göz — KARAR 81 c)")
    elif tablo.get((c, k)) != defter[a]:
        kirmizi.append(f"E10 {DEFTER}: {a} tablodaki TR ile bayt bayt değil")
for a in sorted(BEKLENEN_341):
    c, k = a.split(":", 1) if ":" in a else (_TR, a)
    if a not in defter:
        kirmizi.append(f"E9 {DEFTER}: {a} yok (Blok 341 yazdı, onay başka göz — KARAR 81 c)")
    elif tablo.get((c, k)) != defter[a]:
        kirmizi.append(f"E9 {DEFTER}: {a} tablodaki TR ile bayt bayt değil")
for a in sorted(BEKLENEN_334):
    c, k = a.split(":", 1) if ":" in a else (_TR, a)
    if a not in defter:
        kirmizi.append(f"E8 {DEFTER}: {a} yok (Blok 334 yazdı, onay başka göz — KARAR 81 c)")
    elif tablo.get((c, k)) != defter[a]:
        kirmizi.append(f"E8 {DEFTER}: {a} tablodaki TR ile bayt bayt değil")
for a in sorted(BEKLENEN_255):
    c, k = a.split(":", 1) if ":" in a else (_TR, a)
    if a not in defter:
        kirmizi.append(f"E4 {DEFTER}: {a} yok (Blok 255 yazdı, onay başka göz — KARAR 81 c)")
    elif tablo.get((c, k)) != defter[a]:
        kirmizi.append(f"E4 {DEFTER}: {a} tablodaki TR ile bayt bayt değil")
if len(tablo) == 0 or len(kataloglar) < 2:
    kirmizi.append("katalog bulunamadı — ÖLÇÜLEMEDİ")

if kirmizi:
    for k in kirmizi:
        print(f"   {k}")
    bitir(KIRMIZI, f"{AD}: {len(kirmizi)} ihlal")
bitir(YESIL, f"{AD}: {len(kataloglar)} katalog · {len(tablo)} TR satırı · item/nesne/ürün 0 · takas yalnız barter "
             f"({len(TAKAS_IZIN)} izin) · kurban 0 · öge/trade yap/Teklif işlem/BID/... 0 · istisna ayna {len(AYNA_ITEM) + len(AYNA_TAKAS)} + hukuki "
             f"{len(HUKUKI_ITEM)}, hepsi canlı · defter 255 {len(BEKLENEN_255)} satır · "
             f"E6 tıkla/tık/buton/slot/iç ad 0 · EN click 0 ({len(en_tablo)} EN yaprağı) · trade/trading/trader 0 "
             f"(ayna {len(AYNA_TRADE)} + hukuki {len(HUKUKI_TRADE)}) · alım-satım 0 · filtre İşlemler · CPC 0 (+{len(_tsx)} tsx) · EN backend 0 · tamamlanamadı/eşit seviye/Teklif-Satış/Gerçekleştir 0 · bid Teklif Ver · Refinement 0 / Quantum Reforge · RefinementScreen {len(_rs_anahtar)} anahtar EN+TR katalogda, yedek = EN · API adı 0 · item_stats ⊇ Server translationKey {len(_sv_anahtar)} · stat Limit 0 ({len(_stat_tr)} etiket, ölü 1) · KARAR 105: Mugetsu Master/Karanlık Usta/ITM_/Atack 0 · bilgi başlığı {len(BILGI_BASLIK)} EN = TR · koddan ad 0 ({len(_ts)} ts/tsx, ad işlevi {len(AD_ISLEVLERI)}) · yetim item_stats {len(YETIM_STAT)} + ad {len(YETIM_AD)} (Reader) · CPS Master 0 → APS Master · mağaza aynası name · defter 272 {len(BEKLENEN_272)} satır · RefineMaster 0 + defter 299 {len(BEKLENEN_299)} satır · "
             f"E7 drop 0 (düşüş {_dusus} yaprak) · Unrealized/Realized/Gerçekleşm… PnL 0 · Açık/Sonuçlanmış PNL {len(PNL_320)} · onay 43 çivi {len(ONAY_320)} · Dōjō kesmesiz 0 · EN dojo 0 · defter 320 {len(BEKLENEN_320)} satır · E8 gerçekleş 0 (adlı istisna {len(GERCEKLES_IZIN)}) · onay 45 çivi {len(ONAY_334)} · defter 334 {len(BEKLENEN_334)} satır · E9 Merchant/Satışa Çıkar/Hasatı/kar 0 · ilan GOLD · onay 47 çivi {len(ONAY_341)} · defter 341 {len(BEKLENEN_341)} satır · E10 onay 48 çivi {len(ONAY_343)} · defter 343 {len(BEKLENEN_343)} satır · E11 onay 52 çivi {len(ONAY_350) + len(ONAY_350_EN)} · E12 Realize All count = 1 «tüm»/all 0 · onay 57 çivi {len(ONAY_354)} + EN {len(REALIZE_354_EN)} · defter 354 {len(BEKLENEN_354)} satır")
