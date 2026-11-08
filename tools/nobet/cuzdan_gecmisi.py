#!/usr/bin/env python3
"""Cüzdan geçmişi — KARAR 115 S4 (RN Blok 364): `/sk/wallet` `activity[]` RN'de çözülür ve
CH Profile › Wallet ekranına M0 `frag.wallet` ACTIVITY bölümü (ⓘ `wallet.activity`) çizilir.

  H1 yüzey: `WalletScreen` ACTIVITY kartını çizer (`<SkCuzdanHareketleri />`), Item kartından
     SONRA (M0 sırası: son bölüm); kart dosyası kabuğa bakmadan listeyi çizer.
  H2 sözleşme add-only: `PaketCuzdani.activity?: CuzdanHareketi[]`; `cuzdanCoz` `v.activity`yi
     çözer, `v.balances` + `v.keysEarnable` aynen; `hareketCoz` dışa açık.
  H3 BİR istek: kart `ustBarOzeti`nin `SK_CUZDAN_ANAHTARI` + `skCuzdanOku`sunu okur; `cuzdan/`
     altında `apiClient` 0; üst çubuk aynı `skCuzdanOku`yu kullanır.
  H4 etiket = kaynağın adı: Server enum'unun (`EconomyMutationKind`) `ETKINLIK_DISI_TURLERI`
     dışındaki HER türü RN tablosunda EN+TR; iz türleri 0; EN↔TR aynı küme; `other` var;
     değer boş 0; SK türü dışında yetim anahtar 0. Server `kardes_kaynak('Server')`; okunamazsa ⚪.
  H5 dürüst hâl: kart `sk.m3.durum.offline|bos|soruluyor` anahtarlarını `skT` ile okur; `cuzdan/`
     altında "OFFLINE"/"NOT CONNECTED"/"simulated"/"stale" literali 0; ⓘ kimliği `wallet.activity`
     ve iki dilde katalog sayfası var; `$` literali yok (para `p1xMetni`).
  H6 KARAR 81 c: `src/sk/cuzdan/dil/tr.json`un onaysız satırları `tools/i18n/onaysiz_tr.txt`te
     `dosya:anahtar` biçiminde, tabloyla bayt bayt; defterdeki küme = `onaysiz_364.BEKLENEN_364`
     (onay satırı silerken kümeyi aynı commit'te küçültür).
     Ters kural (onay 67, DENETIM-TR-ONAY-67-RN-2026-10-16: 73/73 ONAY → defter 364 bölümü 0): defterde
     OLMAYAN her TR tablo satırı iOS `origin/sk-ios-gecmis-363` `tools/i18n/cuzdan_gecmisi_363_guard.py`
     `ONAY63` ∪ `ONAY64` çivisinde karşılığı olan ve ona BAYT BAYT eşit satırdır; çivisi yoksa (yeni söz,
     deftere yazılmadı) ya da çividen saparsa 🔴. Onaylı satır deftere/kümeye dönerse küme farkı 🔴. EN = H8.
  H7 web paritesi: `SK_WEB_DIR` (+ `SK_WEB_REF`, varsayılan `origin/w-laser-349`) verilmişse web
     `src/i18n/{en,tr}/account.json` `activity.kind.<tür>` ile ortak türlerde EN ve TR bayt bayt
     (KARAR 115 S2 ↔ S4 aynı söz); web kökü yoksa ⚪ (bakamadım ≠ yeşil).
  H8 iOS paritesi (orkestra, onay 63 §L L4): kaynak iOS 363 `SKUyanis.strings` `uyanis.cuzdan.hareket.<tür>`
     (+ `.diger`) ve `uyanis.cuzdan.kalem.*` — RN tablosu EN ve TR bayt bayt. Kök `SK_GECMIS_IOS_KOK` →
     `kardes_kaynak("IOS")` kökü; ref `SK_GECMIS_IOS_REF` → `origin/sk-ios-gecmis-363` (son uç; onay 63 §B
     bf672c34 ile EN+TR iOS'ta — 293dcad6'ya karşı açılan 4 satırlık geçici istisna KAPANDI, onay 64 L4).
     iOS okunamazsa ⚪. Ref varsayılanı Blok 432-R'den beri `origin/sk` (363 sk'de; 433 SEFER_KALIBRASYON sk'ye inince
     H8 onu da bayt bayt bakar).
  H10 ONAY 97 (Blok 432-R, KARAR 128 · Server 421 `SEFER_KALIBRASYON`; DENETIM-TR-ONAY-97-KALIB-2026-10-23): iOS 433
     etiketi RN'de iOS ikizi baytıyla — TR «Sefer kalibrasyonu» sha256[:12] f83249979990 · EN «Outbound calibration»
     6bca84a2f82e. Çivi `ONAY97`; tablo satırı yoksa, sapmışsa ya da çivinin kendi sha'sı tutmazsa 🔴. H6 ters kuralında
     onaylı çivi = ONAY63 ∪ ONAY64 ∪ ONAY97 (10-22 kuralı: iOS ikizi onaylı, deftere girmez).
  H9 iOS 363 hâl/rol hizası (onay 67 §L L2): (a) boş hâl DÖRT parça — `tray` glifi · `cuzdan.hareket.bos.baslik`
     (`satir`) · `cuzdan.hareket.bos` · kapı `cuzdan.hareket.bos.kapi` → `bilgiSayfasiAc` ⓘ `wallet.activity`;
     anahtarlar EN+TR iOS `uyanis.cuzdan.hareket.bos*` baytı (H8 de bakar), TR defterde (`BEKLENEN_364_L2`).
     (b) sebep ayrı: kart `sk.paket.hata.hesap` · `sk.m3.durum.kapali` (404; orkestra D-2, bağlama sözü değil) ·
     `sk.m3.durum.offline` okur, hâl makinesi `hataSebebi` taşır; söz RN kataloğunda iOS `Localizable` baytıyla
     (EN+TR). `uyanis.cuzdan.kapali` kartta 0. (c) başlık M0 `frag.wallet` ACTIVITY etiketi: rol `etiket` + soluk, ⓘ başlığı dil
     duyarlı büyütülünce iOS `uyanis.cuzdan.hareketler` ile bayt bayt; zaman rolü `etiket`.
"""
import hashlib
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, kardes_kaynak, cogul_metinleri, cogul_yolu  # noqa: E402
from onaysiz_364 import BEKLENEN_364, BEKLENEN_364_L2  # noqa: E402

