#!/usr/bin/env python3
"""LFA Classic kataloğu Server'dan (KARAR 106 · Mimari 298 `RN-CLASSIC-KATALOG-MIMARI-NOTU` §6 8 · RN Blok 299).

RN Classic LFA kataloğu 1.3'ten devralınmış yerel bir uydurmaydı: Server'da hiç var olmamış
kodlar (`ITM_104` · `CPS_MASTER` · `MUGETSU_MASTER`) "sahip değilsin" diye çiziliyor, oyuncunun
gerçekten sahip olduğu Master'lar listede görünmüyordu. Katalog artık Server'ın üç ucundan
kurulur (`GET /refinement/blueprints` · `…/items/{game,equipped}/lfa` · `…/items/harita`),
saf modül `src/sk/lfa/klasikKatalog.ts`. Yerel `LFA_ITEMS`/`BLUEPRINTS`/`calcLFAItemStats`
ve hayalet `ITEM_CODES` girdileri SİLİNMEZ (silme Reader): `@deprecated`, okuyucu 0.

Ölçülen (dosya:satır + kural adı; değer basılmaz):
  N1 hayalet kod 0 — `src/**/*.ts(x)` (test dışı, yorumsuz; `constants/items.ts` yetim defteri
     hariç) `ITM_10[1-7]` · `CPS_MASTER` · `MUGETSU_MASTER` 0; `constants/items.ts`in yetim
     adları (`YETIM_SEMBOL`) `src`te (testler dahil) okuyucu 0 ve her biri `@deprecated` taşır.
  N2 yerel formül 0 — aynı kapsamda yerel stat adları (`cpsMaxLimit` · `mugetsuMultiplier` ·
     `cpsPerTrigger` · `triggerEveryNClicks`) ve `standardScaling|paragonScaling: <sayı>`
     literali 0 (formül Server blueprint'inden, `utils/refinementUtils.calculateItemStats`).
  N3 kozmetik harita (`KLASIK_SUS` ikon/renk) anahtarları ⊆ Server `ITEM_BLUEPRINTS`
     anahtarları; `ATES_KODU` ve `CARPAN_STATLARI` Server'da var (stat adı baseStats'ta).
  N4 stat etiketi yalnız `blueprint.translationKey`ten — katalog + iki ekranda literal
     `item_stats.` 0; yerel kataloğun yetim dil anahtarları (`YETIM_DIL`, silme Reader) EN+TR
     katalogda durur ve `constants/items.ts` dışında hiçbir `src` dosyası okumaz.
  N5 ad üretimi 0 — `klasikKatalog.ts`te harf oyunu (`split(` · `toUpperCase` · `charAt` …) 0;
     ad `esyaAdi(` (`name ?? itemCode`, KARAR 105) ile.
  N6 jest vektörü = Server kaynağı — `src/sk/lfa/__tests__/__vektor__/sunucu-katalog.json`
     `blueprints` = `item.blueprint.ts` · `katalog` = `seed/start.ts › seedMasterItems` ·
     `lfaDusus` = `kanal-haritasi.ts › KANAL_DEFTERI.LFA_DROP` (bayat vektör = kırmızı;
     `--uret` yeniden yazar).
  N7 önkoşul Server Blok 300 — `getUserGameItems` DTO'su satırın `level`ini taşır
     (KARAR 106 K2); yoksa sahip-kuşanılmamış kart seviyesiz kalır.
  N8 tüketiciler — `LFAScreen` · `LfaEquipmentScreen` · `SlashFX` kataloğu/kozmetiği
     `sk/lfa/klasikKatalog`tan okur; harita ucu (`/items/harita`) istemcide çağrılır.
  N9 rozet pasif adı (orkestra ek, Server Blok 304 `activeBadge.passiveName`; KARAR 105) —
     `AktifRozet.passiveName` tipte; `rozetPasif.pasifAdi` önce `passiveName`, sonra sunucu adı;
     pasif satırı · uyku toast'ı · LFA Badge · Activity rozet kartı `pasifAdi(` ile okur; sabit
     ad «Ultimate Master Paragon» ürün kodunda 0 ve `lfa.equipment.defaultBadgeName` okuyucusuz
     (yetim, silme Reader); Server `getBadgeStatus` `passiveName` taşır (önkoşul Blok 304).
  N10 bilgi kartı gövdeleri Server künyesiyle hizalı (K3 · RN Blok 309; onay 30 D-3/D-4; KARAR 57/105/106) —
     Server `kunye/kunye.katalog.ts › DAL_KAYDI` APS/FIRE/OMEGATSU şablonları beklenen çapada (değişirse
     🔴 = yeniden ölç); RN `lfa.classic.info.{cpsMasterBody,fireBody,mugetsuBody}` EN+TR künyenin iddiasını
     taşır (APS kadar bonus · tavan = seviye · on APS bir yığın · seviye kadar katlar, en az 1x); TR gövdelerde
     "limit" 0 (stat rolü tek söz «tavan»); `lfa.mini.info.cpsBody` eşyayı tam adla («Fire Master») anar.
  N11 künye ucu (K4 · RN Blok 314; KARAR 109) — Classic kartın stat cümlesi Server `GET /users/:id/items/kunye/lfa`
     ucundan (`cumle` + `deger` + `hal`): `klasikKatalog.ts` yerel stat hesabı (`calculateItemStats` · `refinementUtils`)
     içe aktarmaz; uç kodda çağrılır; Server rotası var (önkoşul Server 313); RN `ItemStatBlueprint.minStats` +
     `calculateItemStats` tabanı uygular (Reforge OMEGATSU L0 = 1, gösterim = motor); jest vektörü künye şablonlarını
     (`DAL_KAYDI` LFA dalları) Server'dan taşır.
Server kökü: `SK_SUNUCU_KOK` (çalışma ağacı) → yoksa filo `kardes_kaynak("Server")` (ref).
Okunamazsa ⚪ ölçülemedi (yeşil değil).
"""
import glob
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, kardes_kaynak  # noqa: E402
from hex_yok import yorumsuz  # noqa: E402

