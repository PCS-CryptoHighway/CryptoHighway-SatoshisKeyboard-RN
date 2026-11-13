#!/usr/bin/env python3
"""CANLI DİL (Reader 2026-10-06, plan §0.3 "Canlı dil"; Server `tests/sk/canli-dil.test.ts` ikizi).

Reader aynen: "Live Data - Virtual $ yazacaktı, bayat fiyat ne dostum simülasyondan
daha iğrenç bir kelime · canlı ve gerçek dünyada olduklarını hissetmeleri gerekiyor."

Oyuncuya giden RN metninde "simulated / simulation / simülasyon / simüle / demo /
stale / bayat / replayed price / SIM rozeti / · sim eki" kalmaz; ne olduğu söylenir
(Live Data · Virtual $ / Canlı veri · Sanal $, IN-GAME / OYUN İÇİ, · virtual $ / · sanal $).
"asla X değil" inkâr cümlesi de kurulmaz (kelimeyi yine okutur) — desen onu da yakalar.

Ne taranır — OYUNCU DİZESİ, kod adı değil:
  · JSON: her dize değeri (src/**, istisnalar aşağıda).
  · TS/TSX/JS: yorumlar ayıklanır; dize sabitleri ('…', "…", `…`) + JSX metni.
    `staleTime`, `BAYATLIK_MS`, `bayatsaOku` gibi kod adları dize değildir, taranmaz.
İstisnalar (gerekçeli, dar):
  · `__tests__/`, `*.test.*` — test kendi yasak sözünü anar.
  · `src/services/__contract__/` — sunucu sözleşme defteri (inşaatçı notu, ekrana düşmez).
  · `src/sk/ekranlar/train/sozlesme/sunucu.ts` — Server `train.schema.ts`ten ÜRETİLMİŞ tel sözleşmesi (R-P): yalnız
    tip, şema adı ve Server'ın tel değerleri (`CANLI_BAYAT` gibi `details.neden` kodları); oyuncu metni katalogdan
    gelir, bu dosyadan ekrana dize düşmez (Server'ın kendi şeması da aynı kodu taşır). Elle yazım yok (`--dogrula`).
  · ⓘ `urun` · `kararRef` alanları — inşaatçı notu; `SkBilgiKatalog.ts` ve
    `terminal/bilgi/katalog.ts` tipte taşımaz (Server nöbetiyle aynı istisna).

Rol kuralı (Server ile aynı): "Live Data · Virtual $" çipi yalnız dört biçimde
(Live Data · Virtual $ · LIVE DATA · VIRTUAL $ · Canlı veri · Sanal $ · CANLI VERİ · SANAL $);
slogan parçası geçen dize kanonik sloganı birebir taşır.
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, YESIL, KIRMIZI, bitir, izlenen_dosyalar  # noqa: E402

# TR büyük harf ayrıca: Python re.I "İ"yi "i"ye katlamaz (Server 2026-10-07 dersi).
YASAK = re.compile(
    r"simulat|simülasyon|simulasyon|simüle|\bsimule|SİMÜL|SIMÜL|\bdemo\b|\bstale\b|bayat|BAYAT"
    r"|replayed price|tekrar oynatılmış|· ?sim\b",
    re.I,
)
# SIM rozeti büyük harfle (→ IN-GAME / OYUN İÇİ); küçük "sim" çeviri anahtarında
# kod adıdır (`pro.sim.watermark`), oyuncuya gitmez.
SIM_ROZET = re.compile(r"\bSIM\b")
CIP = re.compile(r"live data · virtual \$|canl[ıiIİ] ver[iİI] · sanal \$", re.I)
CIP_IZINLI = {"Live Data · Virtual $", "LIVE DATA · VIRTUAL $", "Canlı veri · Sanal $", "CANLI VERİ · SANAL $"}
SLOGAN = ("Live Data · Virtual Money · Real Discipline", "Canlı Veri · Sanal Para · Gerçek Disiplin")
SLOGAN_PARCASI = re.compile(r"real discipline|gerçek disiplin|virtual money ·|sanal para ·", re.I)
ATLA_ANAHTAR = {"urun", "kararRef"}

# SANAL $ SATILMAZ (Server tur 8 madde 5 ikizi; Reader 2026-10-07 "Şartlar §2'yi düzelt").
# Ölçüldü: hiçbir ücretli ürün sanal $ vermez (Server `economy.service.ts` P1X_FORBIDDEN_SOURCES).
# Sanal $'ı (eski adları USD / P1X dahil) satın alınabilir / edinilebilir gösteren, "daha fazla
# USD al" diyen, "USD paketi" sunan ya da "yalnız oynayarak kazanılır" diye kaynakları
# daraltan oyuncu dizesi 0. "cannot be bought / SATIN ALINAMAZ" serbest.
PARA = r"(?:USD|P1X|virtual \$|virtual dollars?|sanal \$|sanal dolar)"
SATIS_IDDIASI = re.compile(
    rf"{PARA}[^.;]{{0,80}}\b(?:can|may) be (?:acquired|bought|purchased)"
    rf"|\b(?:buy|purchase|get) more {PARA}"
    rf"|{PARA} (?:Packages?|Paketleri|Paketi)\b"
    rf"|{PARA}[^.;]{{0,80}}(?:satın alınabilir|satın alma yoluyla edin|edinilebilir)"
    rf"|daha fazla {PARA} (?:alın|al\b|satın)"
    # Zamirli biçim ("it/they can be acquired via in-app purchase", "acquire them via …"):
    # Gold'un "acquired as virtual content via in-app purchase" cümlesi bu kalıba girmez.
    r"|\b(?:it|they|them|these currencies|users)\b[^.;]{0,30}\bacquir\w*(?: it| them)? via in-app purchase"
    r"|earned only (?:in|through) (?:play|gameplay)|yalnızca oynayarak kazanılır",
    re.I,
)


# OYUNCU PARASI SANAL $ (plan §0.3 canlı dil · KARAR 52 g; orkestra 2026-10-08 sk-rn-tr-rol):
# oyuncunun bakiyesi/sermayesi "gerçek" diye anılmaz. Piyasa gerçek/canlıdır, para sanaldır
# ("Gerçek piyasa verisi, sanal para" serbest); "gerçek para hareket etmez" gibi para
# cümleleri bu desene girmez — yalnız bakiye/sermaye/fon/dolar iddiası.
GERCEK_BAKIYE = re.compile(
    r"gerçek (?:bakiye|sermaye|fon|dolar)|GERÇEK (?:BAKİYE|SERMAYE|FON|DOLAR)"
    r"|\breal (?:balance|capital|funds|dollars?)\b",
    re.I,
)


def disarida(yol):
    return ("__tests__/" in yol or ".test." in yol or yol.startswith("src/services/__contract__/")
            or yol == "src/sk/ekranlar/train/sozlesme/sunucu.ts")


def json_dizeleri(o, yol, out):
    if isinstance(o, str):
        out.append((yol, o))
    elif isinstance(o, list):
        for i, v in enumerate(o):
            json_dizeleri(v, f"{yol}[{i}]", out)
    elif isinstance(o, dict):
        for k, v in o.items():
            if k not in ATLA_ANAHTAR:
                json_dizeleri(v, f"{yol}.{k}", out)


def kod_dizeleri(metin, jsx):
    """Yorumsuz kod: dize sabitleri (satır no ile) + JSX metni (yalnız .tsx/.jsx). Küçük bir JS sözcükleyicisi."""
    out, kod, i, n, satir = [], [], 0, len(metin), 1
    while i < n:
        c = metin[i]
        if c == "\n":
            satir += 1
        if metin.startswith("//", i):
            j = metin.find("\n", i)
            i = n if j < 0 else j
            continue
        if metin.startswith("/*", i):
            j = metin.find("*/", i + 2)
            j = n if j < 0 else j + 2
            satir += metin.count("\n", i, j)
            kod.append("\n" * metin.count("\n", i, j))
            i = j
            continue
        if c in "'\"`":
            j, bas = i + 1, satir
            while j < n and metin[j] != c:
                if metin[j] == "\\":
                    j += 1
                elif metin[j] == "\n":
                    if c != "`":
                        break
                    satir += 1
                j += 1
            out.append((bas, metin[i + 1:j], "dize"))
            kod.append(" \"\" ")
            i = j + 1
            continue
        kod.append(c)
        i += 1
    yalin = "".join(kod)
    if not jsx:
        return out
    for m in re.finditer(r">([^<>{}]*[A-Za-zÇĞİÖŞÜçğıöşü][^<>{}]*)<", yalin):
        # `Depo<T> = …; type X<` gibi generic arası kod JSX metni değildir.
        if not re.search(r"=>|;|\s=\s|\)\s*$", m.group(1)):
            out.append((yalin.count("\n", 0, m.start()) + 1, m.group(1), "jsx"))
    return out


def oyuncu_dizeleri():
    for yol in izlenen_dosyalar("src", "App.tsx", "index.js"):
        if disarida(yol) or not yol.endswith((".ts", ".tsx", ".js", ".jsx", ".json")):
            continue
        with open(os.path.join(KOK, yol), encoding="utf-8") as f:
            metin = f.read()
        if yol.endswith(".json"):
            out = []
            json_dizeleri(json.loads(metin), "", out)
            for anahtar, s in out:
                yield f"{yol}:{anahtar}", s
        else:
            for no, s, _tur in kod_dizeleri(metin, yol.endswith((".tsx", ".jsx"))):
                yield f"{yol}:{no}", s


# ── ROL KURALLARI (KARAR 60 · 64 · 65) — EN/TR eş dizeler üzerinde ─────────────
# 60/64: Daily Streak rolünün TR adı Streak; EN "streak" diyen TR eş "seri" demez,
#        "Günlük Seri" 0. Kalan anlamlar EN'de "streak" demez: CHAINS "series",
#        seri numarası, "serin" (sakin) → kural onları görmez.
# 65:    Günün tek LFA hedefi EN Daily Operation / DAILY OP, TR Günlük Operasyon /
#        GÜNLÜK OP; EN "Daily Challenge / daily challenge" 0, quest şeridi EN DAILY
#        QUESTS ("DAILY OPS" 0), TR "Günlük Operasyonlar" / "Günlük Operasyon
#        Tamamlandı" 0 (o quest'tir). "görev" yalnız quest.
TR_SERI = re.compile(r"\bseri(?!\s*numara)|\bSERİ", re.I)
GUNLUK_SERI = re.compile(r"günlük seri|GÜNLÜK SERİ", re.I)
EN_STREAK = re.compile(r"streak", re.I)
ROUND_STREAK = re.compile(r"round streak", re.I)  # Arcade "Tur serileri" — ayrı rol (Server ile aynı)
EN_DAILY_CHALLENGE = re.compile(r"daily challenge|\bDaily Ops\b|\bDAILY OPS\b", re.I)
EN_DAILY_OP = re.compile(r"\bdaily op(eration)?\b", re.I)
TR_GUNLUK_OP = re.compile(r"günlük op|GÜNLÜK OP", re.I)
TR_OP_QUEST = re.compile(r"Günlük Operasyonlar|Günlük Operasyon Tamamland|GÜNLÜK OPERASYONLAR", re.I)


# 59:    Oyun terimi kısaltması iki dilde aynı (rol sözlüğü): EN CPS / CPC diyen TR eş
#        CPS / CPC der; TR uydurma kısaltma "SBT / TBT" 0. (Mekanik söz "kombo" 59 d'de
#        TR'dir — o rol bu kuralın dışında, RC2 nöbetinin.) SBT/TBT her oyuncu dizesinde
#        (JSON + kod) aranır; CPS/CPC eşliği EN/TR tablolarında.
# Onay 16 (083524c6) CPC → CPT yeniden adlandırdı (EN + TR); eşlik CPT'yi de sayar — kural
# gevşemez (RN Blok 324 çapa süpürmesi: M34 `"cpc": "CPT"` çapası).
OYUN_KISALTMA = (re.compile(r"\bCPS\b"), re.compile(r"\bCPC\b"), re.compile(r"\bCPT\b"))
TR_UYDURMA_KISALTMA = re.compile(r"\b(?:SBT|TBT)\b")


# 69 c:  TR mekanik söz "kombo" (59 d · 69 b). Her TR tablo dizesinde (`tr.json`, `*.tr.json`,
#        ⓘ `icerik-tr`) "combo" 0 — anahtar adı değil, değer. Tek istisna 69 a: merdiven basamak
#        unvanı `◇  COMBO  ◇` / `◇  HIGH COMBO  ◇` (iki dilde EN). İstisnanın kaynağı RN
#        `rehber/icerik.ts` merdiven tablosu: iki değer orada birebir durmazsa da 🔴.
TR_COMBO = re.compile(r"combo", re.I)
KOMBO_UNVAN = re.compile(r"[◇✦]\s+(?:HIGH )?COMBO\s+[◇✦]")
KOMBO_ISTISNA = ("src/sk/ekranlar/rehber/icerik.ts", ("'◇  COMBO  ◇'", "'◇  HIGH COMBO  ◇'"))


def tr_tablosu_mu(yol):
    return yol.endswith("/tr.json") or yol.endswith(".tr.json")


def kombo_bulgulari():
    bulgu, sayi = [], 0
    for yol in izlenen_dosyalar("src"):
        if disarida(yol) or not tr_tablosu_mu(yol):
            continue
        with open(os.path.join(KOK, yol), encoding="utf-8") as f:
            out = []
            json_dizeleri(json.load(f), "", out)
        for anahtar, s in out:
            sayi += 1
            if TR_COMBO.search(KOMBO_UNVAN.sub("", s)):
                bulgu.append(("KARAR 69 TR combo → kombo", f"{yol}:{anahtar}"))
    dosya, degerler = KOMBO_ISTISNA
    with open(os.path.join(KOK, dosya), encoding="utf-8") as f:
        metin = f.read()
    for d in degerler:
        if d not in metin:
            bulgu.append(("KARAR 69 a merdiven unvanı bozuldu", f"{dosya}: {d}"))
    return bulgu, sayi


def eslesik(en, tr, yol, out):
    if isinstance(en, str) and isinstance(tr, str):
        out.append((yol, en, tr))
    elif isinstance(en, list) and isinstance(tr, list):
        for i, (a, b) in enumerate(zip(en, tr)):
            eslesik(a, b, f"{yol}[{i}]", out)
    elif isinstance(en, dict) and isinstance(tr, dict):
        for k, v in en.items():
            if k not in ATLA_ANAHTAR and k in tr:
                eslesik(v, tr[k], f"{yol}.{k}", out)


def en_tr_ciftleri():
    """Her TR tablosu EN eşiyle: `…/tr.json`↔`…/en.json`, ⓘ `icerik-tr/X.icerik.tr.json`↔`icerik/X.icerik.json`."""
    out = []
    for yol in izlenen_dosyalar("src"):
        if disarida(yol):
            continue
        if yol.endswith("/tr.json"):
            en = yol[: -len("tr.json")] + "en.json"
        elif yol.endswith(".icerik.tr.json") and "/icerik-tr/" in yol:
            en = yol.replace("/icerik-tr/", "/icerik/").replace(".icerik.tr.json", ".icerik.json")
        else:
            continue
        if not os.path.exists(os.path.join(KOK, en)):
            continue
        with open(os.path.join(KOK, en), encoding="utf-8") as f:
            e = json.load(f)
        with open(os.path.join(KOK, yol), encoding="utf-8") as f:
            t = json.load(f)
        eslesik(e, t, yol, out)
    return out


def rol_bulgulari():
    bulgu, ciftler = [], en_tr_ciftleri()
    for yol, en, tr in ciftler:
        if GUNLUK_SERI.search(tr):
            bulgu.append(("KARAR 60 Günlük Seri", yol))
        if EN_STREAK.search(en) and not ROUND_STREAK.search(en) and TR_SERI.search(tr):
            bulgu.append(("KARAR 64 seri→Streak", yol))
        if EN_DAILY_CHALLENGE.search(en):
            bulgu.append(("KARAR 65 EN Daily Challenge/Ops", yol))
        if EN_DAILY_OP.search(en) and not TR_GUNLUK_OP.search(tr):
            bulgu.append(("KARAR 65 TR Günlük Operasyon", yol))
        if TR_OP_QUEST.search(tr):
            bulgu.append(("KARAR 65 quest = görev", yol))
        for k in OYUN_KISALTMA:
            if k.search(en) and not k.search(tr):
                bulgu.append((f"KARAR 59 {k.pattern[2:5]} iki dilde aynı", yol))
    return bulgu, len(ciftler)


# ── KUR ADI (h.34; orkestra 2026-10-07): oyun parası ekranda VIRTUAL $ / SANAL $ ────────
# CH 1.3 sözleşmesi 'USD' kodunu taşır (`quoteAsset === 'USD'`, `useTopUps('USD')`) — tam
# 'USD' dize sabiti KOD'dur, serbest. Oyuncuya basılan her başka biçim ("USD Market", "/ USD",
# "Virtual USD", JSX metni "USD", JSON çevirisi) 0; ad `src/sk/para/kurAdi.ts` üzerinden.
# Dışarıda: admin ekranları/servisleri (oyuncuya değil), `console.*` satırları, USDC/USDT.
KUR_USD = re.compile(r"\bUSD\b")
GORUNTU_PROP = re.compile(r"\b(?:ek|label|title|baslik|metin|etiket|placeholder|yerTutucu)=[\"'{]+USD[\"'}]")


def kur_adi_bulgulari():
    bulgu = []
    for yol in izlenen_dosyalar("src", "App.tsx"):
        if disarida(yol) or "/Admin/" in yol or yol.startswith("src/services/admin/"):
            continue
        if not yol.endswith((".ts", ".tsx", ".json")):
            continue
        with open(os.path.join(KOK, yol), encoding="utf-8") as f:
            metin = f.read()
        if yol.endswith(".json"):
            out = []
            json_dizeleri(json.loads(metin), "", out)
            bulgu += [f"{yol}:{a}" for a, s in out if KUR_USD.search(s)]
            continue
        satirlar = metin.split("\n")
        for no, s, tur in kod_dizeleri(metin, yol.endswith(".tsx")):
            if not KUR_USD.search(s) or "console." in satirlar[no - 1]:
                continue
            if tur == "dize" and s.strip() == "USD" and not GORUNTU_PROP.search(satirlar[no - 1]):
                continue  # sözleşme kodu (görüntü prop'una verilmedikçe)
            bulgu.append(f"{yol}:{no}")
    return bulgu


def main():
    yasak, cip, slogan, satis, gercek, kisaltma, sayi = [], [], [], [], [], [], 0
    for yer, s in oyuncu_dizeleri():
        sayi += 1
        if YASAK.search(s) or SIM_ROZET.search(s):
            yasak.append(yer)
        for m in CIP.finditer(s):
            if m.group(0) not in CIP_IZINLI:
                cip.append(yer)
        if SATIS_IDDIASI.search(s):
            satis.append(yer)
        if GERCEK_BAKIYE.search(s):
            gercek.append(yer)
        if TR_UYDURMA_KISALTMA.search(s):
            kisaltma.append(yer)
        if SLOGAN_PARCASI.search(s) and not any(k in s for k in SLOGAN):
            slogan.append(yer)
    if sayi < 5000:
        bitir(KIRMIZI, f"canli_dil: yalnız {sayi} oyuncu dizesi okundu — tarayıcı kör (beklenen ≥ 5000)")
    rol, cift = rol_bulgulari()
    kombo, tr_dize = kombo_bulgulari()
    rol += kombo
    kur = kur_adi_bulgulari()
    if cift < 1000:
        bitir(KIRMIZI, f"canli_dil: yalnız {cift} EN/TR eş dize okundu — rol taraması kör (beklenen ≥ 1000)")
    bulgu = [("yasak söz", y) for y in yasak] + [("çip biçimi", y) for y in cip] + [("slogan", y) for y in slogan] + [("sanal $ satılmaz", y) for y in satis] + [("bakiye sanal $ (gerçek bakiye)", y) for y in gercek] + [("KARAR 59 TR SBT/TBT", y) for y in kisaltma] + [("kur adı USD", y) for y in kur] + rol
    if bulgu:
        for tur, y in bulgu:
            print(f"   {tur}: {y}")
        bitir(KIRMIZI, f"canli_dil: {len(bulgu)} isabet ({sayi} oyuncu dizesi)")
    bitir(YESIL, f"canli_dil: {sayi} oyuncu dizesi · simulated/simülasyon/demo/stale/bayat/SIM 0 · çip + slogan tek biçim · sanal $ satış iddiası 0 · gerçek bakiye 0 · SBT/TBT 0 · kur adı USD 0 · rol (KARAR 59 CPS/CPC/CPT · 60/64/65) {cift} EN/TR eş 0 isabet · KARAR 69 TR combo 0 ({tr_dize} TR dize, merdiven unvanı 2/2)")


if __name__ == "__main__":
    main()