AD = "cuzdan_gecmisi"
EKRAN = "src/screens/Profiles/WalletScreen/index.tsx"
SOZLESME = "src/sk/paket/sozlesme.ts"
USTBAR = "src/sk/kabuk/ustBarOzeti.ts"
HAREKET = "src/sk/cuzdan/hareket.ts"
KART = "src/sk/cuzdan/SkCuzdanHareketleri.tsx"
DIL = "src/sk/cuzdan/dil.ts"
EN = "src/sk/cuzdan/dil/en.json"
TR = "src/sk/cuzdan/dil/tr.json"
DEFTER = "tools/i18n/onaysiz_tr.txt"
KATALOG_EN = "src/sk/bilgi/icerik/wallet.icerik.json"
KATALOG_TR = "src/sk/bilgi/icerik-tr/wallet.icerik.tr.json"
TUR = "cuzdan.hareket.tur."
SERVER_ENUM = "src/features/memoryCore/economy.service.ts"
SERVER_FILTRE = "src/features/sk-cuzdan/cuzdan.service.ts"
WEB_REF_VARSAYILAN = "origin/w-laser-349"

kirmizi = []


def oku(yol):
    p = os.path.join(KOK, yol)
    if not os.path.exists(p):
        return None
    with open(p, encoding="utf-8") as f:
        return f.read()


def git_oku(kok, ref, yol):
    r = subprocess.run(["git", "-C", kok, "show", f"{ref}:{yol}"], capture_output=True)
    return r.stdout.decode("utf-8") if r.returncode == 0 else None


def yorumsuz(s):
    s = re.sub(r"/\*.*?\*/", "", s, flags=re.S)
    return re.sub(r"//[^\n]*", "", s)


