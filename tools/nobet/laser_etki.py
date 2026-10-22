#!/usr/bin/env python3
"""LFA Laser — eşya etkisi istemcide 0, yuvalar Server'dan, metin motorla eşit (RN Blok 338 · KARAR 106 · 109 · 111).

Ölçüm `OLCUM-RN-338-LASER-2026-10-15.md`: `LFA3Store`un üç eşya dalı (Prism ×1,5 · Critical %5 ×10 ·
Momentum +1 CPS / 60 sn) 1.3'ten beri hiç ateşlenmedi (`equippedItems`e yazan kod 0), Server motorunda
bu sayılar yok (KARAR 111: istemci Server'ı aşamaz). Yuva satırı aynı boş listeye bakıyordu, sheet ise
Server'ı okuyordu. Lazer oyunu (LASER_CONFIGS · CPS/CPT · maliyet · OVERLOAD · çevrimdışı) yerel oyunun
kendi kuralıdır (KARAR 73) ve DOKUNULMAZ. Persist alanları (`equippedItems` · `momentumCpsBonus` ·
`manualComboAccumulator`) cihazdaki kayıtla uyum için kalır; yetim sabitler `@deprecated`, silme Reader.

Ölçülen (dosya:satır + kural adı; değer basılmaz):
  N1 `src/store/LFA/LFA3Store.ts` (yorumsuz): `equippedItems.some(` 0 · zar `Math.random() <|>` 0 ·
     çarpan literali `1.5` 0 · `MOMENTUM_THRESHOLD` / `MOMENTUM_IDLE_TIMEOUT_MS` okuyucusu 0 ·
     `momentumCpsBonus` aritmetikte/karşılaştırmada okunmaz; yetim semboller (`YETIM_SEMBOL`) `@deprecated`
     taşır ve `src`te (testler dahil) LFA3Store dışında okuyucusu 0; persist alanları `partialize`de durur.
  N2 `src/components/LFAGame/*`: `equippedItems` 0 · `momentum` 0; `ItemSlots` yuvaları `useEquippedLFAItems(`
     ile okur, rengi `LoadoutBody`nin dışa açık `getItemColor`ından alır (tek kaynak), adı `esyaAdi(` ile
     (KARAR 105; harf oyunu 0); yetim dil anahtarı `lfa.hud.momentum` EN+TR'de durur, `src`te okuyucu 0.
  N3 Laser metni EN+TR (`lfa.laser.*` · `lfa.hud.*`): `loadoutBody` etki jetonu 0 (% · x çarpan · +sayı ·
     CPS/CPT/APS · crit/kritik · bonus · saniye/second · "her N"/"every N"); eşya adı geçen cümlede rakam,
     %, x, CPS, APS, crit 0; `loadoutBody` + `offlineBody` inkâr cümlesi 0 (canlı dil, KARAR 52).
  N4 `ITEM_BLUEPRINTS` dışı eşya adı (Momentum Lens · Critical Overdrive · Momentum · Critical · Overdrive ·
     Kritik) Laser metninde 0 (yetim `lfa.hud.momentum` hariç); Server `item.blueprint.ts`de bu iki kod hâlâ
     yok (varsa önkoşul değişti → 🔴 yeniden ölç); PRISM_REFRACTOR var.
  N5 RN-yerli yeni TR satırları (`onaysiz_338.BEKLENEN_338`) onaysız defterde tablo değeriyle bayt bayt.
Server kökü: filo `kardes_kaynak("Server")`. Okunamazsa ⚪ ölçülemedi (yeşil değil).
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, kardes_kaynak, izlenen_dosyalar  # noqa: E402
from hex_yok import yorumsuz  # noqa: E402

AD = "laser_etki"
STORE = "src/store/LFA/LFA3Store.ts"
OYUN = "src/components/LFAGame"
SLOTS = "src/components/LFAGame/ItemSlots.tsx"
HUD = "src/components/LFAGame/HUD.tsx"
LOADOUT = "src/components/Sheet/LoadoutBody.tsx"
LOC = {"en": "src/localization/locales/en.json", "tr": "src/localization/locales/tr.json"}
DEFTER = "tools/i18n/onaysiz_tr.txt"
SV_BLUEPRINT = "src/features/items/item.blueprint.ts"

YETIM_SEMBOL = ["ITEM_COLORS", "ItemType", "LFAItem", "MOMENTUM_THRESHOLD", "MOMENTUM_IDLE_TIMEOUT_MS"]
PERSIST = ["equippedItems", "momentumCpsBonus", "manualComboAccumulator"]
YETIM_DIL = ["lfa.hud.momentum"]
ZAR = re.compile(r"Math\.random\(\)\s*[<>]")
CARPAN = re.compile(r"(?<![\d.])1\.5(?![\d])")
MOMENTUM_OKU = re.compile(
    r"momentumCpsBonus\s*(?:[-+*/%]|[<>]=?|===?|!==?)(?!=)|(?:[-+*/%]|[<>]=?)\s*(?:state\.|s\.)?momentumCpsBonus"
)
HARF_OYUNU = re.compile(r"toUpperCase|toLowerCase|charAt|\.split\(|\.replace\(|capitaliz", re.I)
ETKI_JETON = re.compile(
    r"%|\d\s*x\b|\bx\s*\d|\+\s*\d|\bCPS\b|\bCPT\b|\bAPS\b|crit|kriti|KRİTİ|bonus|saniye|second|\bher \d|\bevery \d",
    re.I,
)
ESYA_ADI = re.compile(r"Momentum|Prism|Refractor|Critical|Overdrive|Lens\b|Master|Kritik|KRİTİK", re.I)
SAYI_ETKI = re.compile(r"\d|%|\bx\b|\bCPS\b|\bAPS\b|crit|kriti|KRİTİ", re.I)
BLUEPRINTSIZ = re.compile(r"Momentum|Critical|Overdrive|Kritik|KRİTİK", re.I)
INKAR = {
    "en": re.compile(r"\bnot\b|n't\b|\bno\b|\bnever\b|\bwithout\b|\bnothing\b", re.I),
    "tr": re.compile(r"\bdeğil|\byok\b|\basla\b|\bhiç|\w(?:maz|mez)\b|\w(?:mıyor|miyor|muyor|müyor)\b", re.I),
}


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


kirmizi = []
olculemedi = []

# ── N1 ─────────────────────────────────────────────────────────────────────
ham = oku(STORE)
if ham is None:
    bitir(KIRMIZI, f"{AD}: {STORE} yok (VAKUM)")
kod = yorumsuz(ham)
for desen, ne in ((re.compile(r"equippedItems\.some\("), "eşya etkisi dalı `equippedItems.some(`"),
                  (ZAR, "zar `Math.random() <`"), (CARPAN, "çarpan literali 1.5"),
                  (MOMENTUM_OKU, "momentumCpsBonus hesaba giriyor")):
    for m in desen.finditer(kod):
        kirmizi.append(f"N1 {STORE}:{satir(kod, m.start())} {ne} (KARAR 111: istemci Server'ı aşamaz)")
for ad in ("MOMENTUM_THRESHOLD", "MOMENTUM_IDLE_TIMEOUT_MS"):
    gecis = [m.start() for m in re.finditer(rf"\b{ad}\b", kod)]
    for i in gecis[1:]:
        kirmizi.append(f"N1 {STORE}:{satir(kod, i)} {ad} okunuyor (yetim sabit; okuyucu 0)")
for ad in YETIM_SEMBOL:
    m = re.search(rf"/\*\*(?:(?!\*/).)*@deprecated(?:(?!\*/).)*\*/\s*export (?:const|type|interface) {ad}\b", ham, re.S)
    if not m:
        kirmizi.append(f"N1 {STORE}: {ad} `@deprecated` taşımıyor ya da dışa açık değil (yetim defteri, silme Reader)")
_pz = re.search(r"partialize:\s*state\s*=>\s*\(\{(.*?)\}\)", kod, re.S)
for alan in PERSIST:
    if not _pz or not re.search(rf"\b{alan}:\s*state\.{alan}\b", _pz.group(1)):
        kirmizi.append(f"N1 {STORE}: persist alanı {alan} partialize'da yok (cihaz kaydıyla uyum; eksiltme)")
_ts = [p for p in izlenen_dosyalar("src/*.ts", "src/*.tsx", "src/**/*.ts", "src/**/*.tsx") if p != STORE]
for p in _ts:
    metin = oku(p)
    if metin is None:
        continue
    for ad in YETIM_SEMBOL:
        for m in re.finditer(rf"\b{ad}\b", yorumsuz(metin)):
            kirmizi.append(f"N1 {p}:{satir(metin, m.start())} yetim sembol {ad} okunuyor (okuyucu 0)")

# ── N2 ─────────────────────────────────────────────────────────────────────
_oyun = [p for p in izlenen_dosyalar(f"{OYUN}/*.ts", f"{OYUN}/*.tsx")]
if not _oyun:
    kirmizi.append(f"N2 {OYUN}: dosya yok (VAKUM)")
for p in _oyun:
    metin = yorumsuz(oku(p) or "")
    for desen, ne in ((re.compile(r"\bequippedItems\b"), "LFA3Store `equippedItems` okunuyor"),
                      (re.compile(r"momentum", re.I), "momentum dalı")):
        for m in desen.finditer(metin):
            kirmizi.append(f"N2 {p}:{satir(metin, m.start())} {ne} (yuvalar Server'dan; KARAR 106)")
slots = yorumsuz(oku(SLOTS) or "")
if "useEquippedLFAItems(" not in slots:
    kirmizi.append(f"N2 {SLOTS}: yuvalar `useEquippedLFAItems(` ile okunmuyor (sheet ile tek gerçek, KARAR 106)")
if not re.search(r"\bgetItemColor\b", slots) or not re.search(r"from '\.\./Sheet/LoadoutBody'", slots):
    kirmizi.append(f"N2 {SLOTS}: renk LoadoutBody `getItemColor`ından gelmiyor (tek kaynak)")
if not re.search(r"\besyaAdi\(", slots):
    kirmizi.append(f"N2 {SLOTS}: ad `esyaAdi(` ile değil (KARAR 105: ad = Server name)")
for m in HARF_OYUNU.finditer(slots):
    kirmizi.append(f"N2 {SLOTS}:{satir(slots, m.start())} harf oyunu (KARAR 105: koddan ad üretilmez)")
loadout = yorumsuz(oku(LOADOUT) or "")
if not re.search(r"export const getItemColor\b", loadout):
    kirmizi.append(f"N2 {LOADOUT}: `getItemColor` dışa açık değil (renk tek kaynak)")
for p in izlenen_dosyalar("src/*.ts", "src/*.tsx", "src/**/*.ts", "src/**/*.tsx"):
    metin = yorumsuz(oku(p) or "")
    for a in YETIM_DIL:
        for m in re.finditer(re.escape(f"'{a}'"), metin):
            kirmizi.append(f"N2 {p}:{satir(metin, m.start())} yetim dil anahtarı {a} okunuyor (okuyucu 0)")

# ── N3 · N4 ────────────────────────────────────────────────────────────────
tablolar = {}
for dil, yol in LOC.items():
    tablolar[dil] = dict(yapraklar(json.loads(oku(yol))))
laser_say = 0
for dil, tablo in tablolar.items():
    for a in YETIM_DIL:
        if a not in tablo:
            kirmizi.append(f"N2 {LOC[dil]}: yetim {a} yok (silme Reader; VAKUM)")
    for k, v in tablo.items():
        if not (k.startswith("lfa.laser.") or k.startswith("lfa.hud.")):
            continue
        laser_say += 1
        if k.endswith(".loadoutBody"):
            for m in ETKI_JETON.finditer(v):
                kirmizi.append(f"N3 {LOC[dil]} {k}: etki jetonu «{m.group(0)}» (KARAR 111: eşya etkisi cümlesi motorun etkisi)")
        if k.endswith(".loadoutBody") or k.endswith(".offlineBody"):
            for m in INKAR[dil].finditer(v):
                kirmizi.append(f"N3 {LOC[dil]} {k}: inkâr sözü «{m.group(0)}» (canlı dil, KARAR 52: ne olduğunu söyle)")
        for cumle in re.split(r"(?<=[.!?])\s+|\n+", v):
            if ESYA_ADI.search(cumle) and SAYI_ETKI.search(cumle) and k not in YETIM_DIL:
                kirmizi.append(f"N3 {LOC[dil]} {k}: eşya adıyla birlikte sayı/etki (KARAR 111)")
        if k not in YETIM_DIL:
            for m in BLUEPRINTSIZ.finditer(v):
                kirmizi.append(f"N4 {LOC[dil]} {k}: blueprint'siz eşya adı «{m.group(0)}» (KARAR 111)")
if laser_say == 0:
    kirmizi.append("N3 locales: lfa.laser.* yok (VAKUM)")

_ks = kardes_kaynak("Server")
_r = subprocess.run(["git", "-C", _ks["kok"], "show", f"{_ks['ref']}:{SV_BLUEPRINT}"], capture_output=True, text=True)
bp = _r.stdout if _r.returncode == 0 and _r.stdout else None
if bp is None:
    olculemedi.append(f"N4 Server {SV_BLUEPRINT} ({_ks['ref']}) okunamadı")
else:
    for kod_adi in ("MOMENTUM_LENS", "CRITICAL_OVERDRIVE"):
        if re.search(rf"^\s*{kod_adi}\s*:", bp, re.M):
            kirmizi.append(f"N4 Server {SV_BLUEPRINT}: {kod_adi} artık blueprint'te — önkoşul değişti, yeniden ölç (KARAR 111 a kapısı)")
    if not re.search(r"^\s*PRISM_REFRACTOR\s*:", bp, re.M):
        kirmizi.append(f"N4 Server {SV_BLUEPRINT}: PRISM_REFRACTOR yok — önkoşul değişti, yeniden ölç")

# ── N5 ─────────────────────────────────────────────────────────────────────
try:
    from onaysiz_338 import BEKLENEN_338  # noqa: E402
except ImportError:
    BEKLENEN_338 = None
    kirmizi.append("N5 tools/nobet/onaysiz_338.py yok (RN-yerli yeni TR satırları defter kümesi)")
defter = {}
for s in (oku(DEFTER) or "").splitlines():
    if s and not s.startswith("#"):
        a, d = s.split("\t", 1)
        defter[a] = json.loads(d)
for a in sorted(BEKLENEN_338 or ()):
    if a not in defter:
        kirmizi.append(f"N5 {DEFTER}: {a} defterde yok (onay başka göz, KARAR 81 c)")
    elif defter[a] != tablolar["tr"].get(a):
        kirmizi.append(f"N5 {DEFTER}: {a} tablodaki TR ile bayt bayt değil")

if kirmizi:
    for k in kirmizi:
        print(f"   {k}")
    bitir(KIRMIZI, f"{AD}: {len(kirmizi)} ihlal")
if olculemedi:
    for k in olculemedi:
        print(f"   {k}")
    bitir(OLCULEMEDI, f"{AD}: {len(olculemedi)} ölçülemedi")
bitir(YESIL, f"{AD}: LFA3Store eşya dalı 0 · zar 0 · 1.5 0 · momentum okuyucu 0 · yetim {len(YETIM_SEMBOL)} sembol @deprecated + "
      f"{len(YETIM_DIL)} dil (Reader) · persist {len(PERSIST)} alan · yuvalar useEquippedLFAItems · renk getItemColor · "
      f"Laser metni {laser_say} değer: etki jetonu 0 · inkâr 0 · blueprint'siz ad 0 · Server MOMENTUM/CRITICAL blueprint'siz · "
      f"defter 338 {len(BEKLENEN_338 or ())} satır bayt bayt")
