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
     iOS okunamazsa ⚪.
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, kardes_kaynak, cogul_metinleri, cogul_yolu  # noqa: E402
from onaysiz_364 import BEKLENEN_364  # noqa: E402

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
    for anahtar in ("sk.m3.durum.offline", "sk.m3.durum.bos", "sk.m3.durum.soruluyor"):
        if anahtar not in kart and anahtar not in hareket:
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
if set(bizim) != set(BEKLENEN_364):
    kirmizi.append(f"H6 {DEFTER}: Blok 364 kümesi BEKLENEN_364'ten farklı ({', '.join(sorted(set(bizim) ^ set(BEKLENEN_364)))})")
for a in BEKLENEN_364:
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
IOS_REF_VARSAYILAN = "origin/sk-ios-gecmis-363"
IOS_STRINGS = "CryptoHighway/Localization/{dil}.lproj/SKUyanis.strings"
KALEM_IOS = {"gold": "cuzdan.hareket.gold", "h2o": "cuzdan.hareket.kalem.H2O", "copy": "cuzdan.hareket.kalem.REFINEMENT_COPY_SCROLL",
             "boost": "cuzdan.hareket.kalem.REFINEMENT_BOOST_SCROLL", "klavye": "cuzdan.hareket.kalem.SK_KEYBOARD",
             "master": "cuzdan.hareket.kalem.SK_MASTER", "kozmetik": "cuzdan.hareket.kalem.SK_COSMETIC", "diger": "cuzdan.hareket.kalem.other"}
_ios_kok = os.environ.get("SK_GECMIS_IOS_KOK")
ios_kok = os.path.normpath(os.path.join(KOK, _ios_kok)) if _ios_kok else kardes_kaynak("IOS")["kok"]
ios_ref = os.environ.get("SK_GECMIS_IOS_REF") or IOS_REF_VARSAYILAN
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
            if grup == "hareket":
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

# ── H6 ters kural: defter dışındaki TR = iOS onaylı çivi (ONAY63 ∪ ONAY64) ────────
IOS_CIVI = "tools/i18n/cuzdan_gecmisi_363_guard.py"
RN_IOS_ANAHTAR = {v: f"uyanis.cuzdan.kalem.{k}" for k, v in KALEM_IOS.items()}
RN_IOS_ANAHTAR[TUR + "other"] = "uyanis.cuzdan.hareket.diger"


def _civi(metin, ad):
    """`AD: dict[str, str] = { "anahtar": "değer", ... }` bloğu → dict (Python dize sözdizimi)."""
    m = re.search(r"^" + ad + r": dict\[str, str\] = \{\n(.*?)\n\}", metin or "", re.M | re.S)
    if not m:
        return None
    return {a: json.loads(f'"{d}"') for a, d in re.findall(r'^\s*"([^"]+)": "((?:[^"\\]|\\.)*)",\s*$', m.group(1), re.M)}


civi_metin = git_oku(ios_kok, ios_ref, IOS_CIVI) if ios_olculdu else None
onay63, onay64 = _civi(civi_metin, "ONAY63"), _civi(civi_metin, "ONAY64")
civi_olculdu = bool(onay63) and bool(onay64)
civi_sayi = 0
if ios_olculdu and not civi_olculdu:
    kirmizi.append(f"H6 iOS {ios_ref} {IOS_CIVI}: `ONAY63`/`ONAY64` çivisi ayrıştırılamadı (ters kural ölçülemez)")
elif civi_olculdu:
    if len(onay63) < 74 or len(onay64) < 4:
        kirmizi.append(f"H6 iOS {ios_ref} çivi vakumu: ONAY63 {len(onay63)} < 74 · ONAY64 {len(onay64)} < 4 — ayrıştırma şüpheli")
    onayli = {**onay63, **onay64}
    for k, v in sorted(tr.items()):
        if f"{onek}{k}" in defter:
            continue  # onay bekleyen satır: yukarıdaki defter kuralı bayt bayt bakar
        ia = RN_IOS_ANAHTAR.get(k) or ("uyanis.cuzdan.hareket." + k[len(TUR):] if k.startswith(TUR) else None)
        if ia is None or ia not in onayli:
            kirmizi.append(f"H6 {TR}: {k} «{v}» deftere yazılmadı ve iOS onaylı çivisi yok (yeni söz → defter + onay, KARAR 81 c)")
            continue
        civi_sayi += 1
        if v != onayli[ia]:
            kirmizi.append(f"H6 {TR}: {k} «{v}» ≠ iOS onaylı çivi {ia} «{onayli[ia]}» (onay 63/64 bayt bayt)")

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
bitir(YESIL, f"{AD}: ACTIVITY kartı Item'dan sonra · activity add-only · BİR istek · Server {server['ref']} görünür türlerin hepsi EN+TR · defter {len(bizim)} satır bayt bayt · ters kural {civi_sayi} satır = iOS ONAY63+64 çivisi · iOS {ios_ref} {ios_sayi} satır EN+TR bayt bayt · web {web_ref} ortak {ortak_sayisi} tür aynı söz")