def turler(kaynak, baslangic):
    i = kaynak.find(baslangic)
    if i < 0:
        return []
    govde = yorumsuz(kaynak[i:i + 16000])
    govde = govde[:govde.find(";")]
    return re.findall(r"'([A-Z_0-9]+)'", govde)


# ── H1 yüzey ────────────────────────────────────────────────────────────────
ekran = oku(EKRAN) or ""
if "<SkCuzdanHareketleri />" not in ekran:
    kirmizi.append(f"H1 {EKRAN}: ACTIVITY kartı `<SkCuzdanHareketleri />` çizilmiyor")
else:
    item = ekran.find("3d. Item")
    kart_ix = ekran.find("<SkCuzdanHareketleri />")
    if item < 0 or kart_ix < item:
        kirmizi.append(f"H1 {EKRAN}: ACTIVITY kartı Item kartından SONRA değil (M0 sırası: son bölüm)")
    if "from '../../../sk/cuzdan/SkCuzdanHareketleri'" not in ekran:
        kirmizi.append(f"H1 {EKRAN}: kart `sk/cuzdan/SkCuzdanHareketleri`ten içe aktarılmıyor")
kart = oku(KART)
if kart is None:
    kirmizi.append(f"H1 {KART} yok")
else:
    if 'testID="sk-cuzdan-hareketler"' not in kart:
        kirmizi.append(f"H1 {KART}: kart testID yok")
    if "useSkIcinde" not in kart or "'wallet.activity'" not in kart or "<SkBilgiDugmesi kimlik=" not in kart:
        kirmizi.append(f"H1 {KART}: ⓘ `wallet.activity` SK kabuğunda çizilmiyor (LfaCard emsali)")

# ── H2 sözleşme add-only ────────────────────────────────────────────────────
soz = oku(SOZLESME) or ""
if not re.search(r"export type PaketCuzdani = \{[^}]*activity\?: CuzdanHareketi\[\]", soz):
    kirmizi.append(f"H2 {SOZLESME}: `PaketCuzdani.activity?: CuzdanHareketi[]` yok")
coz = soz[soz.find("export const cuzdanCoz"):]
coz = coz[:coz.find("\n};") + 3] if "\n};" in coz else coz
for alan in ("v.activity", "v.balances", "v.keysEarnable"):
    if alan not in coz:
        kirmizi.append(f"H2 {SOZLESME}: `cuzdanCoz` `{alan}` okumuyor (add-only: eski alanlar kalır, activity eklenir)")
if "export const hareketCoz" not in soz:
    kirmizi.append(f"H2 {SOZLESME}: `hareketCoz` dışa açık değil")

# ── H3 BİR istek ────────────────────────────────────────────────────────────
hareket = oku(HAREKET) or ""
ustbar = oku(USTBAR) or ""
for capa in ("queryKey: [SK_CUZDAN_ANAHTARI, uid]", "queryFn: skCuzdanOku,", "staleTime: SK_CUZDAN_TAZELIK,"):
    if capa not in hareket:
        kirmizi.append(f"H3 {HAREKET}: `{capa}` yok (üst çubukla aynı anahtar · okuyucu · tazelik = BİR istek)")
if "export const skCuzdanOku" not in ustbar:
    kirmizi.append(f"H3 {USTBAR}: `skCuzdanOku` dışa açık değil")
elif "queryFn: skCuzdanOku" not in ustbar:
    kirmizi.append(f"H3 {USTBAR}: üst çubuk `skCuzdanOku` ile okumuyor")
for yol in (HAREKET, KART, DIL):
    m = yorumsuz(oku(yol) or "")
    if re.search(r"apiClient\s*\.|services/apiClient", m):
        kirmizi.append(f"H3 {yol}: `apiClient` doğrudan (ikinci istek yolu)")

# ── H4 etiket = kaynağın adı ────────────────────────────────────────────────
en_m, tr_m = oku(EN), oku(TR)
if en_m is None or tr_m is None:
    kirmizi.append(f"H4 {EN} / {TR} yok")
    en, tr = {}, {}