AD = "klasik_katalog"
KATALOG = "src/sk/lfa/klasikKatalog.ts"
VEKTOR = "src/sk/lfa/__tests__/__vektor__/sunucu-katalog.json"
SABITLER = "src/constants/items.ts"
TUKETICILER = {
    "src/screens/LFAScreen/index.tsx": ("klasikKatalog", "klasikSus"),
    "src/screens/LfaEquipmentScreen/index.tsx": ("klasikKatalog", "klasikSus"),
    "src/components/LFA/SlashFX.tsx": ("klasikSus",),
}
STAT_ETIKET_KAPSAMI = [KATALOG, "src/screens/LFAScreen/index.tsx", "src/screens/LfaEquipmentScreen/index.tsx"]

SV_BLUEPRINT = "src/features/items/item.blueprint.ts"
SV_SEED = "src/seed/start.ts"
SV_KANAL = "src/features/user/item/kanal-haritasi.ts"
SV_ESYA = "src/features/user/item/user.item.service.ts"
SV_KUNYE = "src/features/items/kunye/kunye.katalog.ts"
SV_ROTA = "src/features/user/item/user.item.route.ts"
REF_UTIL = "src/utils/refinementUtils.ts"
REF_TIP = "src/services/refinement/refinement.types.ts"

HAYALET = re.compile(r"\bITM_10[1-7]\b|\bCPS_MASTER\b|\bMUGETSU_MASTER\b")
# Yerel katalogun yetim sembolleri (silme Reader; KARAR 106). `ITEM_CODES.<ad>` ya da çıplak ad.
YETIM_SEMBOL = ["LFA_ITEMS", "LFAItemDefinition", "BLUEPRINTS", "calcLFAItemStats"]
YETIM_KOD_ANAHTARI = ["SPEED_MASTER", "FIRE_MASTER", "ONEGETSU", "FIRE", "CPS_MASTER", "MUGETSU_MASTER"]
YEREL_STAT = re.compile(r"\b(cpsMaxLimit|mugetsuMultiplier|cpsPerTrigger|triggerEveryNClicks)\b")
YEREL_OLCEK = re.compile(r"\b(standardScaling|paragonScaling)\s*:\s*-?\d")
# Yerel katalogun dil anahtarları — `LFA_ITEMS` ve eski `formatStatValue` okuyordu; okuyucu 0 (silme Reader).
YETIM_DIL = sorted(
    [f"lfa.items.{k}.{a}" for k in ("ITM_104", "ULTIMATE_MASTER", "CPS_MASTER", "MUGETSU_MASTER")
     for a in ("name", "description", "statLabel")]
    + ["lfa.items.APS_MASTER.name", "lfa.items.statFire", "lfa.items.statCpsMaster", "lfa.items.statMugetsu"]
    # N9: rozetin sabit geri düşüş adı «Ultimate Master Paragon» (istemci ad uydurmaz; KARAR 105)
    + ["lfa.equipment.defaultBadgeName"]
)
ROZET = "src/sk/lfa/rozetPasif.ts"
PASIF_ADI_OKUYUCULARI = [
    "src/sk/lfa/usePasifUykuBildirimi.ts",
    "src/screens/LfaEquipmentScreen/index.tsx",
    "src/screens/ActivityScreen/components/EkipmanBolumu/index.tsx",
]
SV_ROZET = "src/features/lfa/badge/badge.service.ts"
# N10: Server künye şablonu (çapa; değişirse RN gövdesi yeniden ölçülür) → RN gövdesinin taşıması gereken iddia.
KUNYE_CAPA = {
    # Server Blok 310 (sk-server-kunye-310): APS cümlesi motorun çarpanıyla, FIRE «fire yığını» (KARAR 107);
    # Server 311 (sk-server-fire-311): APS EN düz kesme «strike's» (onay 37, KARAR 91).
    "APS_MASTER": ("Each APS adds +100% to a strike's combo, ceiling {n} APS.", "Her APS vuruşun kombosuna +%100 ekler — tavan {n} APS."),
    "FIRE_MASTER": ("Holds up to {n} fire stacks. Ten APS feeds one.", "En çok {n} fire yığını taşır. On APS bir fire yığını besler."),
    "OMEGATSU_MASTER": ("Inside Omegatsu the chain multiplies {n}x.", "Omegatsu içinde zincir {n}x katlanır."),
}
GOVDE_IDDIA = {  # anahtar → (EN zorunlu parçalar, TR zorunlu parçalar)
    "lfa.classic.info.cpsMasterBody": (["Each APS adds +100% to a strike's combo", "ceiling", "in APS"],
                                       ["Her APS vuruşun kombosuna +%100 ekler — tavan", "seviyesi kadar APS"]),
    # Onay 35: 100 sn ilk yığından (dokunuş yenilemez; `lfa.redis.ts` ilk yığın damgası) · skor fazdaki çiğ dokunuş, çarpansız.
    "lfa.classic.info.fireBody": (["Fire Master", "ten APS feeds one stack", "100 seconds after the first stack"],
                                  ["Fire Master", "on APS bir yığın besler", "ilk yığından 100 saniye"]),
    "lfa.classic.info.mugetsuBody": (["Omegatsu", "multiplies your chain", "at least 1x", "raw taps"],
                                     ["Omegatsu", "zincirin", "en az 1x", "çiğ dokunuş"]),
    "lfa.mini.info.cpsBody": (["the Fire Master item", "100 seconds after the first stack"],
                              ["Fire Master eşyası", "ilk yığından 100 saniye"]),
}
# Server 310 öncesi künye iddiası (motor çarpanı "APS kadar" değil, APS başına +%100): geri gelirse 🔴.
ESKI_APS = re.compile(r"Bonus damage equal to your APS|APS'in kadar bonus hasar", re.I)
KISA_FIRE = re.compile(r"\bthe Fire item\b|(?<!Master )\bFire eşyası")
SABIT_ROZET_ADI = re.compile(r"Ultimate Master Paragon")
HARF_OYUNU = re.compile(r"\.split\(|toUpperCase|toLowerCase|charAt|\.replace\(|capitaliz", re.I)


