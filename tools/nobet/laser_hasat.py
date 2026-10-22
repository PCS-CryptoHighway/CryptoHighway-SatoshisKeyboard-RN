#!/usr/bin/env python3
"""LFA Laser hasat katmanı — Server pasif hasadı RN'de, iOS ile aynı söz (RN Blok 340 · KARAR 112 · 54 · 53 · 73).

KARAR 112: "LFA Laser" iki istemcide tek üründür, iki katmanı vardır: (1) Server pasif hasadı
(`GET /v3/tycoon/overload/preview` + `POST /v3/tycoon/overload`; oran, tavan, eşik, kapı yalnız Server'dan)
her istemcide aynı kartla; (2) RN'nin cihaz-içi idle oyunu aynen kalır. İstemci oran/tavan sabiti basmaz.

Ölçülen (dosya:satır + kural adı):
  N1 sayı DTO'dan — hasat kaynağı (`services/tycoon/*` · `hook/tycoon/*` · `LaserYieldCard`; test dışı, yorumsuz)
     içinde oran/tavan/eşik literali (`1500000` · `1_500_000` · `15000` · `12` · `0.01` · `MAX_OFFLINE` · `P1X_PER_HOUR`) 0;
     yeni dil anahtarları (`lfa.laser.yield.*` · `lfa.laser.info.yield*`) EN+TR'de rakam 0 (sayı yer tutucudan).
  N2 kaynak tek — `LaserYieldCard` hasadı `hook/tycoon` üzerinden okur, `LFA3Store` okumaz; servis iki ucu
     `apiClient.get('/v3/tycoon/overload/preview')` · `apiClient.post('/v3/tycoon/overload')` ile çağırır ve
     okunamadığında `{ tur: 'hata' }` döner (sıfır uydurmaz); kart OFFLINE rozetini (`sk.rozet.cevrimdisi`) çizer;
     `LFALaserScreen` kartı oyun alanından ÖNCE çizer (tek ekran, iki katman) ve yeni bilgi kartını taşır;
     iki uç Server sözleşme defterinde (`server-rotalar.json`) kayıtlı.
  N3 söz iOS'la aynı — EN `lfa.laser.yield.*` iOS `lfa.laser.*` (kök `kardes_kaynak("IOS")`) sözüyle bayt bayt
     (yer tutucu `%@` ↔ `{{x}}` ve iOS'taki tavan rakamı ↔ `{{hours}}` tek kural); EN `goalBody`/`overloadBody`
     "only from LFA Ultimate" eski iddiası 0 (sanal $ artık iki Server kaynağından: Ultimate + Laser Yield).
  N4 kutlama ve bağlama — hasat sesi (`fx.eylem('harvest'`) yalnız `claimed` dalında; claim başarısı
     `['wallet']`'ı tazeler; `canClaim` false → `SkOdulDuvari kaynak="lfa_laser"` + `SkHesapBaglaSheet`;
     403 `ACCOUNT_LINK_REQUIRED` bağlama sayfasını açar; yeni söz canlı dil (simulated/stale/bayat/demo 0).
  N5 RN-yerli yeni TR satırları (`onaysiz_340.BEKLENEN_340`) onaysız defterde tablo değeriyle bayt bayt.
     Onay 51 + 53: onaylı 17 satır `ONAY_340` çivisinde tablo değeriyle bayt bayt; onaylı satır deftere geri girerse 🔴.
  N6 (onay 51 A-2 · §B) `lfa.laser.*` TR'de İngilizce «offline» 0 (söz «çevrimdışı»); `storeBody` EN+TR eşya
     cümlesinde cihaz-kayıt iddiası (cihaz/device · korun/kept · saklan/saved) 0 ve cümle sunucuyu anar (KARAR 106/111).
iOS okunamazsa ⚪ ölçülemedi (yeşil değil).
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, kardes_kaynak, cogul_metinleri, cogul_yolu  # noqa: E402
from hex_yok import yorumsuz  # noqa: E402

AD = "laser_hasat"
SERVIS = "src/services/tycoon/tycoon.service.ts"
KANCA = "src/hook/tycoon/tycoon.hook.ts"
KART = "src/components/LFAGame/LaserYieldCard.tsx"
EKRAN = "src/screens/LFALaserScreen/index.tsx"
DUVAR = "src/sk/hesap/SkOdulDuvari.tsx"
SOZLESME = "src/services/__contract__/server-rotalar.json"
LOC = {"en": "src/localization/locales/en.json", "tr": "src/localization/locales/tr.json"}
DEFTER = "tools/i18n/onaysiz_tr.txt"
IOS_EN = "CryptoHighway/Localization/en.lproj/Localizable.strings"

SAYI_LITERAL = re.compile(r"(?<![\w.])(?:1_?500_?000|15_?000|12|0\.01)(?![\w.])|MAX_OFFLINE|P1X_PER_HOUR")
# RN anahtarı → iOS anahtarı (EN söz bayt bayt; yer tutucu ve tavan rakamı normalleşir)
IOS_ESI = {
    "lfa.laser.yield.title": "lfa.laser.yieldTitle",
    "lfa.laser.yield.claim": "lfa.laser.claim",
    "lfa.laser.yield.rate": "lfa.laser.rate",
    "lfa.laser.yield.statusReady": "lfa.laser.status.ready",
    "lfa.laser.yield.statusNone": "lfa.laser.status.none",
    # Birleşim 1022: iOS onay 52 D-4 (9e2b55c5) tavan cümlesini harvestBody'den çoğul lfa.laser.status.capped'e taşıdı (RN sözü aynı).
    "lfa.laser.yield.capped": "lfa.laser.status.capped",
    "lfa.laser.yield.offlineHours": "lfa.laser.offlineHours",
    "lfa.laser.yield.earned": "lfa.laser.p1xEarned",
}
YENI_ONEK = ("lfa.laser.yield.", "lfa.laser.info.yield")
CANLI_YASAK = re.compile(r"simulat|simülasyon|simüle|\bdemo\b|\bstale\b|bayat", re.I)
ESKI_ULTIMATE = re.compile(r"only from LFA Ultimate|only from the server's LFA Ultimate|yalnız sunucunun (?:ödediği )?LFA Ultimate", re.I)
# N6 (onay 51 A-2 · §B): Laser TR'de İngilizce «offline» 0; storeBody'de eşya cümlesi cihaz-kayıt iddiası taşımaz, sunucuyu anar.
OFFLINE_TR = re.compile(r"\boffline\b", re.I)
STORE_BODY = "lfa.laser.info.storeBody"
ESYA = re.compile(r"eşya|\bitems?\b", re.I)
CIHAZ_PERSIST = re.compile(r"cihaz|device|korun|saklan|\bkept\b|\bsaved\b|\bstored\b", re.I)
SUNUCU = re.compile(r"sunucu|\bserver\b", re.I)


def oku(yol):
    p = os.path.join(KOK, yol)
    if not os.path.isfile(p):
        return None
    with open(p, encoding="utf-8") as f:
        return f.read()


def satir(metin, idx):
    return metin.count("\n", 0, idx) + 1


def yapraklar(d, yol=""):
    if isinstance(d, dict):
        for k, v in d.items():
            yield from yapraklar(v, f"{yol}.{k}" if yol else k)
    elif isinstance(d, str):
        yield yol, d


def normal(s):
    s = re.sub(r"%@|%\d\$@|%d|%\d\$d|\{\{\w+\}\}", "§", s)  # %d: iOS çoğul (stringsdict) yer tutucusu
    return re.sub(r"\d+", "§", s)


kirmizi, olculemedi = [], []
kaynaklar = {}
for yol in (SERVIS, KANCA, KART):
    m = oku(yol)
    if m is None:
        kirmizi.append(f"N2 {yol} yok (VAKUM)")
    kaynaklar[yol] = yorumsuz(m or "")

# ── N1 ─────────────────────────────────────────────────────────────────────
# Yerleşim ölçüleri (ölçek çağrısı · stil anahtarı) oran/tavan değildir: aynı uzunlukta boşlukla örtülür (satır korunur).
OLCU = re.compile(r"\w*[Ss]cale\([^)]*\)|\b(?:borderRadius|border\w*Width|padding\w*|margin\w*|fontSize|gap|width|height|"
                  r"lineHeight|letterSpacing|min\w*|max\w*|boy|opacity)\s*[:=]\s*\{?[\d.]+")
for yol, kod in kaynaklar.items():
    kod = OLCU.sub(lambda m: " " * len(m.group(0)), kod)
    for m in SAYI_LITERAL.finditer(kod):
        kirmizi.append(f"N1 {yol}:{satir(kod, m.start())} oran/tavan/eşik literali «{m.group(0)}» (KARAR 112: sayı DTO'dan)")
tablolar = {d: dict(yapraklar(json.loads(oku(y)))) for d, y in LOC.items()}
yeni_say = 0
for dil, tablo in tablolar.items():
    for k, v in tablo.items():
        if k.startswith(YENI_ONEK):
            yeni_say += 1
            if re.search(r"\d", re.sub(r"\{\{\w+\}\}", "", v)):
                kirmizi.append(f"N1 {LOC[dil]} {k}: rakam (sayı yer tutucudan, DTO)")
            if CANLI_YASAK.search(v):
                kirmizi.append(f"N4 {LOC[dil]} {k}: canlı dil ihlali (KARAR 52)")
for k in list(IOS_ESI) + ["lfa.laser.yield.hours", "lfa.laser.info.yieldTitle", "lfa.laser.info.yieldBody"]:
    for dil, tablo in tablolar.items():
        if k not in tablo:
            kirmizi.append(f"N1 {LOC[dil]}: {k} yok (VAKUM)")

# ── N2 ─────────────────────────────────────────────────────────────────────
kart, kanca, servis = kaynaklar[KART], kaynaklar[KANCA], kaynaklar[SERVIS]
if not re.search(r"from '\.\./\.\./hook/tycoon/tycoon\.hook'", kart):
    kirmizi.append(f"N2 {KART}: hasat `hook/tycoon/tycoon.hook`tan okunmuyor (tek kaynak)")
if re.search(r"LFA3Store|useLFAGameStore", kart):
    kirmizi.append(f"N2 {KART}: LFA3Store okunuyor (yerel oyun hasada karışmaz, KARAR 112)")
if "apiClient.get('/v3/tycoon/overload/preview')" not in servis:
    kirmizi.append(f"N2 {SERVIS}: önizleme ucu `apiClient.get('/v3/tycoon/overload/preview')` yok")
if "apiClient.post('/v3/tycoon/overload')" not in servis:
    kirmizi.append(f"N2 {SERVIS}: hasat ucu `apiClient.post('/v3/tycoon/overload')` yok")
if not re.search(r"tur:\s*'hata'", servis):
    kirmizi.append(f"N2 {SERVIS}: okunamadı dalı `{{ tur: 'hata' }}` yok (okunamadı ≠ boş)")
if re.search(r"pendingAmount:\s*'0'|\?\?\s*'0'", servis):
    kirmizi.append(f"N2 {SERVIS}: eksik alan '0' ile dolduruluyor (okunamadı ≠ boş)")
if "sk.rozet.cevrimdisi" not in kart:
    kirmizi.append(f"N2 {KART}: OFFLINE rozeti (`sk.rozet.cevrimdisi`) yok")
ekran = yorumsuz(oku(EKRAN) or "")
_k = ekran.find("<LaserYieldCard")
_o = ekran.find("styles.gameArea")
if _k < 0 or _o < 0 or _k > _o:
    kirmizi.append(f"N2 {EKRAN}: LaserYieldCard oyun alanından önce çizilmiyor (tek ekran, iki katman)")
for a in ("lfa.laser.info.yieldTitle", "lfa.laser.info.yieldBody"):
    if f"'{a}'" not in ekran:
        kirmizi.append(f"N2 {EKRAN}: bilgi kartı {a} yok")
for a in ("TheCore", "HUD", "LaserOrbit", "ControlDeck", "FloatingText"):
    if f"<{a}" not in ekran:
        kirmizi.append(f"N2 {EKRAN}: yerel oyun parçası <{a}> yok (eksiltme)")
_sz = oku(SOZLESME) or ""
for anahtar in ("GET /v3/tycoon/overload/preview", "POST /v3/tycoon/overload"):
    if f'"key": "{anahtar}"' not in _sz:
        kirmizi.append(f"N2 {SOZLESME}: {anahtar} Server defterinde yok")

# ── N3 ─────────────────────────────────────────────────────────────────────
_ks = kardes_kaynak("IOS")
_r = subprocess.run(["git", "-C", _ks["kok"], "show", f"{_ks['ref']}:{IOS_EN}"], capture_output=True, text=True)
if _r.returncode != 0 or not _r.stdout:
    olculemedi.append(f"N3 iOS {IOS_EN} ({_ks['ref']}) okunamadı")
else:
    ios = dict(re.findall(r'^"([^"]+)"\s*=\s*"((?:[^"\\]|\\.)*)";', _r.stdout, re.M))
    _c = subprocess.run(["git", "-C", _ks["kok"], "show", f"{_ks['ref']}:{cogul_yolu(IOS_EN)}"], capture_output=True, text=True)
    ios.update(cogul_metinleri(_c.stdout if _c.returncode == 0 else ""))
    for rn, ik in IOS_ESI.items():
        if ik not in ios:
            kirmizi.append(f"N3 iOS {ik} yok ({_ks['ref']}) — iOS sözü değişti, yeniden ölç")
            continue
        en = tablolar["en"].get(rn)
        if en is None:
            continue
        if normal(en) != normal(ios[ik].replace('\\"', '"')):
            kirmizi.append(f"N3 {LOC['en']} {rn}: iOS {ik} sözüyle aynı değil (KARAR 112: kart EN sözü iOS rolü)")
for dil, tablo in tablolar.items():
    for k in ("lfa.laser.info.goalBody", "lfa.laser.info.overloadBody"):
        if ESKI_ULTIMATE.search(tablo.get(k, "")):
            kirmizi.append(f"N3 {LOC[dil]} {k}: 'yalnız LFA Ultimate' eski iddiası (Laser Yield de Server'dan öder)")

# ── N4 ─────────────────────────────────────────────────────────────────────
_h = [m.start() for m in re.finditer(r"fx\.eylem\('harvest'", kart + "\n" + kanca)]
if not _h:
    kirmizi.append("N4 hasat sesi `fx.eylem('harvest'` yok (iOS SFX .harvest)")
_tum = kart + "\n" + kanca
for i in _h:
    once = _tum[max(0, i - 240):i]
    if not re.search(r"\bclaimed\b", once):
        kirmizi.append(f"N4 hasat sesi `claimed` dalının dışında (KARAR 73: meyve hesaba geçmeden kutlama yok)")
if not re.search(r"invalidateQueries\(\{\s*queryKey:\s*\['wallet'\]\s*\}\)", kanca):
    kirmizi.append(f"N4 {KANCA}: claim sonrası `['wallet']` tazelenmiyor")
if '<SkOdulDuvari kaynak="lfa_laser"' not in kart:
    kirmizi.append(f"N4 {KART}: canClaim false → `SkOdulDuvari kaynak=\"lfa_laser\"` yok (KARAR 53/36)")
if "<SkHesapBaglaSheet" not in kart:
    kirmizi.append(f"N4 {KART}: KARAR 36 bağlama sayfası yok")
if not re.search(r"hesapBaglamaGerekli\([^)]*\)\)\s*\{\s*setBaglaAcik\(true\)", kart):
    kirmizi.append(f"N4 {KART}: 403 hasat cevabı bağlama sayfasını açmıyor (`hesapBaglamaGerekli(` → `setBaglaAcik(true)`)")
if not re.search(r"durum === 403 && h\.kod === 'ACCOUNT_LINK_REQUIRED'", servis):
    kirmizi.append(f"N4 {SERVIS}: `hesapBaglamaGerekli` 403 ACCOUNT_LINK_REQUIRED'ı tanımıyor")
if "'lfa_laser'" not in (oku(DUVAR) or ""):
    kirmizi.append(f"N4 {DUVAR}: kaynak 'lfa_laser' tipte yok")

# ── N5 ─────────────────────────────────────────────────────────────────────
# Onay 51 (DENETIM-TR-ONAY-51-RN-LASER-2026-10-15, başka göz): 13 ONAY satırı defterden ve BEKLENEN_338/340'tan çıktı; onaylı metin
# burada tablo değeriyle bayt bayt çivili (onay 43/45/47/48 kalıbı; loadoutBody Blok 338'in satırı, aynı okuma).
ONAY_340 = {
    "lfa.laser.info.loadoutBody":
        "3 eşya yuvası var — sunucudaki LFA yuvaların. LFA Classic de aynı yuvaları okur. Bir yuvaya dokun, LOADOUT listesi açılır: eşyaları orada kuşan ya da çıkar. Her eşyanın kendi cümlesi o listedeki kartında durur.",
    "lfa.laser.yield.title":
        "Laser Verimi",
    "lfa.laser.yield.claim":
        "LASER VERİMİNİ TOPLA",
    "lfa.laser.yield.rate":
        "SAATTE {{rate}}",
    "lfa.laser.yield.statusReady":
        "Sen yokken lazerin biriktirdiğini toplamak için dokun.",
    "lfa.laser.yield.statusNone":
        "Bekleyen bir şey yok. Lazer sen yokken dolar.",
    "lfa.laser.yield.capped":
        "Sen yokken lazerin ürettiği. {{hours}} saatte dolmayı bırakır.",
    "lfa.laser.yield.offlineHours":
        "ÇEVRİMDIŞI SAATLER",
    "lfa.laser.yield.earned":
        "$ KAZANILDI",
    "lfa.laser.yield.hours":
        "{{n}} sa",
    "lfa.laser.info.yieldTitle":
        "📡 Laser Verimi — Sunucu Hasadı",
    "lfa.laser.info.goalBody":
        "LFA Laser Game, lazer satın alarak otomatik kombo biriktirme ve dokunuş gücünü artırma üzerine kurulu gelişmiş bir idle dokunuş oyunudur. Kombo biriktir, lazer satın al, güçlen ve döngüyü OVERLOAD ile bitir. Bu oyun cihazında yereldir: sanal $ ödemez — sanal $ yalnız sunucudan gelir: LFA Ultimate ve üstteki Laser Verimi kartı.",
    "lfa.laser.info.overloadBody":
        "Alt paneldeki kırmızı \"OVERLOAD\" düğmesini 1,5 saniye basılı tut. Tüm oyun sıfırlanır — lazerler, kombo, her şey — ve yeni bir döngü başlar. Hiçbir ödeme yapılmaz: lazer oyunu yerel bir idle döngüsüdür, sanal $ yalnız sunucudan gelir: LFA Ultimate ve Laser Verimi.",
    # Onay 53 (DENETIM-TR-ONAY-53-2026-10-15, başka göz): onay 51'in 2 DÜZELT + §B 2 satırı ONAY → defterden çıktı, burada çivili.
    "lfa.laser.info.offlineBody":
        "Oyundan çıktığında CPS lazerlerinin otomatik kazancı devam eder. En fazla 8 saat çevrimdışı kazanç birikir. Uygulamayı açtığında çevrimdışı kombo otomatik olarak eklenir.",
    "lfa.laser.info.yieldBody":
        "Üstteki Laser Verimi kartı sunucunun hasadıdır: sen yokken kartta yazan oranla ve kartta yazan saate kadar dolar, topladığında cüzdanına sanal $ öder. Aşağıdaki lazer oyunu bu cihazda yaşar; çevrimdışı kombosu oyunun kendi sayımıdır.",
    "lfa.laser.info.storeBody":
        "Bu oyun bu cihazda saklanır — uygulama kapatılsa bile kombo ve lazerler korunur. Eşyaların sunucudaki LFA yuvalarındadır. Oyun LFA Mini ve LFA Classic'ten ayrıdır; ilerlemeleri bağımsızdır.",
    "lfa.laser.info.offlineTitle":
        "💾 Çevrimdışı Kazanç",
}
try:
    from onaysiz_340 import BEKLENEN_340  # noqa: E402
except ImportError:
    BEKLENEN_340 = None
    kirmizi.append("N5 tools/nobet/onaysiz_340.py yok")
defter = {}
for s in (oku(DEFTER) or "").splitlines():
    if s and not s.startswith("#"):
        a, d = s.split("\t", 1)
        defter[a] = json.loads(d)
for a in sorted(BEKLENEN_340 or ()):
    if a not in defter:
        kirmizi.append(f"N5 {DEFTER}: {a} yok (onay başka göz, KARAR 81 c)")
    elif defter[a] != tablolar["tr"].get(a):
        kirmizi.append(f"N5 {DEFTER}: {a} tablodaki TR ile bayt bayt değil")
for a in sorted(set(defter) & set(ONAY_340)):
    kirmizi.append(f"N5 {DEFTER}: {a} onaylı satır deftere geri girdi (onay 51/53 sonrası defter 338+340 boş)")
for k, beklenen in sorted(ONAY_340.items()):
    if tablolar["tr"].get(k) != beklenen:
        kirmizi.append(f"N5 {LOC['tr']} {k}: onay 51 metninden sapıyor (onaylı satır bayt bayt çivili)")

# ── N6 ─────────────────────────────────────────────────────────────────────
for k, v in sorted(tablolar["tr"].items()):
    if k.startswith("lfa.laser.") and OFFLINE_TR.search(v):
        kirmizi.append(f"N6 {LOC['tr']} {k}: «{OFFLINE_TR.search(v).group(0)}» (TR söz «çevrimdışı», KARAR 57/58; onay 51 A-2)")
for dil, tablo in tablolar.items():
    govde = tablo.get(STORE_BODY)
    if govde is None:
        kirmizi.append(f"N6 {LOC[dil]}: {STORE_BODY} yok (VAKUM)")
        continue
    esya_cumle = [c for c in re.split(r"(?<=[.!?])\s+", govde) if ESYA.search(c)]
    if not esya_cumle:
        kirmizi.append(f"N6 {LOC[dil]} {STORE_BODY}: eşyaların yeri yazmıyor (onay 51 §B: eşyalar sunucudaki LFA yuvalarında)")
    for c in esya_cumle:
        if CIHAZ_PERSIST.search(c):
            kirmizi.append(f"N6 {LOC[dil]} {STORE_BODY}: eşya cümlesinde cihaz-kayıt iddiası «{CIHAZ_PERSIST.search(c).group(0)}» "
                           f"(eşyalar Server'da, KARAR 106/111)")
        if not SUNUCU.search(c):
            kirmizi.append(f"N6 {LOC[dil]} {STORE_BODY}: eşya cümlesi sunucuyu anmıyor (KARAR 106)")

if kirmizi:
    for k in kirmizi:
        print(f"   {k}")
    bitir(KIRMIZI, f"{AD}: {len(kirmizi)} ihlal")
if olculemedi:
    for k in olculemedi:
        print(f"   {k}")
    bitir(OLCULEMEDI, f"{AD}: {len(olculemedi)} ölçülemedi")
bitir(YESIL, f"{AD}: oran/tavan literali 0 (3 dosya) · yeni dil {yeni_say} değer rakamsız · kaynak hook/tycoon · iki uç + sözleşme · "
      f"OFFLINE rozeti · kart oyundan önce · EN {len(IOS_ESI)} söz = iOS {_ks['ref']} · Ultimate-yalnız iddiası 0 · "
      f"kutlama claimed dalında · wallet tazelenir · ödül duvarı + bağlama · defter 340 {len(BEKLENEN_340 or ())} satır · "
      f"onay 51 çivi {len(ONAY_340)} · Laser TR «offline» 0 · storeBody eşya sunucuda (cihaz iddiası 0)")
