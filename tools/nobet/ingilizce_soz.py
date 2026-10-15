#!/usr/bin/env python3
"""İNGİLİZCE SÖZ nöbeti — büyük harf kelime düzeyinde (KARAR 110 (e) eki · RN Blok 324).

Bulgu (RN 320): TR uygulamada karışık Türkçe cümle `buyukHarf(…, 'dil')` ile
büyürken içindeki İngilizce kalan söz de Türkçe kuralla büyüyordu: LFA
«🔥 FİRE YIĞINI» (EN "FIRE STACKS"; KARAR 107 «fire yığını»). KARAR 110 (e) eki:
İngilizce kalan söz (eşya/özellik adı; KARAR 57 "İngilizce kalanlar" + KARAR 105
katalog adları) **kelime düzeyinde yerelsiz** büyür («🔥 FIRE YIĞINI»), Türkçe
sözler Türkçe kuralla («YIĞINI»). Liste TEK kaynaktan, iOS ile bayt bayt aynı.

LİSTE: `src/sk/harf/ingilizce-sozler.json` = `{"katalog": […], "karar": […]}`
(bu betiğin `--yaz`ı üretir; elle yazılmaz). Biçim ve kural iOS Blok 323
`CryptoHighway/Utils/BuyukHarf.swift › enum IngilizceSozler` +
`tools/i18n/ingilizce_soz_323_guard.py` ile AYNI (iOS önce tanımladı; RN uyar):
  katalog  Server katalog adlarının sözleri (DB `Item.name`, KARAR 105) —
           kanonik seed hattı: `item.seed.json` (`name`, itemCode'lu) ·
           `start.ts` (`itemCode: 'X', name: 'Y'`) · `sk-items.seed.ts` ·
           `coin-esyalari.seed.ts` (`COIN_ADI`). Söz = `[A-Za-z0-9]+`, en az 2
           karakter, en az bir harf; yazım olduğu gibi (APS · of · H2O).
           Server adı ASCII değilse liste kurulmaz (karar gerekir).
  karar    katalogda olmayan KARAR'lı İngilizce kalanlar — `KARAR_SOZLERI`
           (iOS 323 `KARAR_SOZLERI` ile bayt bayt; dayanağıyla).
  biçim    her dizi kod noktası sırasında, tekrarsız; katalog ∩ karar = ∅.
  ölçü     kanonik metin `"\\n".join(katalog) + "\\n--\\n" + "\\n".join(karar)`,
           sha256 ilk 16 hane (iOS yeşil satırında aynı imza basılır).
Eşleşme (harf.ts · iOS `IngilizceSozler.iceriyor`): söz = harf/rakam dizisi,
büyük-küçük harf duyarsız; tam söz ya da İngilizce çoğulu (söz + s: «Coins»).

Denetimler:
  S1 liste dosyası var, kanonik baytlarda; iki dizi sıralı/tekrarsız/`^[A-Za-z0-9]+$`
  S2 katalog = Server sözleri (iki yön) · karar = `KARAR_SOZLERI` · kesişim 0 ·
     KARAR 57 "İngilizce kalanlar"ın her sözü (`KARAR57_TERIMLER`, Blok 327) listede ·
     imza = `LISTE_IMZASI` (iOS L5) · Server okunamazsa ⚪
  S3 `src/sk/harf/harf.ts` listeyi içe aktarır ve `buyukHarfDilde` onu okur;
     ikinci İngilizce söz listesi 0
  S4 kaynakta (TR katalogları + `src/**` TS/TSX, yorumsuz; testler hariç)
     İngilizce sözün noktalı İ'li yazımı 0 («FİRE», «ANCİENT», «PRİMAL»; Blok 327: «FİRST» ·
     «STRİKE» · «SNİPER» · «AGAİN»); söz ölçüsü liste ∪ KARAR 57 sözleri
  S5 iOS listesi (iOS kökü `kardes_kaynak("IOS")`; ref `SK_HARF_IOS_REF` → yoksa
     `kardes_kaynak` ref'i (SK_IOS_REF / varsayılan dal) → `origin/sk-ios-kesme-317`; `BuyukHarf.swift` `katalog`/`karar`)
     ile kanonik metin bayt bayt aynı; iOS listesi henüz yoksa ⚪ ölçülemedi
Davranış jest'tedir: `src/sk/harf/__tests__/harf.test.tsx` (iOS çapa cümleleri,
her sözün TR büyütmesi, bütün TR katalogları: İngilizce sözde İ 0 · yalnız İ→I
değişir) + `src/store/LFA/__tests__/ekran.test.tsx` («🔥 FIRE YIĞINI»).

Sayım Python `re` (UTF-8) ile — `git grep -i` Türkçe harfi katlamaz (TR sayım tuzağı).
`--yaz` listeyi yeniden üretir.
"""
import hashlib
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KIRMIZI, KOK, OLCULEMEDI, YESIL, bitir, izlenen_dosyalar, kardes_kaynak  # noqa: E402
from sayi_bicim import yorumsuz  # noqa: E402

