#!/usr/bin/env python3
"""Çekmece sunucu kapıları — iOS `SKCipKapisi` + `SKKapiDurumu` + `SKCekmece` aynası (9c31896f).

Kök hastalık: çekmecede sunucu bayrağı KAPALI bir satır açık gibi çizilir ve
basılınca boş ekrana iner (ya da kapı sabit/her zaman açık yazılır, ya da
okunmamış veri açık sayılır). Kapsam (orkestra "ilerle", 2026-10-08): ORDERS ·
LIVE EVENTS · VIP · DAILY QUESTS. Ölçülen (dosya:satır + kural adı; değer basılmaz):

  K1  kapı tablosu: RN `CIP_KAPISI` (src/sk/kabuk/kapi.ts) kapsamdaki dört yol
      için iOS `SKCipKapisi.kapi(_ yol:)` ile BİREBİR (iOS kaynağından ayrıştırılır);
      RN iOS'un kapılamadığı yolu kapılamaz; dört yolun her biri çekmece
      sözleşmesinde bir `yol` satırı (ölü kapı yok)
  K2  kaynak = iOS kaynağı: her kapının iOS `SKKapiDurumu.olc` satırındaki
      view-model'i → onun `fetch()`inin servis çağrısı → `Endpoint(path:)`;
      RN kapının okuyucusu aynı ucu `apiClient.get('<uç>')` ile okur ve uç
      `server-rotalar.json`da var
  K3  ölçüm sunucudan türer, okunmamış = KAPALI: `olc` her kapıyı tam bir kez,
      yalnız `… !== true` ya da `!gorevlerAcik(…)` koşuluyla ekler (sabit küme,
      `=== false`, koşulsuz ekleme yok); kanca dört okuyucuyu `olc`a verir
  K4  çekmece rolü = iOS `satirDugmesi`: kapalı satır `disabled` (iOS
      `.disabled(!acik)` — basış haptik/kapanış/varış YOK), etiket soluk (iOS
      `acik ? rdlMetin : rdlSoluk`), `›` yerine `rozet` rolünde CLOSED,
      erişilebilirlik ipucu `kabuk.kapi.ipucu`; kapı kümesi `useKapaliKapilar`dan
  K5  dil: `kabuk.kapi.kapali` · `kabuk.kapi.ipucu` EN+TR iOS `SKKabuk.strings`
      değeriyle BİREBİR; RN EN yedeği iOS `SKKabukMetin.enYedek` ile aynı
  K6  çekmece açılınca kapılar tazelenir (iOS `.onAppear { kapilar.tazele() }`):
      `kapilariTazele` dört okuyucunun bayatlık frenli tazelemesini çağırır;
      ORDERS freni iOS `OrdersViewModel.fetchIfStale` eşiğiyle aynı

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
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir  # noqa: E402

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
IOS_VM = "CryptoHighway/ViewModel/{}.swift"
IOS_SERVIS = "CryptoHighway/Service/BackendService/{}.swift"

KAPI = "src/sk/kabuk/kapi.ts"
CEKMECE = "src/sk/kabuk/SkCekmece.tsx"
METIN = "src/sk/kabuk/kabukMetin.ts"
SOZLESME = "src/sk/kabuk/sozlesme/skDunya.json"
ROTALAR = "src/services/__contract__/server-rotalar.json"

# Kapsam: orkestranın adlandırdığı dört yol (SKYol adı).
KAPSAM = ["orders", "liveEvents", "vip", "dailyQuests"]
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
}
# Okuyucunun depo tarafı: o okuyucu ucu okuyan fonksiyonu gerçekten çağırıyor mu.
RN_DEPO = {
    "liveEvents": ("src/sk/ekranlar/sezon/depo.ts", r"useTakvimDeposu\s*=.*?await\s+takvimGetir\(\)"),
    "vip": ("src/sk/ekranlar/sezon/depo.ts", r"useVipDeposu\s*=.*?await\s+vipDurumuGetir\(\)"),
    "gunlukGorevler": ("src/store/questStore.ts", r"useQuestDurumu\s*=.*?await\s+questHomeOku\(\)"),
}
# `olc` satırı hangi kaynak alanını okumalı (KapiKaynaklari anahtarı).
OLC_KAYNAK = {"orders": "orders", "liveEvents": "takvim", "vip": "vip", "gunlukGorevler": "quest"}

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

kapi_ios = ios(IOS_KAPI)
olc_ios = re.search(r"static func olc\(\).*?\n    \}", kapi_ios, re.S)
if not olc_ios:
    bitir(OLCULEMEDI, f"{AD}: iOS SKKapiDurumu.olc bulunamadı")
IOS_UC = {}
for y in KAPSAM:
    g = IOS_TABLO[y]
    mm = re.search(r"if\s+(.+?)\s*\{\s*k\.insert\(\.%s\)\s*\}" % g, olc_ios.group(0))
    if not mm:
        bitir(OLCULEMEDI, f"{AD}: iOS olc '{g}' satırı bulunamadı")
    kosul = mm.group(1)
    vm = re.search(r"(\w+ViewModel)\.shared", kosul)
    if not vm:
        bitir(OLCULEMEDI, f"{AD}: iOS olc '{g}' bir view-model okumuyor")
    vmk = ios(IOS_VM.format(vm.group(1)))
    f = re.search(r"func fetch\(\)\s*\{(.*?)\n    \}", vmk, re.S)
    sc = f and re.search(r"\b(?!FirebaseAuth)(\w+Service)\.shared\.(\w+)\(", f.group(1))
    if not sc:
        bitir(OLCULEMEDI, f"{AD}: iOS {vm.group(1)}.fetch servis çağrısı bulunamadı")
    sv = ios(IOS_SERVIS.format(sc.group(1)))
    ep = re.search(r"func %s\(.*?Endpoint\(path:\s*\"([^\"]+)\",\s*method:\s*\.GET" % sc.group(2), sv, re.S)
    if not ep:
        bitir(OLCULEMEDI, f"{AD}: iOS {sc.group(1)}.{sc.group(2)} ucu bulunamadı")
    IOS_UC[g] = ep.group(1)
    # okunmamış = kapalı: iOS koşulu "true değil" biçiminde (`!x.available` · `!= true`)
    if not (kosul.startswith("!") or "!= true" in kosul):
        bitir(OLCULEMEDI, f"{AD}: iOS olc '{g}' koşulu okunmamışı kapalı saymıyor — kaynak değişmiş")

cek_ios = ios(IOS_CEKMECE)
for isaret in (r"let acik = satir\.hedef\.hazirMi && !kapali", r"\.disabled\(!acik\)",
               r"foregroundStyle\(acik \? Color\.rdlMetin : Color\.rdlSoluk\)",
               r"SKKabukMetin\.t\(\"kabuk\.kapi\.kapali\"\)\)\s*\.rdlYazi\(\.rozet\)",
               r"accessibilityHint\(kapali \? SKKabukMetin\.t\(\"kabuk\.kapi\.ipucu\"\)",
               r"kapilar\.tazele\(\)"):
    if not re.search(isaret, cek_ios):
        bitir(OLCULEMEDI, f"{AD}: iOS {IOS_CEKMECE} kapalı satır işareti yok ({isaret[:30]}…) — kaynak değişmiş")
ios_dil = {d: ios_strings(ios(p)) for d, p in IOS_DIL.items()}
ios_yedek = dict(re.findall(r'"(kabuk\.kapi\.\w+)":\s*"([^"]*)"', ios(IOS_METIN)))
for k in ANAHTARLAR:
    for d in ("en", "tr"):
        if k not in ios_dil[d]:
            bitir(OLCULEMEDI, f"{AD}: iOS {d} '{k}' yok — kaynak değişmiş")
ios_bayatlik = re.search(r"func fetchIfStale\(\).*?< (\d+)", ios(IOS_VM.format("OrdersViewModel")), re.S)
if not ios_bayatlik:
    bitir(OLCULEMEDI, f"{AD}: iOS OrdersViewModel.fetchIfStale eşiği bulunamadı")

# ── RN ölçümü ────────────────────────────────────────────────────────────
ihlal = []
kapi = oku(KAPI)
cek = oku(CEKMECE)
metin = oku(METIN)
for yol, mt in ((KAPI, kapi), (CEKMECE, cek), (METIN, metin)):
    if mt is None:
        ihlal.append(f"{yol}: dosya yok")
kk = kod(kapi or "")
ck = kod(cek or "")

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
for y in KAPSAM:
    g = IOS_TABLO[y]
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
    if g in RN_DEPO:
        dd, dp = RN_DEPO[g]
        if not re.search(dp, kod(oku(dd) or ""), re.S):
            ihlal.append(f"{dd}: K2 '{g}' deposu ucu okuyan fonksiyonu çağırmıyor")

# K3
mo = re.search(r"export const olc\s*=.*?=>\s*\{(.*?)\n\};", kk, re.S)
if not mo:
    ihlal.append(f"{KAPI}: K3 olc ölçümü yok")
else:
    govde = mo.group(1)
    if re.search(r"===\s*false|!==\s*false|\btrue\s*\|\||\|\|\s*true", govde):
        ihlal.append(f"{KAPI}:{satir(kk, mo.start())}: K3 olc okunmamışı açık sayan koşul taşıyor")
    eklemeler = re.findall(r"\.add\('(\w+)'\)", govde)
    for y in KAPSAM:
        g = IOS_TABLO[y]
        if eklemeler.count(g) != 1:
            ihlal.append(f"{KAPI}: K3 olc '{g}' kapısını tam bir kez eklemiyor ({eklemeler.count(g)})")
            continue
        sl = next(s for s in govde.split("\n") if f".add('{g}')" in s)
        kaynak = OLC_KAYNAK[g]
        if g == "gunlukGorevler":
            dogru = re.match(r"\s*if\s*\(!gorevlerAcik\(k\.%s\)\)\s*\w+\.add" % kaynak, sl)
        else:
            dogru = re.match(r"\s*if\s*\(k\.%s\?\.available\s*!==\s*true\)\s*\w+\.add" % kaynak, sl)
        if not dogru:
            ihlal.append(f"{KAPI}: K3 olc '{g}' sunucunun available'ından (okunmamış = kapalı) türemiyor")
    for g in eklemeler:
        if g not in [IOS_TABLO[y] for y in KAPSAM]:
            ihlal.append(f"{KAPI}: K3 olc kapsam dışı '{g}' ekliyor")
    mh = re.search(r"export const useKapaliKapilar\s*=.*?\n\};", kk, re.S)
    if not mh or "olc(" not in mh.group(0):
        ihlal.append(f"{KAPI}: K3 useKapaliKapilar ölçümü olc'tan almıyor")
    else:
        for okuyucu in ("useTakvimDeposu", "useVipDeposu", "useQuestDurumu", "ORDERS_ANAHTAR.standings"):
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
mz = re.search(r"export const kapilariTazele\s*=.*?\n\};", kk, re.S)
if not mz:
    ihlal.append(f"{KAPI}: K6 kapilariTazele yok")
else:
    for cagri in (r"useTakvimDeposu\.getState\(\)\.tazeyseGetir\(\)", r"useVipDeposu\.getState\(\)\.tazeyseGetir\(\)",
                  r"useQuestDurumu\.getState\(\)\.fetchIfStale\(\)", r"ordersTazele\(\)"):
        if not re.search(cagri, mz.group(0)):
            ihlal.append(f"{KAPI}: K6 kapilariTazele {cagri.split(chr(92))[0]} tazelemesini çağırmıyor")
mb = re.search(r"ORDERS_BAYATLIK_MS\s*=\s*([\d_]+)", kk)
if not mb or int(mb.group(1).replace("_", "")) != int(ios_bayatlik.group(1)) * 1000:
    ihlal.append(f"{KAPI}: K6 ORDERS bayatlık freni iOS {ios_bayatlik.group(1)} sn değil")

kapsam_disi = sorted({g for y, g in IOS_TABLO.items() if y not in KAPSAM})
if ihlal:
    for i in ihlal:
        print(f"   {i}")
    bitir(KIRMIZI, f"{AD}: {len(ihlal)} ihlal — çekmece kapısı iOS {IOS_REF} aynası değil")
bitir(YESIL, f"{AD}: 4/4 kapı iOS {IOS_REF} aynası (tablo · uç · okunmamış=kapalı · rol · dil · tazeleme); "
             f"kapsam dışı ölçülen iOS kapıları: {', '.join(kapsam_disi)}")