def oku(yol):
    p = os.path.join(KOK, yol)
    if not os.path.isfile(p):
        return None
    with open(p, encoding="utf-8") as f:
        return f.read()


def satir(metin, idx):
    return metin.count("\n", 0, idx) + 1


# ── Server kaynağı ─────────────────────────────────────────────────────────
_SUNUCU_KOK = os.environ.get("SK_SUNUCU_KOK")
if _SUNUCU_KOK:
    SV_KOK, SV_REF = os.path.normpath(os.path.join(KOK, _SUNUCU_KOK)), None
else:
    _ks = kardes_kaynak("Server")
    SV_KOK, SV_REF = _ks["kok"], _ks["ref"]


def sv_oku(yol):
    if SV_REF:
        r = subprocess.run(["git", "-C", SV_KOK, "show", f"{SV_REF}:{yol}"], capture_output=True, text=True)
        if r.returncode == 0 and r.stdout:
            return r.stdout
    p = os.path.join(SV_KOK, yol)
    if os.path.isfile(p):
        with open(p, encoding="utf-8") as f:
            return f.read()
    return None


def ts_dize(ham):
    """TS tek/çift tırnaklı dize gövdesi → değer (yalnız \\' ve \\" kaçışları)."""
    return ham.replace("\\'", "'").replace('\\"', '"')


def sayi(ham):
    v = float(ham)
    return int(v) if v.is_integer() and "." not in ham else v