LISTE = "src/sk/harf/ingilizce-sozler.json"
HARF = "src/sk/harf/harf.ts"

# karar — katalogda olmayan İngilizce kalanlar, dayanağıyla (DERSLER.md).
# iOS `tools/i18n/ingilizce_soz_323_guard.py › KARAR_SOZLERI` ile AYNI; S5 iki
# tarafın listesini bayt bayt karşılaştırır.
# Blok 327 (iOS c57542e9; KARAR 57 c · 60 e · 110 e eki): KARAR 57 "İngilizce kalanlar"
# listesinin bütün sözleri (kaynak web `CryptoHighwayApp-tr/karne/web/tr-taslak/SOZLUK.md:15`;
# 57 c vesting · VESTED, 60 e Daily Streak). Söz yazımı listedeki İLK geçişiyle. 13 → 58.
KARAR_SOZLERI = {
    "AI": "KARAR 57 İngilizce kalanlar (SK·AI)",
    "Again": "KARAR 57 İngilizce kalanlar (Laser Focus Again)",
    "Ancient": "KARAR 110 (e) basamak adı («ANCİENT» 0)",
    "Arcade": "KARAR 57 İngilizce kalanlar",
    "Arena": "KARAR 57 İngilizce kalanlar (PvP Arena)",
    "BTC": "KARAR 57 İngilizce kalanlar (BTC Fall · varlık kodu)",
    "Bonding": "KARAR 57 İngilizce kalanlar (Bonding curve)",
    "DEV": "KARAR 57 İngilizce kalanlar",
    "DUMPING": "KARAR 57 İngilizce kalanlar",
    "Daily": "KARAR 60 (Daily Streak)",
    "ELO": "KARAR 57 İngilizce kalanlar",
    "ETH": "KARAR 57 İngilizce kalanlar (varlık kodu)",
    "Fall": "KARAR 57 İngilizce kalanlar (Merge Fall · BTC Fall)",
    "First": "KARAR 57 İngilizce kalanlar (First Strike)",
    "Focus": "KARAR 57 İngilizce kalanlar (Laser Focus Again)",
    "Founder": "KARAR 59 (l)",
    "Fun": "KARAR 23 (b) (Fun/Ranked)",
    "JUP": "KARAR 57 İngilizce kalanlar (varlık kodu)",
    "KEYS": "KARAR 57 İngilizce kalanlar",
    "LFA": "KARAR 57 İngilizce kalanlar",
    "LFK": "KARAR 57 İngilizce kalanlar",
    "LOCK": "KARAR 57 İngilizce kalanlar (LOCK-ON)",
    "LONG": "KARAR 57 İngilizce kalanlar",
    "LUCKY": "KARAR 57 İngilizce kalanlar (LUCKY STRIKE)",
    "Laser": "KARAR 57 İngilizce kalanlar (Laser Focus Again)",
    "Legendary": "KARAR 57 İngilizce kalanlar (Primal Ancient Legendary)",
    "Merge": "KARAR 57 İngilizce kalanlar (Merge Fall)",
    "Mugetsu": "KARAR 105 (a) (LFA zirve derecesi)",
    "ON": "KARAR 57 İngilizce kalanlar (LOCK-ON)",
    "PUMPING": "KARAR 57 İngilizce kalanlar",
    "Paragon": "KARAR 110 (e) basamak adı",
    "PnL": "KARAR 110 (c)",
    "Primal": "KARAR 110 (e) basamak adı",
    "PvP": "KARAR 57 İngilizce kalanlar (PvP Arena)",
    "Ranked": "KARAR 23 (b) (Fun/Ranked)",
    "SHORT": "KARAR 57 İngilizce kalanlar",
    "SK": "KARAR 57 İngilizce kalanlar (SK·AI)",
    "SOL": "KARAR 57 İngilizce kalanlar (varlık kodu)",
    "Standard": "KARAR 110 (e) basamak adı",
    "Streak": "KARAR 60 (Daily Streak · STREAK)",
    "Strike": "KARAR 57 İngilizce kalanlar (First Strike · LUCKY STRIKE)",
    "VIRTUAL": "KARAR 57 İngilizce kalanlar (VIRTUAL $; TR adı SANAL $ — KARAR 52 g, DERSLER.md:93 notu: VIRTUAL $ yalnız EN için)",
    "Vested": "KARAR 57 (c)",
    "Vesting": "KARAR 57 (c)",
    "anti": "KARAR 57 İngilizce kalanlar (anti-sniper)",
    "curve": "KARAR 57 İngilizce kalanlar (Bonding curve)",
    "loss": "KARAR 57 İngilizce kalanlar (stop-loss)",
    "mark": "KARAR 57 İngilizce kalanlar",
    "nonce": "KARAR 57 İngilizce kalanlar",
    "profit": "KARAR 57 İngilizce kalanlar (take-profit)",
    "pump": "KARAR 57 İngilizce kalanlar",
    "royale": "KARAR 57 İngilizce kalanlar",
    "rug": "KARAR 57 İngilizce kalanlar",
    "sniper": "KARAR 57 İngilizce kalanlar (anti-sniper)",
    "stop": "KARAR 57 İngilizce kalanlar (trailing stop · stop-loss)",
    "take": "KARAR 57 İngilizce kalanlar (take-profit)",
    "token": "KARAR 57 İngilizce kalanlar",
    "trailing": "KARAR 57 İngilizce kalanlar (trailing stop)",
}
# KARAR 57 "İngilizce kalanlar" terimleri (iOS `KARAR57_TERIMLER` ile aynı; SOZLUK.md:15 sırası). Her terimin
# her sözü (`[A-Za-z0-9]+`, 2+ karakter) katalog ∪ karar içinde olmalı (S2) ve S4 ölçüsü listeden
# bağımsız bu sözleri de sayar (liste söz düşürse de «FİRST» görünür).
KARAR57_TERIMLER = (
    "Fun", "Ranked", "FUN", "RANKED", "VIRTUAL $", "KEYS", "gold", "H2O", "LONG", "SHORT",
    "PnL", "PNL", "ELO", "Arcade", "Merge Fall", "BTC Fall", "PvP Arena", "royale",
    "Satoshi’s Keyboard", "Master", "Quantum Reforge", "Quantum Reforge Master", "reforge",
    "Copy Scroll", "Boost Scroll", "Paragon", "Ancient", "Legendary", "Primal Ancient Legendary",
    "First Strike", "trailing stop", "stop-loss", "take-profit", "nonce", "SK·AI", "LFK", "LFA",
    "Laser Focus Again", "LOCK-ON", "LUCKY STRIKE", "pump", "rug", "RUG", "DEV", "PUMPING",
    "DUMPING", "Bonding curve", "anti-sniper", "BTC", "ETH", "SOL", "JUP", "coin", "token", "mark",
    "vesting", "VESTED", "Daily Streak",
)
# iOS L5 — liste imzası (kanonik metnin sha256 ilk 16'sı); liste değişince imza BİLEREK güncellenir.
LISTE_IMZASI = "6ed39f36501ad6cf"