else:
    en, tr = json.loads(en_m), json.loads(tr_m)
    if set(en) != set(tr):
        kirmizi.append(f"H4 EN↔TR anahtar kümesi farklı: {sorted(set(en) ^ set(tr))}")
    for d, yol in ((en, EN), (tr, TR)):
        for k, v in d.items():
            if not isinstance(v, str) or not v.strip():
                kirmizi.append(f"H4 {yol}: {k} boş")
    if TUR + "other" not in en:
        kirmizi.append(f"H4 {EN}: `{TUR}other` (bilinmeyen tür) yok")
server = kardes_kaynak("Server")
enum_k = git_oku(server["kok"], server["ref"], SERVER_ENUM)
filtre_k = git_oku(server["kok"], server["ref"], SERVER_FILTRE)
server_olculdu = enum_k is not None and filtre_k is not None
if server_olculdu:
    ENUM = [t for t in turler(enum_k, "export type EconomyMutationKind =") if t not in ("GAMEPLAY", "SYSTEM")]
    DISI = turler(filtre_k, "export const ETKINLIK_DISI_TURLERI")
    if len(ENUM) < 60 or not DISI:
        kirmizi.append(f"H4 Server {server['ref']}: enum {len(ENUM)} · iz listesi {len(DISI)} — ayrıştırma şüpheli")
    gorunur = [t for t in ENUM if t not in DISI]
    eksik = [t for t in gorunur if TUR + t not in en or TUR + t not in tr]
    if eksik:
        kirmizi.append(f"H4 görünür tür etiketsiz ({len(eksik)}): {' '.join(eksik)}")
    fazla = [t for t in DISI if TUR + t in en or TUR + t in tr]
    if fazla:
        kirmizi.append(f"H4 iz türü etiketli (satır olmaz, etiket ölü): {' '.join(fazla)}")
    yetim = [k[len(TUR):] for k in en if k.startswith(TUR) and k[len(TUR):] != "other" and k[len(TUR):] not in ENUM]
    if yetim:
        kirmizi.append(f"H4 Server enum'unda olmayan tür etiketli: {' '.join(yetim)}")

# ── H5 dürüst hâl ───────────────────────────────────────────────────────────
if kart is not None:
    for anahtar in ("sk.m3.durum.offline", "sk.m3.durum.soruluyor", "sk.paket.hata.hesap", "sk.m3.durum.kapali"):
        if anahtar not in yorumsuz(kart) and anahtar not in yorumsuz(hareket):  # yorumdaki anma sayılmaz (K41)
            kirmizi.append(f"H5 kart `{anahtar}` anahtarını okumuyor")
    if "skT(" not in kart:
        kirmizi.append(f"H5 {KART}: durum metni `skT` kapısından geçmiyor")
for yol in (HAREKET, KART, DIL):
    m = yorumsuz(oku(yol) or "")
    if yol == KART:  # `DURUM_METNI` tablosu `skT(anahtar, yedek)` yedeğidir (SkBosKok emsali); mantıkta literal 0
        m = re.sub(r"const DURUM_METNI[^;]*;", "", m, flags=re.S)
    for literal in ("OFFLINE", "NOT CONNECTED", "simulated", "stale", "bayat"):
        if re.search(r"['\"`][^'\"`\n]*" + re.escape(literal), m):
            kirmizi.append(f"H5 {yol}: `{literal}` literali (hâl sözü katalogdan gelir)")
    if re.search(r"['\"]\$['\"]|['\"]\$\{", m):
        kirmizi.append(f"H5 {yol}: `$` literali (para `p1xMetni`)")
for yol, dil in ((KATALOG_EN, "en"), (KATALOG_TR, "tr")):
    k = oku(yol)
    sayfa = json.loads(k).get("sayfalar", {}).get("wallet.activity") if k else None
    if not sayfa or not sayfa.get("baslik"):
        kirmizi.append(f"H5 {yol}: ⓘ `wallet.activity` sayfası ({dil}) yok")

# ── H6 KARAR 81 c defter ────────────────────────────────────────────────────
defter = {}
for s in (oku(DEFTER) or "").splitlines():
    if s and not s.startswith("#"):
        a, d = s.split("\t", 1)
        defter[a] = json.loads(d)