def blueprintler(metin):
    m = re.search(r"export const ITEM_BLUEPRINTS[^=]*=\s*\{(.*?)\n\};", metin, re.S)
    if not m:
        return None
    sonuc = {}
    for kod, govde in re.findall(r"^\s{2}(\w+):\s*\{(.*?)^\s{2}\},", m.group(1), re.S | re.M):
        bs = re.search(r"baseStats:\s*\{([^}]*)\}", govde)
        std = re.search(r"standardScaling:\s*(-?[\d.]+)", govde)
        par = re.search(r"paragonScaling:\s*(-?[\d.]+)", govde)
        ic = re.search(r"itemCode:\s*'([^']+)'", govde)
        tk = re.search(r"translationKey:\s*'([^']+)'", govde)
        if not (bs and std and par and ic):
            return None
        bp = {
            "itemCode": ic.group(1),
            "baseStats": {k: sayi(v) for k, v in re.findall(r"(\w+):\s*(-?[\d.]+)", bs.group(1))},
            "standardScaling": sayi(std.group(1)),
            "paragonScaling": sayi(par.group(1)),
        }
        if tk:
            bp["translationKey"] = tk.group(1)
        ms = re.search(r"minStats:\s*\{([^}]*)\}", govde)
        if ms:
            bp["minStats"] = {k: sayi(v) for k, v in re.findall(r"(\w+):\s*(-?[\d.]+)", ms.group(1))}
        sonuc[kod] = bp
    return sonuc or None


def seed_masterlar(metin):
    m = re.search(r"export async function seedMasterItems\(\)(.*?)\n  \];", metin, re.S)
    if not m:
        return None
    katalog = []
    for govde in re.findall(r"\n    \{(.*?)\n    \},?", m.group(1), re.S):
        alan = {}
        for ad in ("itemCode", "name", "description", "imageUrl"):
            a = re.search(rf"{ad}:\s*\n?\s*'((?:[^'\\]|\\.)*)'", govde)
            if not a:
                return None
            alan[ad] = ts_dize(a.group(1))
        c = re.search(r"consumable:\s*(true|false)", govde)
        alan["consumable"] = c is not None and c.group(1) == "true"
        katalog.append(alan)
    return katalog or None


def lfa_dusus(metin):
    m = re.search(r"\n  LFA_DROP:\s*\{(.*?)\n  \},", metin, re.S)
    if not m:
        return None
    g = m.group(1)
    sonuc = {"id": "LFA_DROP"}
    for dil, onek in (("en", ""), ("tr", "Tr")):
        b = re.search(rf"\n    {dil}:\s*\{{(.*?)\n    \}}", g, re.S)
        if not b:
            return None
        for alan in ("ad", "satir"):
            a = re.search(rf"{alan}:\s*\n?\s*'((?:[^'\\]|\\.)*)'", b.group(1))
            if not a:
                return None
            sonuc[alan + onek] = ts_dize(a.group(1))
    return sonuc


LFA_MOTOR = "src/features/lfa/"


def tirnakli_alan(govde, alan):
    """`alan: '…'` ya da `alan: "…"` (tek satır; kaçışlar sökülür)."""
    a = re.search(rf"\b{alan}:\s*\n?\s*(?:'((?:[^'\\]|\\.)*)'|\"((?:[^\"\\]|\\.)*)\")", govde)
    if not a:
        return None
    return ts_dize(a.group(1) if a.group(1) is not None else a.group(2))


def kunye_sablonlari(metin, bp_kodlar):
    """`DAL_KAYDI` içinden LFA motor dalı olan blueprint kodlarının şablonları (Server `LFA_KUNYE_KODLARI` kümesi)."""
    m = re.search(r"export const DAL_KAYDI[^=]*=\s*\{(.*?)\n\};", metin, re.S)
    if not m:
        return None
    sonuc = {}
    for kod, govde in re.findall(r"\n  (\w+): \{(.*?)\n  \},", m.group(1), re.S):
        dosya = tirnakli_alan(govde, "dosya")
        if kod not in bp_kodlar or not dosya or not dosya.startswith(LFA_MOTOR):
            continue
        alanlar = {a: tirnakli_alan(govde, a) for a in ("sablonEN", "sablonTR", "uyuyanEN", "uyuyanTR")}
        if any(v is None for v in alanlar.values()):
            return None
        sonuc[kod] = alanlar
    return sonuc or None