def sozler(ad):
    return [p for p in re.findall(r"[A-Za-z0-9]+", ad) if len(p) >= 2 and re.search(r"[A-Za-z]", p)]


def kanonik_metin(katalog, karar):
    return "\n".join(katalog) + "\n--\n" + "\n".join(karar)


def imza(katalog, karar):
    return hashlib.sha256(kanonik_metin(katalog, karar).encode("utf-8")).hexdigest()[:16]


def dosya_baytlari(katalog, karar):
    return json.dumps({"katalog": katalog, "karar": karar}, ensure_ascii=False, indent=2) + "\n"


# ── Server kökü (klasik_katalog ile aynı kural) ──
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


def server_adlari():
    """Kanonik seed hattının eşya adları, kaynağa göre (iOS 323 `server_adlari` ile aynı desenler)."""
    out, notlar = {}, []
    t = sv_oku("src/seed/item.seed.json")
    if t is not None:
        out["item.seed.json"] = [s["name"] for s in json.loads(t)
                                 if isinstance(s, dict) and isinstance(s.get("name"), str) and s.get("itemCode")]
    t = sv_oku("src/seed/start.ts")
    if t is not None:
        out["start.ts"] = [m[1] for m in re.findall(r"itemCode:\s*'([A-Z0-9_]+)',\s*name:\s*'([^']*)'", t)]
        for capa, ne in ((r"readSeed<[\s\S]*?>\(\s*'item\.seed\.json'\s*\)", "item.seed.json okuması"),
                         (r"await\s+seedSkItems\(", "seedSkItems çağrısı"),
                         (r"await\s+seedCoinEsyalari\(", "seedCoinEsyalari çağrısı")):
            if not re.search(capa, t):
                notlar.append(f"S2 kanonik hat: start.ts'te {ne} yok — kaynak listesi yeniden ölçülmeli")
    t = sv_oku("src/seed/sk-items.seed.ts")
    if t is not None:
        out["sk-items.seed.ts"] = [a or b for _, a, b in re.findall(
            r"itemCode:\s*'([A-Z0-9_]+)',\s*name:\s*(?:'([^']*)'|\"([^\"]*)\")", t)]
    t = sv_oku("src/seed/coin-esyalari.seed.ts")
    if t is not None:
        m = re.search(r"const\s+COIN_ADI\s*:[^=]*=\s*\{(.*?)\};", t, re.S)
        out["coin-esyalari.seed.ts"] = re.findall(r"[A-Z0-9]+:\s*'([^']*)'", m.group(1)) if m else []
    return out, notlar


