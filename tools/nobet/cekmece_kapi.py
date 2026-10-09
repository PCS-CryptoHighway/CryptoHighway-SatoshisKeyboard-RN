#!/usr/bin/env python3
"""Sunucu kapıları — iOS `SKCipKapisi` + `SKKapiDurumu` + `SKCekmece` + `SKRaySatiri` aynası (9c31896f).

Kök hastalık: çekmecede ya da rayda sunucu bayrağı KAPALI bir satır/çip açık
gibi çizilir ve basılınca boş (404) ekrana iner (ya da kapı sabit/her zaman açık
yazılır, ya da okunmamış veri açık sayılır). Kapsam: iOS'un DOKUZ kapısının
hepsi (RN-cekmece-kapi: ORDERS · LIVE EVENTS · VIP · DAILY QUESTS; RN-kapi-2:
CLASH · MINERIFT · FIGHT ARENA · HIGHWAY PASS · TRAIN). Ölçülen (dosya:satır +
kural adı; değer basılmaz):

  K1  kapı tablosu: RN `CIP_KAPISI` (src/sk/kabuk/kapi.ts) iOS
      `SKCipKapisi.kapi(_ yol:)` ile BİREBİR (iOS kaynağından ayrıştırılır; iOS'un
      kapıladığı her yol kapsamda — eksik kapı yok); RN iOS'un kapılamadığı yolu
      kapılamaz; her yol kabuk sözleşmesinde bir `yol` satırı (ölü kapı yok)
  K2  kaynak = iOS kaynağı: her kapının iOS `SKKapiDurumu.olc` satırı ya bir
      view-model'i (→ `fetch()`in servis çağrısı → `Endpoint(path:)`) ya da bir
      `FeatureGate` uzak bayrağını (→ bayrak adı · `RemoteConfigManager`
      `/config/flags`) okur; RN kapının okuyucusu aynı ucu literal okur ve uç
      `server-rotalar.json`da var; bayrak kapısında RN `KAPI_BAYRAGI` adı iOS'unki
  K3  ölçüm sunucudan türer, okunmamış = KAPALI: `olc` her kapıyı tam bir kez,
      yalnız `… !== true`, `!gorevlerAcik(…)` ya da `!bayrakAcik(k.bayraklar, …)`
      koşuluyla ekler (sabit küme, `=== false`, koşulsuz ekleme yok); bayrak
      okunmamışsa kapalı; kanca bütün okuyucuları `olc`a verir
  K4  çekmece rolü = iOS `satirDugmesi`: kapalı satır `disabled` (iOS
      `.disabled(!acik)` — basış haptik/kapanış/varış YOK), etiket soluk (iOS
      `acik ? rdlMetin : rdlSoluk`), `›` yerine `rozet` rolünde CLOSED,
      erişilebilirlik ipucu `kabuk.kapi.ipucu`; kapı kümesi `useKapaliKapilar`dan
  K5  dil: `kabuk.kapi.kapali` · `kabuk.kapi.ipucu` EN+TR iOS `SKKabuk.strings`
      değeriyle BİREBİR; RN EN yedeği iOS `SKKabukMetin.enYedek` ile aynı
  K6  çekmece açılınca VE kabuk kökü belirince kapılar tazelenir (iOS
      `SKCekmece` `.onAppear { kapilar.tazele() }` · `SKKokKatmani.kokGorundu`):
      `kapilariTazele` her view-model okuyucusunun bayatlık frenli tazelemesini
      çağırır; frenler iOS `fetchIfStale` eşikleriyle aynı (ORDERS 45 · ARENA 60 ·
      PASS 30 sn; LIVE EVENTS/VIP/QUESTS kendi depolarında)
  K7  ray çipi kapalı rolü = iOS `SKRaySatiri.cipDugmesi`: kapalı çip YERİNDE ve
      basılabilir (iOS `.disabled` yalnız `!hazir`), rengi `rdlSolukIkincil`,
      erişilebilirlik değeri `kabuk.kapi.ipucu`; basınca gitmez, `kapaliSoyle`
      der: uyarı haptiği (iOS `HapticManager.fire(.warning)`) + tost (başlık =
      çipin adı, ileti = `kabuk.kapi.ipucu`; iOS `.showInAppToast`)

iOS kaynağı `git -C <SK_CEKMECE_IOS_KOK|../IOS> show <SK_CEKMECE_IOS_REF|9c31896f>:…`;
okunamazsa ⚪ ölçülemedi. Kabuk sözleşmesi (`skDunya.json`) 136c2ff5'ten üretilir
ve YENİDEN ÜRETİLMEZ; kapı tablosu RN kodunda, bu nöbet onu 9c31896f'e karşı ölçer.
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, cogul_metinleri, cogul_yolu  # noqa: E402

AD = "cekmece_kapi"
IOS_KOK = os.environ.get("SK_CEKMECE_IOS_KOK") or os.path.join(os.path.dirname(KOK), "IOS")
IOS_REF = os.environ.get("SK_CEKMECE_IOS_REF") or "9c31896f"

IOS_DUNYA = "CryptoHighway/SK/Kabuk/SKDunya.swift"
IOS_KAPI = "CryptoHighway/SK/Kabuk/SKKapiDurumu.swift"
IOS_CEKMECE = "CryptoHighway/SK/Kabuk/SKCekmece.swift"
IOS_METIN = "CryptoHighway/SK/Kabuk/SKKabukMetin.swift"
IOS_DIL = {
    "en": "CryptoHighway/Localization/en.lproj/SKKabuk.strings",
    "tr": "CryptoHighway/Localization/tr.lproj/SKKabuk.strings",
}
IOS_RAY = "CryptoHighway/SK/Kabuk/SKRaySatiri.swift"
IOS_KOK_KATMANI = "CryptoHighway/SK/Kabuk/SKKokKatmani.swift"
IOS_GATE = "CryptoHighway/Utils/FeatureGate.swift"
IOS_REMOTE = "CryptoHighway/Service/RemoteConfigManager.swift"
IOS_VM = "CryptoHighway/ViewModel/{}.swift"
IOS_SERVIS = "CryptoHighway/Service/BackendService/{}.swift"

KAPI = "src/sk/kabuk/kapi.ts"
CEKMECE = "src/sk/kabuk/SkCekmece.tsx"
RAY = "src/sk/kabuk/SkRaySatiri.tsx"
KABUK = "src/sk/kabuk/SkKabuk.tsx"
HIS = "src/sk/kabuk/his.ts"
FX = "src/sk/fx/fx.ts"
METIN = "src/sk/kabuk/kabukMetin.ts"
SOZLESME = "src/sk/kabuk/sozlesme/skDunya.json"
ROTALAR = "src/services/__contract__/server-rotalar.json"

# Kapsam: iOS'un kapıladığı BÜTÜN yollar (SKYol adı); iOS yeni kapı açarsa K1 kırmızı.
KAPSAM = ["clash", "rift", "fightArena", "orders", "highwayPass", "liveEvents", "vip",
          "trainDersler", "trainYollar", "trainUstalik", "trainIlerleme", "dailyQuests"]
ANAHTARLAR = ["kabuk.kapi.kapali", "kabuk.kapi.ipucu"]

# RN okuyucu zinciri: kapının `kapi.ts`te andığı okuyucu → ucu literal okuyan fonksiyon.
RN_OKUYUCU = {
    "orders": ("ordersServisi.standings", "src/sk/ekranlar/lonca/servis/orders.ts",
               r"\bstandings\s*:\s*\(\)\s*=>\s*iste\(\(\)\s*=>\s*apiClient\.get(?:<[^>]*>)?\('([^']+)'"),
    "liveEvents": ("useTakvimDeposu", "src/sk/ekranlar/sezon/servis.ts",
                   r"\btakvimGetir\s*=[^;]*?apiClient\.get(?:<[^>]*>)?\('([^']+)'"),
    "vip": ("useVipDeposu", "src/sk/ekranlar/sezon/servis.ts",
            r"\bvipDurumuGetir\s*=[^;]*?apiClient\.get(?:<[^>]*>)?\('([^']+)'"),
    "gunlukGorevler": ("useQuestDurumu", "src/services/quest/quest.service.ts",
                       r"\bquestHomeOku\b[^;]*?apiClient\.get(?:<[^>]*>)?\('([^']+)'"),
    "fightArena": ("useArena", "src/sk/ekranlar/salon/servis.ts",
                   r"\barenaEviGetir\s*=[^;]*?apiClient\.get(?:<[^>]*>)?\('([^']+)'"),
    "highwayPass": ("useSezonDeposu", "src/sk/ekranlar/sezon/servis.ts",
                    r"\bsezonEviGetir\s*=[^;]*?apiClient\.get(?:<[^>]*>)?\('([^']+)'"),
}
# Uzak bayrak kapıları (iOS `FeatureGate.*SurfaceEnabled` → `RemoteConfigManager`): tek okuyucu.
RN_BAYRAK_OKUYUCU = ("useFlagsStore", "src/services/sk/sk.service.ts",
                     r"\bgetUserFlags\b[^;]*?guvenliGet(?:<[^>]*>)?\('([^']+)'")
# Okuyucunun depo tarafı: o okuyucu ucu okuyan fonksiyonu gerçekten çağırıyor mu.
RN_DEPO = {
    "liveEvents": ("src/sk/ekranlar/sezon/depo.ts", r"useTakvimDeposu\s*=.*?await\s+takvimGetir\(\)"),
    "vip": ("src/sk/ekranlar/sezon/depo.ts", r"useVipDeposu\s*=.*?await\s+vipDurumuGetir\(\)"),
    "gunlukGorevler": ("src/store/questStore.ts", r"useQuestDurumu\s*=.*?await\s+questHomeOku\(\)"),
    "fightArena": ("src/sk/ekranlar/salon/durum.ts", r"useArena\s*=.*?await\s+arenaEviGetir\(\)"),
    "highwayPass": ("src/sk/ekranlar/sezon/depo.ts", r"useSezonDeposu\s*=.*?await\s+sezonEviGetir\(\)"),
}
RN_BAYRAK_DEPO = ("src/store/flagsStore.ts", r"useFlagsStore\s*=.*?await\s+getUserFlags\(\)")
# `olc` satırı hangi kaynak alanını okumalı (KapiKaynaklari anahtarı).
OLC_KAYNAK = {"orders": "orders", "liveEvents": "takvim", "vip": "vip", "gunlukGorevler": "quest",
              "fightArena": "arena", "highwayPass": "sezon"}
# Bayatlık freni: iOS view-model ↔ RN sabiti (dosya, sabit adı). LIVE EVENTS/VIP/QUESTS 1. dilimde ölçülmedi.
RN_FREN = {
    "orders": (KAPI, "ORDERS_BAYATLIK_MS"),
    "fightArena": ("src/sk/ekranlar/salon/durum.ts", "TAZELIK_MS"),
    "highwayPass": ("src/sk/ekranlar/sezon/depo.ts", "BAYATLIK_MS"),
}
# `kapilariTazele` içinde beklenen çağrı (view-model kapıları; bayrak kapısı kökte tazelenir).
RN_TAZELE = {
    "orders": r"ordersTazele\(\)",
    "liveEvents": r"useTakvimDeposu\.getState\(\)\.tazeyseGetir\(\)",
    "vip": r"useVipDeposu\.getState\(\)\.tazeyseGetir\(\)",
    "gunlukGorevler": r"useQuestDurumu\.getState\(\)\.fetchIfStale\(\)",
    "fightArena": r"useArena\.getState\(\)\.bayatsaGetir\(\)",
    "highwayPass": r"useSezonDeposu\.getState\(\)\.tazeyseGetir\(\)",
}
# `useKapaliKapilar`ın gözlemesi gereken okuyucular.
RN_GOZLEM = ("useTakvimDeposu", "useVipDeposu", "useQuestDurumu", "ORDERS_ANAHTAR.standings",
             "useArena", "useSezonDeposu", "useFlagsStore")

YORUM = re.compile(r"^\s*(//|\*|/\*)")


def oku(yol):
    p = os.path.join(KOK, yol)
    if not os.path.isfile(p):
        return None
    with open(p, encoding="utf-8") as f:
        return f.read()


def kod(metin):
    """Yorum satırlarını boşaltır (satır numarası korunur); satır sonu `//` yorumu da düşer."""
    out = []
    for s in metin.split("\n"):
        if YORUM.match(s):
            out.append("")
        else:
            out.append(re.sub(r"\s//\s.*$", "", s))
    return "\n".join(out)


def satir(metin, idx):
    return metin.count("\n", 0, idx) + 1


def ios(yol):
    r = subprocess.run(["git", "-C", IOS_KOK, "show", f"{IOS_REF}:{yol}"], capture_output=True, text=True)
    if r.returncode != 0 or not r.stdout:
        bitir(OLCULEMEDI, f"{AD}: iOS {IOS_REF}:{yol} okunamadı ({IOS_KOK}) — ayna ölçülemedi")
    return r.stdout


def ios_cogul(yol, haric=()):
    """iOS 156: çoğul şablonlar `.stringsdict`te — `other` açılımı (`ortak.cogul_metinleri`); taşınan anahtar "yok" sayılmaz.
    Tablonun `.stringsdict`i yoksa {{}}."""
    r = subprocess.run(["git", "-C", IOS_KOK, "show", f"{{IOS_REF}}:{{cogul_yolu(yol)}}"], capture_output=True)
    return cogul_metinleri(r.stdout if r.returncode == 0 else b"", haric)


def ios_strings(metin):
    t = {}
    for m in re.finditer(r'^"((?:[^"\\]|\\.)+)"\s*=\s*"((?:[^"\\]|\\.)*)"\s*;', metin, re.M):
        t[m.group(1)] = m.group(2).replace('\\"', '"').replace("\\n", "\n").replace("\\\\", "\\")
    return t


def yaprak(d, anahtar):
    cur = d
    for p in anahtar.split("."):
        if not isinstance(cur, dict) or p not in cur:
            return None
        cur = cur[p]
    return cur if isinstance(cur, str) else None


# ── iOS ölçümü ───────────────────────────────────────────────────────────
dunya = ios(IOS_DUNYA)
m = re.search(r"static func kapi\(_ yol: SKYol\) -> SKCipKapisi\? \{(.*?)\n    \}", dunya, re.S)
if not m:
    bitir(OLCULEMEDI, f"{AD}: iOS SKCipKapisi.kapi(_ yol:) bulunamadı — kaynak değişmiş")
IOS_TABLO = {}
for c in re.finditer(r"case\s+([^:]+):\s*return\s+\.(\w+)", m.group(1)):
    for y in re.findall(r"\.(\w+)", c.group(1)):
        IOS_TABLO[y] = c.group(2)
for y in KAPSAM:
    if y not in IOS_TABLO:
        bitir(OLCULEMEDI, f"{AD}: iOS {IOS_REF} '{y}' yolunu kapılamıyor — kapsam/kaynak değişmiş")
EKSIK_KAPSAM = sorted(y for y in IOS_TABLO if y not in KAPSAM)
KAPILAR = sorted({IOS_TABLO[y] for y in KAPSAM})

kapi_ios = ios(IOS_KAPI)
olc_ios = re.search(r"static func olc\(\).*?\n    \}", kapi_ios, re.S)
if not olc_ios:
    bitir(OLCULEMEDI, f"{AD}: iOS SKKapiDurumu.olc bulunamadı")
IOS_UC = {}
IOS_BAYRAK = {}   # bayrak kapısı → uzak bayrak adı (FeatureGate)
IOS_FREN = {}     # view-model kapısı → fetchIfStale eşiği (sn)
gate_ios = None
remote_uc = None
for g in KAPILAR:
    mm = re.search(r"if\s+(.+?)\s*\{\s*k\.insert\(\.%s\)\s*\}" % g, olc_ios.group(0))
    if not mm:
        bitir(OLCULEMEDI, f"{AD}: iOS olc '{g}' satırı bulunamadı")
    kosul = mm.group(1)
    # okunmamış = kapalı: iOS koşulu "true değil" biçiminde (`!x.available` · `!= true` · `!FeatureGate…`)
    if not (kosul.startswith("!") or "!= true" in kosul):
        bitir(OLCULEMEDI, f"{AD}: iOS olc '{g}' koşulu okunmamışı kapalı saymıyor — kaynak değişmiş")
    fg = re.match(r"!FeatureGate\.(\w+)$", kosul)
    if fg:
        if gate_ios is None:
            gate_ios = ios(IOS_GATE)
            rm = re.search(r"Endpoint\(path:\s*\"([^\"]+)\",\s*method:\s*\.GET", ios(IOS_REMOTE))
            if not rm or "func isEnabled" not in ios(IOS_REMOTE) or "flags[key] ?? false" not in ios(IOS_REMOTE):
                bitir(OLCULEMEDI, f"{AD}: iOS RemoteConfigManager ucu/varsayılan REDDET bulunamadı")
            remote_uc = rm.group(1)
        gv = re.search(r"static var %s: Bool \{ RemoteConfigManager\.shared\.isEnabled\((\w+)\) \}" % fg.group(1), gate_ios)
        bl = gv and re.search(r"static let %s = \"([A-Z0-9_]+)\"" % gv.group(1), gate_ios)
        if not bl:
            bitir(OLCULEMEDI, f"{AD}: iOS FeatureGate.{fg.group(1)} uzak bayrağı bulunamadı")
        IOS_BAYRAK[g] = bl.group(1)
        IOS_UC[g] = remote_uc
        continue
    vm = re.search(r"(\w+ViewModel)\.shared", kosul)
    if not vm:
        bitir(OLCULEMEDI, f"{AD}: iOS olc '{g}' bir view-model ya da FeatureGate okumuyor")
    vmk = ios(IOS_VM.format(vm.group(1)))
    f = re.search(r"func fetch\([^)]*\)\s*\{(.*?)\n    \}", vmk, re.S)
    sc = f and re.search(r"\b(?!FirebaseAuth)(\w+Service)\.shared\.(\w+)\(", f.group(1))
    if not sc:
        bitir(OLCULEMEDI, f"{AD}: iOS {vm.group(1)}.fetch servis çağrısı bulunamadı")
    sv = ios(IOS_SERVIS.format(sc.group(1)))
    ep = re.search(r"func %s\(.*?Endpoint\(path:\s*\"([^\"]+)\",\s*method:\s*\.GET" % sc.group(2), sv, re.S)
    if not ep:
        bitir(OLCULEMEDI, f"{AD}: iOS {sc.group(1)}.{sc.group(2)} ucu bulunamadı")
    IOS_UC[g] = ep.group(1)
    fr = re.search(r"func fetchIfStale\(\).*?< (\d+)", vmk, re.S)
    if fr:
        IOS_FREN[g] = int(fr.group(1))
for g in RN_FREN:
    if g not in IOS_FREN:
        bitir(OLCULEMEDI, f"{AD}: iOS '{g}' fetchIfStale eşiği bulunamadı")

ray_ios = ios(IOS_RAY)
for isaret in (r"let kapali = kapilar\.kapali\(cip\.hedef\)", r"if kapali \{\s*kapaliSoyle\(cip\)",
               r"kapali \? Color\.rdlSolukIkincil : Color\.rdlSoluk", r"\.disabled\(!hazir\)",
               r"accessibilityValue\(kapali \? SKKabukMetin\.t\(\"kabuk\.kapi\.ipucu\"\)",
               r"HapticManager\.fire\(\.warning\)", r"\"title\": AppLocale\.t\(cip\.dilAnahtari, value: cip\.ad\)",
               r"\"message\": SKKabukMetin\.t\(\"kabuk\.kapi\.ipucu\"\)"):
    if not re.search(isaret, ray_ios):
        bitir(OLCULEMEDI, f"{AD}: iOS {IOS_RAY} kapalı çip işareti yok ({isaret[:30]}…) — kaynak değişmiş")
if not re.search(r"static func kokGorundu\(.*?SKKapiDurumu\.ortak\.tazele\(\)", ios(IOS_KOK_KATMANI), re.S):
    bitir(OLCULEMEDI, f"{AD}: iOS SKKokKatmani.kokGorundu kapı tazelemesi yok — kaynak değişmiş")

cek_ios = ios(IOS_CEKMECE)
for isaret in (r"let acik = satir\.hedef\.hazirMi && !kapali", r"\.disabled\(!acik\)",
               r"foregroundStyle\(acik \? Color\.rdlMetin : Color\.rdlSoluk\)",
               r"SKKabukMetin\.t\(\"kabuk\.kapi\.kapali\"\)\)\s*\.rdlYazi\(\.rozet\)",
               r"accessibilityHint\(kapali \? SKKabukMetin\.t\(\"kabuk\.kapi\.ipucu\"\)",
               r"kapilar\.tazele\(\)"):
    if not re.search(isaret, cek_ios):
        bitir(OLCULEMEDI, f"{AD}: iOS {IOS_CEKMECE} kapalı satır işareti yok ({isaret[:30]}…) — kaynak değişmiş")
ios_dil = {d: {**ios_strings(ios(p)), **ios_cogul(p)} for d, p in IOS_DIL.items()}
ios_yedek = dict(re.findall(r'"(kabuk\.kapi\.\w+)":\s*"([^"]*)"', ios(IOS_METIN)))
for k in ANAHTARLAR:
    for d in ("en", "tr"):
        if k not in ios_dil[d]:
            bitir(OLCULEMEDI, f"{AD}: iOS {d} '{k}' yok — kaynak değişmiş")

# ── RN ölçümü ────────────────────────────────────────────────────────────
ihlal = []
kapi = oku(KAPI)
cek = oku(CEKMECE)
metin = oku(METIN)
rayk = oku(RAY)
for yol, mt in ((KAPI, kapi), (CEKMECE, cek), (METIN, metin), (RAY, rayk)):
    if mt is None:
        ihlal.append(f"{yol}: dosya yok")
kk = kod(kapi or "")
ck = kod(cek or "")
rk = kod(rayk or "")

# K1
mt = re.search(r"export const CIP_KAPISI[^=]*=\s*\{(.*?)\}", kk, re.S)
if not mt:
    ihlal.append(f"{KAPI}: K1 CIP_KAPISI tablosu yok")
    rn_tablo = {}
else:
    rn_tablo = dict(re.findall(r"(\w+)\s*:\s*'(\w+)'", mt.group(1)))
for y in KAPSAM:
    if rn_tablo.get(y) != IOS_TABLO[y]:
        ihlal.append(f"{KAPI}: K1 '{y}' kapısı iOS SKCipKapisi.kapi ile aynı değil")
for y in rn_tablo:
    if y not in IOS_TABLO:
        ihlal.append(f"{KAPI}: K1 '{y}' iOS'ta kapısız — RN kapı uyduruyor")
for y in EKSIK_KAPSAM:
    ihlal.append(f"{KAPI}: K1 iOS '{y}' yolunu kapılıyor, nöbet kapsamında değil (eksik kapı)")
try:
    soz = json.loads(oku(SOZLESME) or "{}")
except json.JSONDecodeError:
    soz = {}
yol_satirlari = set()


def gez(o):
    if isinstance(o, dict):
        if o.get("tur") == "yol":
            yol_satirlari.add(o.get("yol"))
        for v in o.values():
            gez(v)
    elif isinstance(o, list):
        for v in o:
            gez(v)


gez(soz.get("raylar", {}))
gez(soz.get("cekmece", {}))
for y in KAPSAM:
    if y not in yol_satirlari:
        ihlal.append(f"{SOZLESME}: K1 '{y}' çekmecede yol satırı değil (ölü kapı)")

# K2
try:
    rotalar = oku(ROTALAR) or ""
except OSError:
    rotalar = ""
mbt = re.search(r"export const KAPI_BAYRAGI[^=]*=\s*\{(.*?)\}", kk, re.S)
rn_bayrak = dict(re.findall(r"(\w+)\s*:\s*'([A-Z0-9_]+)'", mbt.group(1))) if mbt else {}
for g in KAPILAR:
    if g in IOS_BAYRAK:
        if rn_bayrak.get(g) != IOS_BAYRAK[g]:
            ihlal.append(f"{KAPI}: K2 '{g}' KAPI_BAYRAGI iOS FeatureGate bayrağıyla aynı değil")
        okuyucu, dosya, desen = RN_BAYRAK_OKUYUCU
    else:
        okuyucu, dosya, desen = RN_OKUYUCU[g]
    if okuyucu not in kk:
        ihlal.append(f"{KAPI}: K2 '{g}' kapısı {okuyucu} okuyucusunu kullanmıyor")
    src = kod(oku(dosya) or "")
    mu = re.search(desen, src, re.S)
    if not mu:
        ihlal.append(f"{dosya}: K2 '{g}' okuyucusu ucu literal okumuyor")
    elif mu.group(1) != IOS_UC[g]:
        ihlal.append(f"{dosya}:{satir(src, mu.start())}: K2 '{g}' ucu iOS {IOS_UC[g]} değil")
    if f'"GET {IOS_UC[g]}"' not in rotalar:
        ihlal.append(f"{ROTALAR}: K2 GET {IOS_UC[g]} sunucu rotalarında yok")
    dd, dp = RN_BAYRAK_DEPO if g in IOS_BAYRAK else RN_DEPO.get(g, (None, None))
    if dd and not re.search(dp, kod(oku(dd) or ""), re.S):
        ihlal.append(f"{dd}: K2 '{g}' deposu ucu okuyan fonksiyonu çağırmıyor")
for g in rn_bayrak:
    if g not in IOS_BAYRAK:
        ihlal.append(f"{KAPI}: K2 KAPI_BAYRAGI '{g}' iOS'ta bayrak kapısı değil")

# K3
mo = re.search(r"export const olc\s*=.*?=>\s*\{(.*?)\n\};", kk, re.S)
if not mo:
    ihlal.append(f"{KAPI}: K3 olc ölçümü yok")
else:
    govde = mo.group(1)
    if re.search(r"===\s*false|!==\s*false|\btrue\s*\|\||\|\|\s*true", govde):
        ihlal.append(f"{KAPI}:{satir(kk, mo.start())}: K3 olc okunmamışı açık sayan koşul taşıyor")
    eklemeler = re.findall(r"\.add\('(\w+)'\)", govde)
    for g in KAPILAR:
        if eklemeler.count(g) != 1:
            ihlal.append(f"{KAPI}: K3 olc '{g}' kapısını tam bir kez eklemiyor ({eklemeler.count(g)})")
            continue
        sl = next(s for s in govde.split("\n") if f".add('{g}')" in s)
        kaynak = OLC_KAYNAK.get(g)
        if g in IOS_BAYRAK:
            dogru = re.match(r"\s*if\s*\(!bayrakAcik\(k\.bayraklar,\s*KAPI_BAYRAGI\.%s\)\)\s*\w+\.add" % g, sl)
        elif g == "gunlukGorevler":
            dogru = re.match(r"\s*if\s*\(!gorevlerAcik\(k\.%s\)\)\s*\w+\.add" % kaynak, sl)
        else:
            dogru = re.match(r"\s*if\s*\(k\.%s\?\.available\s*!==\s*true\)\s*\w+\.add" % kaynak, sl)
        if not dogru:
            ihlal.append(f"{KAPI}: K3 olc '{g}' sunucunun available'ından (okunmamış = kapalı) türemiyor")
    for g in eklemeler:
        if g not in KAPILAR:
            ihlal.append(f"{KAPI}: K3 olc kapsam dışı '{g}' ekliyor")
    if IOS_BAYRAK and not re.search(r"const bayrakAcik\s*=\s*\([^)]*\)[^=]*=>\s*(\w+)\s*!==\s*undefined\s*&&\s*bayrakAcikMi\(\1,", kk):
        ihlal.append(f"{KAPI}: K3 bayrakAcik okunmamış bayrak setini kapalı saymıyor (iOS flags[key] ?? false)")
    mh = re.search(r"export const useKapaliKapilar\s*=.*?\n\};", kk, re.S)
    if not mh or "olc(" not in mh.group(0):
        ihlal.append(f"{KAPI}: K3 useKapaliKapilar ölçümü olc'tan almıyor")
    else:
        for okuyucu in RN_GOZLEM:
            if okuyucu not in mh.group(0):
                ihlal.append(f"{KAPI}: K3 useKapaliKapilar {okuyucu} okuyucusunu gözlemiyor")

# K4
if cek is not None:
    for ad, desen in (
        ("kapı kümesi useKapaliKapilar'dan", r"=\s*useKapaliKapilar\(\)"),
        ("kapalı = kapının kümede olması", r"const kapali\s*=\s*kapiKapali\(s\.cip\.hedef,\s*\w+\)"),
        ("satirAcik = !kapali (iOS acik)", r"const satirAcik\s*=\s*!kapali\b"),
        ("kapalı satır basılmaz (iOS .disabled(!acik))", r"disabled=\{!satirAcik\}"),
        ("erişilebilirlik durumu disabled", r"accessibilityState=\{\{\s*disabled:\s*!satirAcik\s*\}\}"),
        ("etiket soluk (iOS acik ? rdlMetin : rdlSoluk)", r"renk=\{satirAcik \? r\.metin : r\.soluk\}"),
        ("CLOSED rozeti rozet rolünde", r"rol=\"rozet\"[^>]*>\s*\{kabukMetin\('kabuk\.kapi\.kapali'\)\}"),
        ("ipucu kabuk.kapi.ipucu", r"accessibilityHint=\{kapali \? kabukMetin\('kabuk\.kapi\.ipucu'\)"),
        ("› yalnız açık satırda", r"\{satirAcik \?[\s\S]{0,200}›[\s\S]{0,400}kabuk\.kapi\.kapali"),
    ):
        if not re.search(desen, ck):
            ihlal.append(f"{CEKMECE}: K4 {ad} yok")

# K5
yerel = {}
for d in ("en", "tr"):
    yol = f"src/localization/locales/{d}.json"
    try:
        yerel[d] = json.loads(oku(yol) or "{}")
    except json.JSONDecodeError:
        yerel[d] = {}
        ihlal.append(f"{yol}: K5 JSON çözülemedi")
    for k in ANAHTARLAR:
        v = yaprak(yerel[d], k)
        if v is None:
            ihlal.append(f"{yol}: K5 {k} yok")
        elif v != ios_dil[d][k]:
            ihlal.append(f"{yol}: K5 {k} iOS {IOS_REF} değeriyle aynı değil")
if metin is not None:
    rn_yedek = dict(re.findall(r"'(kabuk\.kapi\.\w+)':\s*'([^']*)'", kod(metin)))
    for k in ANAHTARLAR:
        if rn_yedek.get(k) != ios_yedek.get(k):
            ihlal.append(f"{METIN}: K5 {k} EN yedeği iOS SKKabukMetin.enYedek ile aynı değil")

# K6
if cek is not None and not re.search(r"if\s*\(acik\)\s*\{?\s*[^}]*\bkapilariTazele\(\)", ck):
    ihlal.append(f"{CEKMECE}: K6 çekmece açılışında kapilariTazele yok (iOS .onAppear kapilar.tazele)")
if not re.search(r"useEffect\(\(\)\s*=>\s*\{?\s*kapilariTazele\(\);?\s*\}?,\s*\[\]\)", kod(oku(KABUK) or "")):
    ihlal.append(f"{KABUK}: K6 kabuk kökü belirişinde kapilariTazele yok (iOS SKKokKatmani.kokGorundu)")
mz = re.search(r"export const kapilariTazele\s*=.*?\n\};", kk, re.S)
if not mz:
    ihlal.append(f"{KAPI}: K6 kapilariTazele yok")
else:
    for g, cagri in RN_TAZELE.items():
        if not re.search(cagri, mz.group(0)):
            ihlal.append(f"{KAPI}: K6 kapilariTazele '{g}' tazelemesini çağırmıyor")
for g, (dosya, sabit) in RN_FREN.items():
    mb = re.search(r"\b%s\s*=\s*([\d_]+)" % sabit, kod(oku(dosya) or ""))
    if not mb or int(mb.group(1).replace("_", "")) != IOS_FREN[g] * 1000:
        ihlal.append(f"{dosya}: K6 '{g}' bayatlık freni ({sabit}) iOS {IOS_FREN[g]} sn değil")

# K7
if rayk is not None:
    for ad, desen in (
        ("kapı kümesi useKapaliKapilar'dan", r"=\s*useKapaliKapilar\(\)"),
        ("kapalı = kapının kümede olması", r"const kapali\s*=\s*kapiKapali\(cip\.hedef,\s*\w+\)"),
        ("kapalı çip gitmez, söyler (iOS if kapali { kapaliSoyle })",
         r"onPress=\{\(\)\s*=>\s*\{\s*if\s*\(kapali\)\s*kapaliSoyle\(cip\);\s*else\s*\{\s*his\('light'\);\s*cipGit\(cip\);"),
        ("renk rdlSolukIkincil (iOS etkin ? vurgu : kapali ? solukIkincil : soluk)",
         r"renk=\{etkin \? r\.vurgu : kapali \? r\.solukIkincil : r\.soluk\}"),
        ("erişilebilirlik değeri kabuk.kapi.ipucu",
         r"accessibilityValue=\{\{\s*text:\s*kapali \? kabukMetin\('kabuk\.kapi\.ipucu'\)"),
    ):
        if not re.search(desen, rk):
            ihlal.append(f"{RAY}: K7 {ad} yok")
    if re.search(r"disabled=\{[^}]*kapali", rk):
        ihlal.append(f"{RAY}: K7 kapalı çip disabled — iOS basınca nedenini söyler (yalnız !hazir disabled)")
    ms = re.search(r"const kapaliSoyle\s*=\s*\(cip: SkCip\)\s*=>\s*\{(.*?)\n\};", rk, re.S)
    if not ms:
        ihlal.append(f"{RAY}: K7 kapaliSoyle yok")
    else:
        for ad, desen in (("uyarı haptiği (iOS .warning)", r"his\('uyari'\)"),
                          ("tost (iOS .showInAppToast)", r"SheetAPI\.open\(\s*'notice'"),
                          ("tost başlığı çipin adı", r"title:\s*skT\(cipDilAnahtari\(cip\),\s*cip\.ad\)"),
                          ("tost iletisi kabuk.kapi.ipucu", r"message:\s*kabukMetin\('kabuk\.kapi\.ipucu'\)")):
            if not re.search(desen, ms.group(1)):
                ihlal.append(f"{RAY}: K7 kapaliSoyle {ad} yok")
# A-5 (RN-toren-ses): `his.ts` tek adaptöre (`fx.his`) devreder; eşleme `fx.ts`
# `HAPTIK_TURU`nda yaşar. İki biçim de kabul: doğrudan eşleme ya da devir + adaptör eşlemesi.
_his = kod(oku(HIS) or "")
_dogrudan = re.search(r"tur === 'uyari'[^\n]*'notificationWarning'|'notificationWarning'[^\n]*tur === 'uyari'", _his)
_devir = re.search(r"=>\s*fx\.his\(tur\)", _his) and re.search(r"\buyari:\s*'notificationWarning'", kod(oku(FX) or ""))
if not (_dogrudan or _devir):
    ihlal.append(f"{HIS}: K7 his('uyari') uyarı haptiği (notificationWarning) değil")

if ihlal:
    for i in ihlal:
        print(f"   {i}")
    bitir(KIRMIZI, f"{AD}: {len(ihlal)} ihlal — sunucu kapıları iOS {IOS_REF} aynası değil")
bitir(YESIL, f"{AD}: {len(KAPILAR)}/{len(KAPILAR)} kapı iOS {IOS_REF} aynası (tablo · uç/bayrak · okunmamış=kapalı · "
             f"çekmece rolü · ray çipi rolü · dil · tazeleme)")