onek = TR + ":"
bizim = {a: v for a, v in defter.items() if a.startswith(onek)}
for a, v in bizim.items():
    if tr.get(a[len(onek):]) != v:
        kirmizi.append(f"H6 {DEFTER}: {a} tablodaki TR ile bayt bayt değil")
BEKLENEN_KUME = BEKLENEN_364 | BEKLENEN_364_L2
if set(bizim) != set(BEKLENEN_KUME):
    kirmizi.append(f"H6 {DEFTER}: Blok 364 kümesi BEKLENEN_364 ∪ BEKLENEN_364_L2'den farklı ({', '.join(sorted(set(bizim) ^ set(BEKLENEN_KUME)))})")
for a in BEKLENEN_KUME:
    if not a.startswith(onek) or a[len(onek):] not in tr:
        kirmizi.append(f"H6 BEKLENEN_364 anahtarı tabloda yok: {a}")

# ── H7 web paritesi ─────────────────────────────────────────────────────────
web_kok = os.environ.get("SK_WEB_DIR")
web_ref = os.environ.get("SK_WEB_REF") or WEB_REF_VARSAYILAN
web_olculdu = False
ortak_sayisi = 0
if web_kok:
    web_kok = os.path.normpath(os.path.join(KOK, web_kok))
    w_en = git_oku(web_kok, web_ref, "src/i18n/en/account.json")
    w_tr = git_oku(web_kok, web_ref, "src/i18n/tr/account.json")
    if w_en and w_tr:
        web_olculdu = True
        w_en, w_tr = json.loads(w_en), json.loads(w_tr)
        for k in sorted(en):
            if not k.startswith(TUR):
                continue
            t = k[len(TUR):]
            wk = f"activity.kind.{t}"
            if wk in w_en:
                ortak_sayisi += 1
                if w_en[wk] != en[k]:
                    kirmizi.append(f"H7 web {web_ref} EN `{wk}` {w_en[wk]!r} ≠ RN {en[k]!r}")
                if wk in w_tr and w_tr[wk] != tr.get(k):
                    kirmizi.append(f"H7 web {web_ref} TR `{wk}` {w_tr[wk]!r} ≠ RN {tr.get(k)!r}")

# ── H8 iOS paritesi ─────────────────────────────────────────────────────────
IOS_STRINGS = "CryptoHighway/Localization/{dil}.lproj/SKUyanis.strings"
KALEM_IOS = {"gold": "cuzdan.hareket.gold", "h2o": "cuzdan.hareket.kalem.H2O", "copy": "cuzdan.hareket.kalem.REFINEMENT_COPY_SCROLL",
             "boost": "cuzdan.hareket.kalem.REFINEMENT_BOOST_SCROLL", "klavye": "cuzdan.hareket.kalem.SK_KEYBOARD",
             "master": "cuzdan.hareket.kalem.SK_MASTER", "kozmetik": "cuzdan.hareket.kalem.SK_COSMETIC", "diger": "cuzdan.hareket.kalem.other"}
HAREKET_IOS_EK = {"bos.baslik": "cuzdan.hareket.bos.baslik", "bos": "cuzdan.hareket.bos", "bos.kapi": "cuzdan.hareket.bos.kapi"}
_ios_kok = os.environ.get("SK_GECMIS_IOS_KOK")
ios_kok = os.path.normpath(os.path.join(KOK, _ios_kok)) if _ios_kok else kardes_kaynak("IOS")["kok"]
# Blok 433-R: varsayılan filo kuralından (`kardes_kaynak`, ref yoksa origin/sk); önce sabit literal (kardes_ref K1).
ios_ref = os.environ.get("SK_GECMIS_IOS_REF") or kardes_kaynak("IOS")["ref"]
ios_olculdu = False
ios_sayi = 0
def _strings(metin):
    """`"uyanis.cuzdan.<grup>.<anahtar>" = "<değer>";` satırları → {(grup, anahtar): değer}."""
    desen = r'^"uyanis\.cuzdan\.(hareket|kalem)\.([^"]+)" = "((?:[^"\\]|\\.)*)";'
    return {(g, k): v for g, k, v in re.findall(desen, metin, re.M)}