def server_sozleri():
    """(söz kümesi | None, kırmızı notlar, ölçülemedi notları)."""
    kaynaklar, notlar = server_adlari()
    olc, kume = [], set()
    for kaynak, alt in (("item.seed.json", 20), ("start.ts", 6), ("sk-items.seed.ts", 4), ("coin-esyalari.seed.ts", 5)):
        adlar = kaynaklar.get(kaynak)
        if adlar is None:
            olc.append(f"S2 Server {kaynak} okunamadı ({SV_KOK}) — SK_SUNUCU_KOK")
            continue
        if len(adlar) < alt:
            notlar.append(f"S2 VAKUM Server {kaynak} {len(adlar)} ad < {alt}")
        for a in adlar:
            if not a.isascii():
                notlar.append(f"S2 Server adı ASCII değil: «{a}» ({kaynak}) — İngilizce mi? karar gerekir")
                continue
            kume.update(sozler(a))
    return (None if olc else kume), notlar, olc


# ── S5 iOS listesi ──
def swift_dizi(swift, ad):
    m = re.search(r"static\s+let\s+" + ad + r"\s*:\s*\[String\]\s*=\s*\[(.*?)\]", swift, re.S)
    return re.findall(r'"([^"]*)"', m.group(1)) if m else None


def ios_listesi():
    ks = kardes_kaynak("IOS")
    kok = ks["kok"]
    env = os.environ.get("SK_HARF_IOS_REF")
    # filo ref'i (`SK_IOS_REF`, yoksa yardımcının varsayılan dalı) → iOS 323 dalı (sk'ye inene dek)
    for ref in ([env] if env else [ks["ref"], "origin/sk-ios-kesme-317"]):
        yol = "CryptoHighway/Utils/BuyukHarf.swift"
        r = subprocess.run(["git", "-C", kok, "show", f"{ref}:{yol}"], capture_output=True, text=True)
        if r.returncode != 0:
            continue
        katalog, karar = swift_dizi(r.stdout, "katalog"), swift_dizi(r.stdout, "karar")
        if katalog is not None and karar is not None and "enum IngilizceSozler" in r.stdout:
            sha = subprocess.run(["git", "-C", kok, "rev-parse", "--short=8", ref], capture_output=True, text=True).stdout.strip()
            return f"{ref} ({sha})", katalog, karar
    return None


# ── S4: noktalı İ'li İngilizce söz ──
def listede(tok, kume):
    t = tok.replace("İ", "I").lower()
    return t in kume or (len(t) > 2 and t.endswith("s") and t[:-1] in kume)


def i_isabetleri(kume):
    out = []
    for yol in izlenen_dosyalar("src/**/*.json", "src/**/*.ts", "src/**/*.tsx"):
        if "__tests__" in yol or "__vektor__" in yol or re.search(r"\.test\.tsx?$", yol):
            continue
        with open(os.path.join(KOK, yol), encoding="utf-8") as f:
            metin = f.read()
        if "İ" not in metin:
            continue
        if not yol.endswith(".json"):
            metin = yorumsuz(metin)
        for m in re.finditer(r"[^\W_]+", metin):
            t = m.group(0)
            if "İ" in t and listede(t, kume):
                out.append(f"{yol}:{metin.count(chr(10), 0, m.start()) + 1} «{t}»")
    return out