def sunucu_vektoru():
    kaynaklar = {y: sv_oku(y) for y in (SV_BLUEPRINT, SV_SEED, SV_KANAL)}
    eksik = [y for y, v in kaynaklar.items() if v is None]
    if eksik:
        bitir(OLCULEMEDI, f"{AD}: Server {', '.join(eksik)} okunamadı ({SV_KOK}) — ölçülemedi")
    bp = blueprintler(kaynaklar[SV_BLUEPRINT])
    kt = seed_masterlar(kaynaklar[SV_SEED])
    ld = lfa_dusus(kaynaklar[SV_KANAL])
    ks = kunye_sablonlari(sv_oku(SV_KUNYE) or "", set(bp or {}))
    for ad, deger in (("ITEM_BLUEPRINTS", bp), ("seedMasterItems", kt), ("KANAL_DEFTERI.LFA_DROP", ld), ("DAL_KAYDI (LFA)", ks)):
        if not deger:
            bitir(OLCULEMEDI, f"{AD}: Server {ad} ayrıştırılamadı — ölçülemedi")
    return {
        "not": "Server kaynağının aynası (RN Blok 299/314; tools/nobet/klasik_katalog.py --uret). Elle düzenlenmez.",
        "blueprints": bp,
        "katalog": kt,
        "lfaDusus": ld,
        "kunyeSablon": ks,
    }