def _ios_tablo(dil):
    """`.strings` + çoğul tablo (`.stringsdict`, `cogul_metinleri`; cogul_okuyucu C1): iOS bir anahtarı
    çoğula taşırsa da H8 onu görür. `.strings` okunamazsa None (ölçülemedi)."""
    yol = IOS_STRINGS.format(dil=dil)
    duz = git_oku(ios_kok, ios_ref, yol)
    if not duz:
        return None
    tablo = _strings(duz)
    for anahtar, v in cogul_metinleri(git_oku(ios_kok, ios_ref, cogul_yolu(yol)) or "").items():
        m = re.match(r"^uyanis\.cuzdan\.(hareket|kalem)\.(.+)$", anahtar)
        if m:
            tablo[(m.group(1), m.group(2))] = v
    return tablo


ios_en = _ios_tablo("en")
ios_tr = _ios_tablo("tr")
if ios_en and ios_tr:
    ios_olculdu = True
    for dil, kaynak, rn_t in (("en", ios_en, en), ("tr", ios_tr, tr)):
        for (grup, k), v in kaynak.items():
            if grup == "hareket" and k in HAREKET_IOS_EK:
                rk = HAREKET_IOS_EK[k]
            elif grup == "hareket":
                if not (re.match(r"^[A-Z_0-9]+$", k) or k == "diger"):
                    continue
                rk = TUR + ("other" if k == "diger" else k)
            else:
                if k not in KALEM_IOS:
                    continue
                rk = KALEM_IOS[k]
            ios_sayi += 1
            r = rn_t.get(rk)
            if r != v:
                kirmizi.append(f"H8 iOS {ios_ref} {dil} `{k}` {v!r} ≠ RN {r!r}")

# ── H10 ONAY 97 (Blok 432-R) ─────────────────────────────────────────────────
# iOS anahtarı → (EN, TR); sha256[:12] onay 97 belgesinden (EN 6bca84a2f82e · TR f83249979990).
ONAY97: dict[str, tuple[str, str]] = {
    "uyanis.cuzdan.hareket.SEFER_KALIBRASYON": ("Outbound calibration", "Sefer kalibrasyonu"),
}
ONAY97_SHA = {"uyanis.cuzdan.hareket.SEFER_KALIBRASYON": ("6bca84a2f82e", "f83249979990")}
for _a, (_en, _tr) in ONAY97.items():
    _rk = TUR + _a.rsplit(".", 1)[1]
    if tuple(hashlib.sha256(s.encode()).hexdigest()[:12] for s in (_en, _tr)) != ONAY97_SHA.get(_a):
        kirmizi.append(f"H10 ONAY97 çivisi kendi sha'sını tutmuyor: {_a}")
    for _dil, _t, _v in (("en", en, _en), ("tr", tr, _tr)):
        if _t.get(_rk) != _v:
            kirmizi.append(f"H10 onay 97 {_dil} `{_rk}` = {_t.get(_rk)!r} ≠ iOS ikizi {_v!r}")

# ── H6 ters kural: defter dışındaki TR = iOS onaylı çivi (ONAY63 ∪ ONAY64) ────────
IOS_CIVI = "tools/i18n/cuzdan_gecmisi_363_guard.py"
RN_IOS_ANAHTAR = {v: f"uyanis.cuzdan.kalem.{k}" for k, v in KALEM_IOS.items()}
RN_IOS_ANAHTAR[TUR + "other"] = "uyanis.cuzdan.hareket.diger"
RN_IOS_ANAHTAR.update({v: f"uyanis.cuzdan.hareket.{k}" for k, v in HAREKET_IOS_EK.items()})


def _civi(metin, ad):
    """`AD: dict[str, str] = { "anahtar": "değer", ... }` bloğu → dict (Python dize sözdizimi)."""
    m = re.search(r"^" + ad + r": dict\[str, str\] = \{\n(.*?)\n\}", metin or "", re.M | re.S)
    if not m:
        return None
    return {a: json.loads(f'"{d}"') for a, d in re.findall(r'^\s*"([^"]+)": "((?:[^"\\]|\\.)*)",\s*(?:#.*)?$', m.group(1), re.M)}  # RN X75: iOS satırı sonda yorum taşıyabilir (onay 256)