def main():
    kirmizi, olculemedi = [], []
    sv, sv_not, sv_olc = server_sozleri()

    if "--yaz" in sys.argv:
        if sv is None or sv_not:
            bitir(KIRMIZI, f"ingilizce_soz --yaz: Server kaynağı eksik/bozuk — {' · '.join(sv_olc + sv_not)}")
        katalog = sorted(sv)
        karar = sorted(KARAR_SOZLERI)
        with open(os.path.join(KOK, LISTE), "w", encoding="utf-8") as f:
            f.write(dosya_baytlari(katalog, karar))
        print(f"yazıldı: {LISTE} (katalog {len(katalog)} · karar {len(karar)} · sha256 {imza(katalog, karar)})")
        return

    # S1
    katalog = karar = None
    yol = os.path.join(KOK, LISTE)
    if not os.path.isfile(yol):
        kirmizi.append(f"S1 {LISTE} yok — liste tek kaynak (`--yaz` ile üret)")
    else:
        with open(yol, encoding="utf-8") as f:
            ham = f.read()
        try:
            v = json.loads(ham)
        except ValueError:
            v = None
        if not (isinstance(v, dict) and set(v) == {"katalog", "karar"}
                and all(isinstance(v[k], list) and all(isinstance(x, str) for x in v[k]) for k in v)):
            kirmizi.append(f"S1 {LISTE} `{{\"katalog\": [...], \"karar\": [...]}}` biçiminde değil")
        else:
            katalog, karar = v["katalog"], v["karar"]
            for ad, d in (("katalog", katalog), ("karar", karar)):
                if d != sorted(d):
                    kirmizi.append(f"S1 {ad} kod noktası sırasında değil")
                if len(d) != len(set(d)):
                    kirmizi.append(f"S1 {ad} tekrar taşıyor: {sorted({x for x in d if d.count(x) > 1})}")
                kotu = [x for x in d if not re.fullmatch(r"[A-Za-z0-9]+", x)]
                if kotu:
                    kirmizi.append(f"S1 {ad} biçim dışı söz: {kotu[:6]}")
            if ham != dosya_baytlari(katalog, karar):
                kirmizi.append("S1 liste kanonik baytlarda değil (indent 2 · sonda \\n) — `--yaz`")

    # S2
    kirmizi += sv_not
    olculemedi += sv_olc
    if katalog is not None:
        if sv is not None:
            eksik, fazla = sorted(sv - set(katalog)), sorted(set(katalog) - sv)
            if eksik:
                kirmizi.append(f"S2 Server'da var, katalogda yok: {eksik[:12]}")
            if fazla:
                kirmizi.append(f"S2 katalogda var, Server kataloğunda yok: {fazla[:12]}")
        if karar != sorted(KARAR_SOZLERI):
            kirmizi.append(f"S2 karar ≠ KARAR_SOZLERI: eksik {sorted(set(KARAR_SOZLERI) - set(karar))} · "
                           f"fazla {sorted(set(karar) - set(KARAR_SOZLERI))}")
        ortak = sorted({w.lower() for w in katalog} & {w.lower() for w in karar})
        if ortak:
            kirmizi.append(f"S2 iki dizide birden: {ortak} (bir sözün tek evi var; büyük/küçük harf duyarsız)")
        liste_kucuk = {w.lower() for w in katalog + karar}
        k57_eksik = sorted({w for terim in KARAR57_TERIMLER for w in sozler(terim) if w.lower() not in liste_kucuk},
                           key=str.lower)
        if k57_eksik:
            kirmizi.append(f"S2 KARAR 57 İngilizce kalan söz listede yok: {k57_eksik}")
        if imza(katalog, karar) != LISTE_IMZASI:
            kirmizi.append(f"S1 liste imzası {imza(katalog, karar)} ≠ LISTE_IMZASI {LISTE_IMZASI} (iOS L5)")

    # S3
    with open(os.path.join(KOK, HARF), encoding="utf-8") as f:
        harf = yorumsuz(f.read())
    ice = re.search(r"import\s+(\w+)\s+from\s+'\./ingilizce-sozler\.json'", harf)
    if not ice:
        kirmizi.append(f"S3 {HARF} `./ingilizce-sozler.json`ı içe aktarmıyor")
    else:
        j = ice.group(1)
        kume_ad = re.search(rf"const\s+(\w+)\s*(?::[^=]+)?=\s*new Set<string>\([^;]*\b{j}\.katalog\b[^;]*\b{j}\.karar\b",
                            harf, re.S)
        govde = re.search(r"export const buyukHarfDilde\b(.*?)\n\n", harf, re.S)
        if not kume_ad:
            kirmizi.append(f"S3 {HARF} liste kümesi (`new Set<string>(…{j}.katalog…{j}.karar…)`) yok")
        else:
            ad = kume_ad.group(1)
            # Kümeyi okuyan yardımcılar zinciri (`ingilizceMi` → `trSoz`); buyukHarfDilde bunlardan birini okur.
            tanimlar = {m.group(1): m.group(2) for m in
                        re.finditer(r"\nconst\s+(\w+)\s*=(.*?)(?=\n\n|\n/\*\*|\nexport|\Z)", harf, re.S)}
            okuyan, degisti = {ad}, True
            while degisti:
                degisti = False
                for n, g in tanimlar.items():
                    if n not in okuyan and any(re.search(rf"\b{o}\b", g) for o in okuyan):
                        okuyan.add(n)
                        degisti = True
            if not govde or not any(re.search(rf"\b{o}\b", govde.group(1)) for o in okuyan):
                kirmizi.append(f"S3 {HARF} `buyukHarfDilde` İngilizce söz kümesini ({ad}) okumuyor")
    for y in izlenen_dosyalar("src/**/*.ts", "src/**/*.tsx"):
        if "__tests__" in y or y == HARF:
            continue
        with open(os.path.join(KOK, y), encoding="utf-8") as f:
            ikinci = re.search(r"(?:const|let)\s+\w*(?:INGILIZCE|[Ii]ngilizce)\w*\s*(?::[^=]+)?=\s*(?:new Set|\[)",
                               yorumsuz(f.read()))
        if ikinci:
            kirmizi.append(f"S3 ikinci İngilizce söz listesi: {y}")

    # S4
    if katalog is not None:
        k57_kume = {w.lower() for terim in KARAR57_TERIMLER for w in sozler(terim)}
        isabet = i_isabetleri({w.lower() for w in katalog + karar} | k57_kume)
        if isabet:
            kirmizi.append(f"S4 İngilizce sözde noktalı İ {len(isabet)}: {' · '.join(isabet[:6])}")

    # S5
    ios = ios_listesi()
    if ios is None:
        olculemedi.append("S5 iOS `IngilizceSozler` (katalog/karar) bulunamadı — iOS 323 push'lanmadı; "
                          "karşılaştırma ölçülemedi (`git -C IOS fetch origin` sonrası yeniden koş)")
    elif katalog is not None:
        ref, ik, ir = ios
        if kanonik_metin(ik, ir) != kanonik_metin(katalog, karar):
            kirmizi.append(
                f"S5 iOS {ref} ≠ RN — iOS imza {imza(ik, ir)} · RN {imza(katalog, karar)}; "
                f"katalog yalnız RN {sorted(set(katalog) - set(ik))[:8]} · yalnız iOS {sorted(set(ik) - set(katalog))[:8]}; "
                f"karar yalnız RN {sorted(set(karar) - set(ir))[:8]} · yalnız iOS {sorted(set(ir) - set(karar))[:8]}")
        else:
            print(f"  S5 iOS {ref} = RN bayt bayt (sha256 {imza(katalog, karar)})")

    ozet = (f"katalog {len(katalog or [])} = Server {len(sv) if sv is not None else '?'} · karar {len(karar or [])} · "
            f"sha256 {imza(katalog or [], karar or [])}")
    if kirmizi:
        for k in kirmizi:
            print(f"  {k}")
        for o in olculemedi:
            print(f"  ⚪ {o}")
        bitir(KIRMIZI, f"ingilizce_soz: {len(kirmizi)} kırmızı [{ozet}]")
    if olculemedi:
        for o in olculemedi:
            print(f"  {o}")
        bitir(OLCULEMEDI, f"ingilizce_soz: {len(olculemedi)} ölçülemedi [{ozet}]")
    bitir(YESIL, f"ingilizce_soz: liste Server + KARAR ile eşit, iOS ile bayt bayt aynı, "
                 f"İngilizce sözde noktalı İ 0 [{ozet}]")


if __name__ == "__main__":
    main()