SV = sunucu_vektoru()
if "--uret" in sys.argv:
    os.makedirs(os.path.dirname(os.path.join(KOK, VEKTOR)), exist_ok=True)
    with open(os.path.join(KOK, VEKTOR), "w", encoding="utf-8") as f:
        json.dump(SV, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print(f"{AD}: {VEKTOR} yazıldı ({len(SV['blueprints'])} blueprint · {len(SV['katalog'])} katalog satırı)")
    sys.exit(0)

BP_KOD = set(SV["blueprints"])
BP_STAT = {s for bp in SV["blueprints"].values() for s in bp["baseStats"]}
kirmizi = []

# ── kapsam: src .ts/.tsx ───────────────────────────────────────────────────
_tum = sorted(p for p in glob.glob(os.path.join(KOK, "src/**/*.ts*"), recursive=True)
              if re.search(r"\.tsx?$", p) and not p.endswith(".d.ts"))
_urun = [p for p in _tum if "__tests__" not in p and "__contract__" not in p]
if len(_urun) < 900:
    bitir(OLCULEMEDI, f"{AD}: src taraması {len(_urun)} dosya gördü (< 900) — ölçülemedi")
_metin = {}
for p in _tum:
    with open(p, encoding="utf-8") as f:
        _metin[os.path.relpath(p, KOK)] = f.read()
URUN = [os.path.relpath(p, KOK) for p in _urun]

# N1 hayalet kod + yetim semboller
for yol in URUN:
    if yol == SABITLER:
        continue
    temiz = yorumsuz(_metin[yol])
    for h in HAYALET.finditer(temiz):
        kirmizi.append(f"N1 {yol}:{satir(temiz, h.start())} hayalet eşya kodu (Server'da yok; KARAR 106 eşleme → FIRE/APS/OMEGATSU_MASTER)")
_sembol = re.compile(r"\b(%s)\b" % "|".join(YETIM_SEMBOL))
_kod_anahtar = re.compile(r"\bITEM_CODES\.(%s)\b" % "|".join(YETIM_KOD_ANAHTARI))
for yol, metin in sorted(_metin.items()):
    if yol == SABITLER:
        continue
    temiz = yorumsuz(metin)
    for desen in (_sembol, _kod_anahtar):
        for h in desen.finditer(temiz):
            kirmizi.append(f"N1 {yol}:{satir(temiz, h.start())} yetim yerel katalog sembolü okunuyor «{h.group(1)}» (KARAR 106: okuyucu 0, silme Reader)")
_sabit = _metin.get(SABITLER)
if _sabit is None:
    kirmizi.append(f"N1 {SABITLER} yok (VAKUM — silindiyse yetim listesini güncelle; silme Reader kararı)")
else:
    for ad in YETIM_SEMBOL + YETIM_KOD_ANAHTARI:
        m = re.search(rf"(?:export const\s+|export interface\s+|const\s+|^\s+){ad}\b\s*[:=<{{(]", _sabit, re.M)
        if not m:
            kirmizi.append(f"N1 {SABITLER}: yetim «{ad}» tanımı yok (VAKUM — silindiyse YETIM listesinden çıkar)")
            continue
        # `@deprecated` JSDoc tanımın HEMEN üstünde (araya kod/boş olmayan satır girmez).
        once = _sabit[:m.start()].rstrip()
        if m.group(0)[:1].isspace():
            once = _sabit[:m.start() + len(m.group(0)) - len(m.group(0).lstrip())].rstrip()
        son_yorum = once.rfind("/**")
        if son_yorum < 0 or not once.endswith("*/") or "@deprecated" not in once[son_yorum:]:
            kirmizi.append(f"N1 {SABITLER}:{satir(_sabit, m.start())} yetim «{ad}» `@deprecated` taşımıyor")

# N2 yerel formül
for yol in URUN:
    if yol == SABITLER:
        continue
    temiz = yorumsuz(_metin[yol])
    for desen, ne in ((YEREL_STAT, "yerel stat adı (Server baseStats'ta yok)"), (YEREL_OLCEK, "yerel ölçek literali")):
        for h in desen.finditer(temiz):
            kirmizi.append(f"N2 {yol}:{satir(temiz, h.start())} {ne} «{h.group(1)}» (formül Server blueprint'inden)")

# N3 kozmetik harita ⊆ Server kodları
_kat = _metin.get(KATALOG)
if _kat is None:
    kirmizi.append(f"N3 {KATALOG} yok (VAKUM — katalog modülü yazılmadı)")
else:
    m = re.search(r"export const KLASIK_SUS\b[^=]*=\s*\{(.*?)\n\};", _kat, re.S)
    sus = re.findall(r"^\s{2}(\w+):\s*\{", m.group(1), re.M) if m else []
    if not sus:
        kirmizi.append(f"N3 {KATALOG}: `KLASIK_SUS` yok/boş (VAKUM)")
    for kod in sus:
        if kod not in BP_KOD:
            kirmizi.append(f"N3 {KATALOG}: KLASIK_SUS anahtarı «{kod}» Server ITEM_BLUEPRINTS'te yok")
    a = re.search(r"export const ATES_KODU\s*=\s*'(\w+)'", _kat)
    if not a:
        kirmizi.append(f"N3 {KATALOG}: `ATES_KODU` yok (VAKUM)")
    elif a.group(1) not in BP_KOD:
        kirmizi.append(f"N3 {KATALOG}: ATES_KODU «{a.group(1)}» Server ITEM_BLUEPRINTS'te yok")

# N4 stat etiketi translationKey'den + yetim dil anahtarları
for yol in STAT_ETIKET_KAPSAMI:
    metin = _metin.get(yol)
    if metin is None:
        continue
    temiz = yorumsuz(metin)
    for h in re.finditer(r"""['"`]item_stats\.""", temiz):
        kirmizi.append(f"N4 {yol}:{satir(temiz, h.start())} literal `item_stats.` (etiket yalnız Server `translationKey`)")
_loc = {}
for dil in ("en", "tr"):
    with open(os.path.join(KOK, f"src/localization/locales/{dil}.json"), encoding="utf-8") as f:
        _loc[dil] = json.load(f)


def yaprak(agac, anahtar):
    for parca in anahtar.split("."):
        if not isinstance(agac, dict) or parca not in agac:
            return None
        agac = agac[parca]
    return agac


for a in YETIM_DIL:
    for dil in ("en", "tr"):
        if not isinstance(yaprak(_loc[dil], a), str):
            kirmizi.append(f"N4 locales/{dil}.json: yetim {a} yok (VAKUM — silindiyse YETIM_DIL'den çıkar; silme Reader)")
    for yol, metin in sorted(_metin.items()):
        if yol == SABITLER:
            continue
        if re.search(rf"['\"`]{re.escape(a)}['\"`]", metin):
            kirmizi.append(f"N4 {yol}: yetim dil anahtarı {a} okunuyor (KARAR 106: ad/açıklama sunucudan, etiket item_stats)")

# N5 ad üretimi yok
if _kat is not None:
    temiz = yorumsuz(_kat)
    for h in HARF_OYUNU.finditer(temiz):
        kirmizi.append(f"N5 {KATALOG}:{satir(temiz, h.start())} harf oyunu «{h.group(0)}» (KARAR 105: koddan ad üretilmez)")
    if "esyaAdi(" not in temiz:
        kirmizi.append(f"N5 {KATALOG}: ad `esyaAdi(` (name ?? itemCode) ile kurulmuyor (VAKUM)")

# N6 jest vektörü = Server
_v = oku(VEKTOR)
if _v is None:
    kirmizi.append(f"N6 {VEKTOR} yok (VAKUM — `python3 tools/nobet/klasik_katalog.py --uret`)")
else:
    vek = json.loads(_v)
    for alan in ("blueprints", "katalog", "lfaDusus", "kunyeSablon"):
        if vek.get(alan) != SV[alan]:
            kirmizi.append(f"N6 {VEKTOR}: `{alan}` Server kaynağından ayrıştı (bayat vektör — `--uret` ile yenile, testleri yeniden koş)")

# N7 önkoşul Server 300: game DTO level
_esya = sv_oku(SV_ESYA)
if _esya is None:
    bitir(OLCULEMEDI, f"{AD}: Server {SV_ESYA} okunamadı — ölçülemedi")
_g = re.search(r"export async function getUserGameItems\b(.*?)\n\}\n", _esya, re.S)
_dto = re.search(r"return availableItems\.map\(item => \(\{(.*?)\}\)\);", _g.group(1), re.S) if _g else None
if not _dto:
    bitir(OLCULEMEDI, f"{AD}: Server getUserGameItems DTO'su ayrıştırılamadı — ölçülemedi")
if not re.search(r"^\s*level:\s*item\.level\b", yorumsuz(_dto.group(1)), re.M):
    kirmizi.append(f"N7 Server {SV_ESYA}: getUserGameItems DTO'sunda `level` yok — önkoşul Server Blok 300 (KARAR 106 K2; SK_SUNUCU_KOK)")

# N8 tüketiciler + harita ucu
for yol, adlar in TUKETICILER.items():
    metin = _metin.get(yol)
    if metin is None:
        kirmizi.append(f"N8 {yol} yok (VAKUM)")
        continue
    ith = re.search(r"import\s*\{([^}]*)\}\s*from\s*'[./]*sk/lfa/klasikKatalog'", yorumsuz(metin))
    for ad in adlar:
        if not ith or not re.search(rf"\b{ad}\b", ith.group(1)):
            kirmizi.append(f"N8 {yol}: `{ad}` sk/lfa/klasikKatalog'tan okunmuyor")
# Çağrı = kodda (yorum değil) `…/users/${uid}/items/harita` şablon yolu; yorumdaki uç adı sayılmaz.
_harita = [y for y in URUN if re.search(r"`/users/\$\{\w+\}/items/harita`", yorumsuz(_metin[y]))]
if not _harita:
    kirmizi.append("N8 src: `/users/:id/items/harita` istemci çağrısı yok (sahip olunmayan kart + kanal)")

# N9 rozet pasif adı (Blok 304)
_rz = _metin.get(ROZET)
if _rz is None:
    kirmizi.append(f"N9 {ROZET} yok (VAKUM)")
else:
    tz = yorumsuz(_rz)
    if not re.search(r"export interface AktifRozet \{[^}]*\bpassiveName\?:\s*string \| null;", tz, re.S):
        kirmizi.append(f"N9 {ROZET}: AktifRozet.passiveName yok (Server 304 alanı okunmuyor)")
    g = re.search(r"export const pasifAdi =(.*?)\n\};", tz, re.S)
    if not g:
        kirmizi.append(f"N9 {ROZET}: `pasifAdi` yok (VAKUM)")
    else:
        i_pn, i_ad = g.group(1).find("r.passiveName"), g.group(1).find("? ad :")
        if i_pn < 0 or i_ad < 0 or i_pn > i_ad:
            kirmizi.append(f"N9 {ROZET}: `pasifAdi` önce `passiveName` okumuyor (sıra: passiveName ?? sunucu adı ?? kod)")
    p = re.search(r"export const pasifSatiri =(.*?)\n\};", tz, re.S)
    if not p or "pasifAdi(" not in p.group(1):
        kirmizi.append(f"N9 {ROZET}: `pasifSatiri` adı `pasifAdi(` ile kurmuyor")
for yol in PASIF_ADI_OKUYUCULARI:
    metin = _metin.get(yol)
    if metin is None or "pasifAdi(" not in yorumsuz(metin):
        kirmizi.append(f"N9 {yol}: rozet pasif adı `pasifAdi(` ile okunmuyor (Blok 304 passiveName)")
for yol in URUN:
    temiz = yorumsuz(_metin[yol])
    for h in SABIT_ROZET_ADI.finditer(temiz):
        kirmizi.append(f"N9 {yol}:{satir(temiz, h.start())} sabit rozet adı (KARAR 105: istemci ad uydurmaz)")
_svr = sv_oku(SV_ROZET)
if _svr is None:
    bitir(OLCULEMEDI, f"{AD}: Server {SV_ROZET} okunamadı — ölçülemedi")
if not re.search(r"^\s*passiveName:\s*\w+", yorumsuz(_svr), re.M):
    kirmizi.append(f"N9 Server {SV_ROZET}: getBadgeStatus `passiveName` taşımıyor — önkoşul Server Blok 304 (SK_SUNUCU_KOK)")

# N10 bilgi kartı gövdeleri ↔ Server künyesi
_ku = sv_oku(SV_KUNYE)
if _ku is None:
    bitir(OLCULEMEDI, f"{AD}: Server {SV_KUNYE} okunamadı — ölçülemedi")
for kod, (en_s, tr_s) in KUNYE_CAPA.items():
    g = re.search(rf"\n  {kod}: \{{(.*?)\n  \}},", _ku, re.S)
    # Şablon tek ya da çift tırnaklı olabilir (düz kesme taşıyan EN çift tırnakla yazılır; Server 311).
    ici = g.group(1) if g else ""
    tirnakli = lambda alan, metin: f"{alan}: '{metin}'" in ici or f'{alan}: "{metin}"' in ici
    if not g or not tirnakli("sablonEN", en_s) or not tirnakli("sablonTR", tr_s):
        kirmizi.append(f"N10 Server {SV_KUNYE}: {kod} künye şablonu çapadan kaydı — RN bilgi kartı gövdesini yeniden ölç (KUNYE_CAPA)")
for anahtar, (en_p, tr_p) in GOVDE_IDDIA.items():
    for dil, parcalar in (("en", en_p), ("tr", tr_p)):
        v = yaprak(_loc[dil], anahtar)
        if not isinstance(v, str):
            kirmizi.append(f"N10 locales/{dil}.json: {anahtar} yok (VAKUM)")
            continue
        for p in parcalar:
            if p.lower() not in v.lower():
                kirmizi.append(f"N10 locales/{dil}.json: {anahtar} künye iddiası «{p}» yok (Server künye cümlesiyle hizala)")
        if ESKI_APS.search(v):
            kirmizi.append(f"N10 locales/{dil}.json: {anahtar} eski künye iddiası «{ESKI_APS.search(v).group(0)}» (Server 310: APS başına +%100)")
        if KISA_FIRE.search(v):
            kirmizi.append(f"N10 locales/{dil}.json: {anahtar} eşya kısa adla «{KISA_FIRE.search(v).group(0)}» (KARAR 105 e → «Fire Master»)")
for anahtar in GOVDE_IDDIA:
    v = yaprak(_loc["tr"], anahtar)
    if isinstance(v, str) and re.search(r"\blimit", v, re.I):
        kirmizi.append(f"N10 locales/tr.json: {anahtar} \"limit\" (KARAR 57: tavan rolünde tek söz «tavan»)")

# N11 künye ucu (Blok 314)
if _kat is not None:
    tz = yorumsuz(_kat)
    for h in re.finditer(r"\bcalculateItemStats\b|refinementUtils", tz):
        kirmizi.append(f"N11 {KATALOG}:{satir(tz, h.start())} yerel stat hesabı «{h.group(0)}» (stat cümlesi Server künye ucundan)")
    if "kunye" not in tz or "cumle" not in tz:
        kirmizi.append(f"N11 {KATALOG}: künye satırı (`cumle`) okunmuyor (VAKUM)")
_kunye_cagri = [y for y in URUN if re.search(r"`/users/\$\{\w+\}/items/kunye/lfa`", yorumsuz(_metin[y]))]
if not _kunye_cagri:
    kirmizi.append("N11 src: `/users/:id/items/kunye/lfa` istemci çağrısı yok")
_rota = sv_oku(SV_ROTA)
if _rota is None:
    bitir(OLCULEMEDI, f"{AD}: Server {SV_ROTA} okunamadı — ölçülemedi")
if not re.search(r"router\.get\(\s*['\"]/kunye/lfa['\"]", yorumsuz(_rota)):
    kirmizi.append(f"N11 Server {SV_ROTA}: `GET /users/:id/items/kunye/lfa` yok — önkoşul Server Blok 313 (SK_SUNUCU_KOK)")
_ru = _metin.get(REF_UTIL, "")
if not re.search(r"minStats\?\.\[", yorumsuz(_ru)):
    kirmizi.append(f"N11 {REF_UTIL}: `calculateItemStats` `minStats` tabanını uygulamıyor (KARAR 109: OMEGATSU L0 = 1)")
if not re.search(r"\bminStats\?:\s*Record<string, number>", _metin.get(REF_TIP, "")):
    kirmizi.append(f"N11 {REF_TIP}: `ItemStatBlueprint.minStats` yok")

if kirmizi:
    for k in kirmizi:
        print("  " + k)
    bitir(KIRMIZI, f"{AD}: {len(kirmizi)} ihlal (Server kökü {os.path.relpath(SV_KOK, KOK)}{'@' + SV_REF if SV_REF else ''})")
bitir(YESIL, f"{AD}: hayalet kod 0 · yetim {len(YETIM_SEMBOL) + len(YETIM_KOD_ANAHTARI)} sembol okuyucusuz + {len(YETIM_DIL)} dil anahtarı (Reader) · "
             f"yerel formül 0 · kozmetik ⊆ Server {len(BP_KOD)} kod · etiket translationKey · ad üretimi 0 · "
             f"vektör = Server · game DTO level · tüketici {len(TUKETICILER)} + harita ucu · "
             f"rozet passiveName ({len(PASIF_ADI_OKUYUCULARI)} okuyucu, sabit ad 0) · bilgi gövdesi ↔ künye {len(GOVDE_IDDIA)} · künye ucu + minStats")