civi_metin = git_oku(ios_kok, ios_ref, IOS_CIVI) if ios_olculdu else None
onay63, onay64 = _civi(civi_metin, "ONAY63"), _civi(civi_metin, "ONAY64")
civi_olculdu = bool(onay63) and bool(onay64)
civi_sayi = 0
if ios_olculdu and not civi_olculdu:
    kirmizi.append(f"H6 iOS {ios_ref} {IOS_CIVI}: `ONAY63`/`ONAY64` çivisi ayrıştırılamadı (ters kural ölçülemez)")
elif civi_olculdu:
    if len(onay63) < 74 or len(onay64) < 4:
        kirmizi.append(f"H6 iOS {ios_ref} çivi vakumu: ONAY63 {len(onay63)} < 74 · ONAY64 {len(onay64)} < 4 — ayrıştırma şüpheli")
    onayli = {**onay63, **onay64, **{a: tr_v for a, (_, tr_v) in ONAY97.items()}}
    for k, v in sorted(tr.items()):
        defterde = f"{onek}{k}" in defter  # onay bekleyen satır: yukarıdaki defter kuralı bayt bayt bakar
        ia = RN_IOS_ANAHTAR.get(k) or ("uyanis.cuzdan.hareket." + k[len(TUR):] if k.startswith(TUR) else None)
        if ia is None or ia not in onayli:
            if not defterde:
                kirmizi.append(f"H6 {TR}: {k} «{v}» deftere yazılmadı ve iOS onaylı çivisi yok (yeni söz → defter + onay, KARAR 81 c)")
            continue
        civi_sayi += 1
        if v != onayli[ia]:
            kirmizi.append(f"H6 {TR}: {k} «{v}» ≠ iOS onaylı çivi {ia} «{onayli[ia]}» (onay 63/64 bayt bayt)")

# ── H9 iOS 363 hâl/rol hizası (onay 67 §L L2) ────────────────────────────────
DIL_PAKET = "src/sk/paket/dil/{dil}.json"
DIL_KABUK = "src/sk/kabuk/dil/{dil}.json"
IOS_LOCALIZABLE = "CryptoHighway/Localization/{dil}.lproj/Localizable.strings"


def _tr_buyuk(metin, dil):
    """`harf/Metin` dil duyarlı büyük harf (TR: i → İ, ı → I)."""
    return (metin.replace("i", "İ").replace("ı", "I") if dil == "tr" else metin).upper()


if kart is not None:
    k9 = yorumsuz(kart)
    if not re.search(r'testID="sk-cuzdan-hareket-baslik" rol="etiket" renk=\{renk\.soluk\}', k9):
        kirmizi.append(f"H9 {KART}: başlık M0 ACTIVITY etiketi değil (rol `etiket` + soluk; iOS `.etiket` «HAREKETLER»)")
    if not re.search(r'testID="sk-cuzdan-hareket-zaman" rol="etiket"', k9):
        kirmizi.append(f"H9 {KART}: zaman rolü `etiket` değil (iOS `.etiket`, ikincil ton yok)")
    for parca in ('ad="tray"', "cT('cuzdan.hareket.bos.baslik')", "cT('cuzdan.hareket.bos')", "cT('cuzdan.hareket.bos.kapi')",
                  "bilgiSayfasiAc({ kimlik: BILGI_KIMLIGI"):
        if parca not in k9:
            kirmizi.append(f"H9 {KART}: boş hâlin dört parçasından `{parca}` yok (iOS `emptyState`: glif · başlık · sebep · kapı → ⓘ)")
    for hal, desen in (("soruluyor", r"soruluyor: \(\) => skT\('sk\.m3\.durum\.soruluyor'"),
                       ("offline", r"offline: \(\) => skT\('sk\.m3\.durum\.offline'"),
                       ("hesap", r"hesap: \(\) => paketT\('sk\.paket\.hata\.hesap'"),
                       ("kapali", r"kapali: \(\) => skT\('sk\.m3\.durum\.kapali'")):
        if not re.search(desen, k9):
            kirmizi.append(f"H9 {KART}: `{hal}` hâli kendi sözünü okumuyor (iOS: hesap `sk.paket.hata.hesap` · 404 `sk.m3.durum.kapali` · OFFLINE `sk.m3.durum.offline`)")
    if "uyanis.cuzdan.kapali" in k9:
        kirmizi.append(f"H9 {KART}: 404 bağlama sözü `uyanis.cuzdan.kapali` (orkestra D-2: `sk.m3.durum.kapali`)")
    if "sk.m3.durum.bos" in k9:
        kirmizi.append(f"H9 {KART}: boş hâl tek satır `sk.m3.durum.bos` (iOS dört parça)")
if "export const hataSebebi" not in hareket or "hataSebebi(hata)" not in hareket:
    kirmizi.append(f"H9 {HAREKET}: hata sebebi ayrılmıyor (`hataSebebi`: hesap · kapali · offline; iOS `SKCuzdanHatasi.sinifla`)")
h9_sayi = 0
if ios_olculdu:
    for dil in ("en", "tr"):
        ios_u = {k: v for k, v in re.findall(r'^"([^"]+)" = "((?:[^"\\]|\\.)*)";', git_oku(ios_kok, ios_ref, IOS_STRINGS.format(dil=dil)) or "", re.M)}
        ios_l = {k: v for k, v in re.findall(r'^"(sk\.paket\.hata\.hesap|sk\.m3\.durum\.[a-z]+)" = "((?:[^"\\]|\\.)*)";',
                                             git_oku(ios_kok, ios_ref, IOS_LOCALIZABLE.format(dil=dil)) or "", re.M)}
        rn_p = json.loads(oku(DIL_PAKET.format(dil=dil)) or "{}")
        rn_k = json.loads(oku(DIL_KABUK.format(dil=dil)) or "{}")
        kat = json.loads(oku(KATALOG_EN if dil == "en" else KATALOG_TR) or "{}").get("sayfalar", {}).get("wallet.activity", {})
        ciftler = (
            ("sk.paket.hata.hesap", rn_p.get("sk.paket.hata.hesap"), ios_l.get("sk.paket.hata.hesap")),
            ("sk.m3.durum.kapali", rn_k.get("sk.m3.durum.kapali"), ios_l.get("sk.m3.durum.kapali")),
            ("başlık (ⓘ büyük harf) ↔ uyanis.cuzdan.hareketler", _tr_buyuk(kat.get("baslik", ""), dil), ios_u.get("uyanis.cuzdan.hareketler")),
        )
        for ad, rn_v, ios_v in ciftler:
            h9_sayi += 1
            if ios_v is None or rn_v != ios_v:
                kirmizi.append(f"H9 {dil} {ad}: RN {rn_v!r} ≠ iOS {ios_ref} {ios_v!r}")

if kirmizi:
    for k in kirmizi:
        print(f"   {k}")
    bitir(KIRMIZI, f"{AD}: {len(kirmizi)} ihlal")
if not ios_olculdu:
    bitir(OLCULEMEDI, f"{AD}: iOS kaynağı okunamadı ({ios_kok} @ {ios_ref}) — etiket paritesi ölçülemedi")
if not server_olculdu:
    bitir(OLCULEMEDI, f"{AD}: Server kaynağı okunamadı ({server['kok']} @ {server['ref']}) — etiket kapsamı ölçülemedi")
if not web_olculdu:
    bitir(OLCULEMEDI, f"{AD}: web kökü yok (`SK_WEB_DIR` @ {web_ref}) — etiket paritesi ölçülemedi; yüzey/sözleşme/Server kapsamı 🟢")
bitir(YESIL, f"{AD}: ACTIVITY kartı Item'dan sonra · activity add-only · BİR istek · Server {server['ref']} görünür türlerin hepsi EN+TR · defter {len(bizim)} satır bayt bayt · ters kural {civi_sayi} satır = iOS ONAY63+64 çivisi · H9 boş hâl 4 parça + sebep 3 + rol, iOS {h9_sayi} söz bayt bayt · iOS {ios_ref} {ios_sayi} satır EN+TR bayt bayt · web {web_ref} ortak {ortak_sayisi} tür aynı söz")
