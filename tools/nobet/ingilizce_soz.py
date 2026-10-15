#!/usr/bin/env python3
"""İNGİLİZCE SÖZ nöbeti — büyük harf kelime düzeyinde (KARAR 110 (e) eki · RN Blok 324).

Bulgu (RN 320): TR uygulamada karışık Türkçe cümle `buyukHarf(…, 'dil')` ile
büyürken içindeki İngilizce kalan söz de Türkçe kuralla büyüyordu: LFA
«🔥 FİRE YIĞINI» (EN "FIRE STACKS"; KARAR 107 «fire yığını»). KARAR 110 (e) eki:
İngilizce kalan söz (eşya/özellik adı; KARAR 57 "İngilizce kalanlar" + KARAR 105
katalog adları) **kelime düzeyinde yerelsiz** büyür («🔥 FIRE YIĞINI»), Türkçe
sözler Türkçe kuralla («YIĞINI»). Liste TEK kaynaktan, iOS ile bayt bayt aynı.

Liste: `src/sk/harf/ingilizce-sozler.json` (bu betiğin `--yaz`ı üretir; elle
yazılmaz). Kural (iOS 323 ile aynı olmalı — fark çıkarsa S5 kırmızı):
  kaynak A  Server katalog adları: seed'lerdeki her `itemCode` → `name` çifti
            (`SEED_DOSYALARI`) + coin eşyası adları (`COIN_ADI`)
  kaynak B  KARAR 57 "İngilizce kalanlar" (web `karne/web/tr-taslak/SOZLUK.md`
            § İngilizce kalanlar; ayraç içi Türkçe notlar atılır) + 57 (c)
            vesting · VESTED + 60 (e) Daily Streak — `KARAR57_TERIMLER`
  söz       her addan `[A-Za-z]+` dizileri, en az 2 harf, ASCII küçük harf;
            tekil, Python `sorted` sırası (kod noktası)
  bayt      JSON dizi, `json.dumps(…, ensure_ascii=False, indent=2) + "\\n"`
  karşılaştırma ölçüsü (iOS): `"\\n".join(sözler) + "\\n"` UTF-8 baytları + sha256

Denetimler:
  S1 liste dosyası var, kanonik baytlarda (sıralı, tekil, küçük ASCII, 2+ harf)
  S2 liste = kaynak A ∪ kaynak B (eksik 0 · fazla 0); kaynak A boşsa ölçülemedi
  S3 `src/sk/harf/harf.ts` listeyi içe aktarır ve TR büyütmesi onu okur
     (`buyukHarfDilde` gövdesinde liste kümesi); başka büyük harf listesi 0
  S4 kaynakta (TR katalogları + `src/**` TS/TSX, yorumsuz; testler hariç)
     İngilizce sözün noktalı İ'li yazımı 0 («FİRE», «ANCİENT», «PRİMAL»)
  S5 iOS listesi (iOS kökü `kardes_kaynak("IOS")`; ref `SK_HARF_IOS_REF` →
     yoksa `origin/sk` → `origin/sk-ios-kesme-317`) ile aynı söz dizisi; iOS
     listesi henüz yoksa ⚪ ölçülemedi (yeşil değil)
Davranış (kelime düzeyi gerçekten uygulanıyor mu) jest'tedir:
`src/sk/harf/__tests__/harf.test.tsx` (her TR katalog metni büyütülünce
İngilizce sözde İ 0) + `src/store/LFA/__tests__/ekran.test.tsx` («🔥 FIRE YIĞINI»).

Sayım Python `re` (UTF-8) ile — `git grep -i` Türkçe harfi katlamaz (TR sayım tuzağı).
`--yaz` listeyi yeniden üretir · `--liste` sözleri basar.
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

# ── kaynak A: Server katalog adları (KARAR 105: eşya adının kaynağı Server) ──
# Server `tests/sk/esya-adi-290.test.ts` SEED_DOSYALARI + SK eşyaları + coin eşyaları.
# `src/scripts/migrate-items.ts` DIŞARIDA: eski göç betiği, katalog değil — ITM_006/009/011/015
# satırları Türkçe adlı ("Böcek Temizleyici", "Item Silici"…); katalog adı `item.seed.json`dadır
# (İngilizce: Bug Sweeper, Eraser…). Türkçe söz listeye girerse yerelsiz büyür ("TEMIZLEYICI").
SEED_DOSYALARI = [
    "src/seed/start.ts",
    "src/seed/master-items.seed.ts",
    "src/seed/item.seed.json",
    "src/seed/grant-multiplier.seed.ts",
    "src/seed/sk-items.seed.ts",
]
COIN_DOSYASI = "src/seed/coin-esyalari.seed.ts"

# ── kaynak B: KARAR 57 "İngilizce kalanlar" (SOZLUK satırı, ayraç içi notsuz) ──
KARAR57_TERIMLER = [
    "Fun", "Ranked", "FUN", "RANKED", "VIRTUAL $", "KEYS", "gold", "H2O", "LONG", "SHORT",
    "PnL", "PNL", "ELO", "Arcade", "Merge Fall", "BTC Fall", "PvP Arena", "royale",
    "Satoshi’s Keyboard", "Master", "Quantum Reforge", "Quantum Reforge Master", "reforge",
    "Copy Scroll", "Boost Scroll", "Paragon", "Ancient", "Legendary", "Primal Ancient Legendary",
    "First Strike", "trailing stop", "stop-loss", "take-profit", "nonce", "SK·AI", "LFK", "LFA",
    "Laser Focus Again", "LOCK-ON", "LUCKY STRIKE", "pump", "rug", "RUG", "DEV", "PUMPING",
    "DUMPING", "Bonding curve", "anti-sniper", "BTC", "ETH", "SOL", "JUP", "coin", "token", "mark",
    # KARAR 57 (c): vesting · VESTED İngilizce kalanlar listesine girer
    "vesting", "VESTED",
    # KARAR 60 (e): Daily Streak "İngilizce kalanlar"a eklenir
    "Daily Streak",
]

SOZ = re.compile(r"[A-Za-z]+")


def sozler(adlar):
    return sorted({s.lower() for ad in adlar for s in SOZ.findall(ad) if len(s) >= 2})


def kanonik(liste):
    return json.dumps(liste, ensure_ascii=False, indent=2) + "\n"


def olcu(liste):
    b = ("\n".join(liste) + "\n").encode("utf-8")
    return hashlib.sha256(b).hexdigest()[:16]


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


KOD_AD = re.compile(r"""itemCode:\s*(['"])([A-Z0-9_]+)\1,\s*name:\s*(['"])((?:(?!\3).)*)\3""")


def katalog_adlari():
    """Server seed'lerindeki eşya adları; okunamayan dosya listesi ile."""
    adlar, eksik = set(), []
    for yol in SEED_DOSYALARI:
        metin = sv_oku(yol)
        if metin is None:
            eksik.append(yol)
            continue
        if yol.endswith(".json"):
            for s in json.loads(metin):
                if isinstance(s, dict) and isinstance(s.get("itemCode"), str) and isinstance(s.get("name"), str):
                    adlar.add(s["name"])
        else:
            adlar.update(m.group(4) for m in KOD_AD.finditer(metin))
    metin = sv_oku(COIN_DOSYASI)
    if metin is None:
        eksik.append(COIN_DOSYASI)
    else:
        m = re.search(r"const COIN_ADI[^=]*=\s*\{(.*?)\};", metin, re.S)
        if m:
            adlar.update(x.group(2) for x in re.finditer(r"""\w+:\s*(['"])(.*?)\1""", m.group(1)))
        else:
            eksik.append(COIN_DOSYASI + " (COIN_ADI)")
    return adlar, eksik


def beklenen():
    adlar, eksik = katalog_adlari()
    return sozler(adlar), sozler(KARAR57_TERIMLER), eksik


# ── iOS listesi (S5) ──
def ios_listesi():
    ks = kardes_kaynak("IOS")
    kok = ks["kok"]
    env = os.environ.get("SK_HARF_IOS_REF")
    refler = [env] if env else ["origin/sk", "origin/sk-ios-kesme-317"]
    for ref in refler:
        r = subprocess.run(["git", "-C", kok, "ls-tree", "-r", "--name-only", ref], capture_output=True, text=True)
        if r.returncode != 0:
            continue
        yollar = r.stdout.splitlines()
        ad_esler = [p for p in yollar
                    if re.search(r"ngilizce[-_ ]?s[oö]z", p, re.I) and not re.search(r"(guard|test|nobet|mutasyon)", p, re.I)]
        for p in sorted(ad_esler):
            metin = subprocess.run(["git", "-C", kok, "show", f"{ref}:{p}"], capture_output=True, text=True).stdout
            liste = ios_coz(p, metin)
            if liste:
                return ref, p, liste
        buyuk = next((p for p in yollar if p.endswith("BuyukHarf.swift")), None)
        if buyuk:
            metin = subprocess.run(["git", "-C", kok, "show", f"{ref}:{buyuk}"], capture_output=True, text=True).stdout
            m = re.search(r"(?:let|var)\s+\w*[Ii]ngilizce\w*[^=]*=\s*\[(.*?)\]", metin, re.S)
            if m:
                return ref, buyuk, re.findall(r'"((?:[^"\\]|\\.)*)"', m.group(1))
    return None


def ios_coz(yol, metin):
    if yol.endswith(".json"):
        try:
            v = json.loads(metin)
        except ValueError:
            return None
        if isinstance(v, dict):
            v = next((x for x in v.values() if isinstance(x, list)), None)
        return [x for x in v if isinstance(x, str)] if isinstance(v, list) else None
    if yol.endswith(".swift"):
        return re.findall(r'"((?:[^"\\]|\\.)*)"', yorumsuz(metin)) or None
    return [s.strip() for s in metin.splitlines() if s.strip() and not s.lstrip().startswith("#")] or None


# ── S4: noktalı İ'li İngilizce söz ──
HARF_DIZISI = re.compile(r"[^\W\d_]+")


def i_isabetleri(kume):
    yollar = izlenen_dosyalar("src/**/*.json", "src/**/*.ts", "src/**/*.tsx")
    out = []
    for yol in yollar:
        if "__tests__" in yol or "__vektor__" in yol or yol.endswith(".test.ts") or yol.endswith(".test.tsx"):
            continue
        with open(os.path.join(KOK, yol), encoding="utf-8") as f:
            metin = f.read()
        if "İ" not in metin:
            continue
        if not yol.endswith(".json"):
            metin = yorumsuz(metin)
        for m in HARF_DIZISI.finditer(metin):
            t = m.group(0)
            if "İ" in t and t.replace("İ", "I").lower() in kume:
                out.append(f"{yol}:{metin.count(chr(10), 0, m.start()) + 1} «{t}»")
    return out


def main():
    a, b, eksik = beklenen()
    if "--yaz" in sys.argv:
        if eksik or not a:
            bitir(KIRMIZI, f"ingilizce_soz --yaz: Server kaynağı eksik ({', '.join(eksik) or 'ad 0'}) — SK_SUNUCU_KOK")
        with open(os.path.join(KOK, LISTE), "w", encoding="utf-8") as f:
            f.write(kanonik(sorted(set(a) | set(b))))
        print(f"yazıldı: {LISTE} ({len(set(a) | set(b))} söz · ölçü {olcu(sorted(set(a) | set(b)))})")
        return
    kirmizi, olculemedi = [], []

    # S1
    yol = os.path.join(KOK, LISTE)
    liste = None
    if not os.path.isfile(yol):
        kirmizi.append(f"S1 {LISTE} yok — liste tek kaynak (`--yaz` ile üret)")
    else:
        with open(yol, encoding="utf-8") as f:
            ham = f.read()
        try:
            liste = json.loads(ham)
        except ValueError:
            kirmizi.append(f"S1 {LISTE} JSON değil")
        if liste is not None:
            if not isinstance(liste, list) or not all(isinstance(x, str) for x in liste):
                kirmizi.append(f"S1 {LISTE} dize dizisi değil")
                liste = None
            else:
                bozuk = [x for x in liste if not re.fullmatch(r"[a-z]{2,}", x)]
                if bozuk:
                    kirmizi.append(f"S1 küçük ASCII, 2+ harf olmayan {len(bozuk)} söz: {', '.join(bozuk[:5])}")
                if ham != kanonik(sorted(set(liste))):
                    kirmizi.append("S1 liste kanonik baytlarda değil (sıralı · tekil · indent 2 · sonda \\n) — `--yaz`")

    # S2
    if eksik:
        olculemedi.append(f"S2 Server kaynağı okunamadı: {', '.join(eksik)} (SK_SUNUCU_KOK)")
    if not a:
        olculemedi.append("S2 Server katalog adı 0 — kaynak A ölçülemedi")
    elif liste is not None and not eksik:
        hedef = set(a) | set(b)
        yok = sorted(hedef - set(liste))
        fazla = sorted(set(liste) - hedef)
        if yok:
            kirmizi.append(f"S2 listede eksik {len(yok)} söz (Server katalog / KARAR 57): {', '.join(yok[:12])}")
        if fazla:
            kirmizi.append(f"S2 listede kaynağı olmayan {len(fazla)} söz: {', '.join(fazla[:12])}")

    # S3
    with open(os.path.join(KOK, HARF), encoding="utf-8") as f:
        harf = yorumsuz(f.read())
    ice = re.search(r"import\s+(\w+)\s+from\s+'\./ingilizce-sozler\.json'", harf)
    if not ice:
        kirmizi.append(f"S3 {HARF} `./ingilizce-sozler.json`ı içe aktarmıyor")
    else:
        ad = ice.group(1)
        kume = re.search(rf"const\s+(\w+)\s*(?::[^=]+)?=\s*new Set<string>\(\s*{ad}\b", harf)
        govde = re.search(r"export const buyukHarfDilde\b(.*?)\n\n", harf, re.S)
        if not kume:
            kirmizi.append(f"S3 {HARF} liste kümesi (`new Set<string>({ad})`) yok")
        else:
            # Kümeyi okuyan yardımcılar (`const trSoz = … INGILIZCE_SOZ …`); buyukHarfDilde
            # kümeyi ya doğrudan ya bu yardımcılardan biriyle okur.
            okuyan = {kume.group(1)} | {
                m.group(1) for m in re.finditer(r"\nconst\s+(\w+)\s*=(.*?)(?=\n\n|\nexport|\Z)", harf, re.S)
                if re.search(rf"\b{kume.group(1)}\b", m.group(2)) and m.group(1) != kume.group(1)
            }
            if not govde or not any(re.search(rf"\b{o}\b", govde.group(1)) for o in okuyan):
                kirmizi.append(f"S3 {HARF} `buyukHarfDilde` İngilizce söz kümesini ({kume.group(1)}) okumuyor")
    for y in izlenen_dosyalar("src/**/*.ts", "src/**/*.tsx"):
        if "__tests__" in y or y == HARF:
            continue
        with open(os.path.join(KOK, y), encoding="utf-8") as f:
            m = re.search(r"(?:const|let)\s+\w*(?:INGILIZCE|[Ii]ngilizce)\w*\s*(?::[^=]+)?=\s*(?:new Set|\[)", yorumsuz(f.read()))
        if m:
            kirmizi.append(f"S3 ikinci İngilizce söz listesi: {y}")

    # S4
    if liste:
        isabet = i_isabetleri(set(liste))
        if isabet:
            kirmizi.append(f"S4 İngilizce sözde noktalı İ {len(isabet)}: {' · '.join(isabet[:6])}")

    # S5
    ios = ios_listesi()
    if ios is None:
        olculemedi.append("S5 iOS İngilizce söz listesi bulunamadı (iOS 323 push'lanmadı?) — karşılaştırma ölçülemedi")
    elif liste is not None:
        ref, iyol, iliste = ios
        inorm = sorted({x.lower() for x in iliste})
        if inorm != sorted(set(liste)):
            iyok = sorted(set(liste) - set(inorm))
            ifazla = sorted(set(inorm) - set(liste))
            kirmizi.append(f"S5 iOS {ref}:{iyol} ≠ RN — iOS'ta yok {len(iyok)}: {', '.join(iyok[:10])} · "
                           f"yalnız iOS'ta {len(ifazla)}: {', '.join(ifazla[:10])}")
        elif list(iliste) != liste:
            kirmizi.append(f"S5 iOS {ref}:{iyol} aynı söz kümesi, bayt dizisi farklı (yazım/sıra) — iOS ölçü "
                           f"{olcu([str(x) for x in iliste])} · RN {olcu(liste)}")
        else:
            print(f"S5 iOS {ref}:{iyol} = RN (ölçü {olcu(liste)})")

    if "--liste" in sys.argv and liste:
        print(" ".join(liste))
    if kirmizi:
        for k in kirmizi:
            print(f"  {k}")
        for o in olculemedi:
            print(f"  ⚪ {o}")
        bitir(KIRMIZI, f"ingilizce_soz: {len(kirmizi)} kırmızı")
    if olculemedi:
        for o in olculemedi:
            print(f"  {o}")
        bitir(OLCULEMEDI, f"ingilizce_soz: liste {len(liste or [])} söz (ölçü {olcu(liste or [])}) · {len(olculemedi)} ölçülemedi")
    bitir(YESIL, f"ingilizce_soz: liste {len(liste)} söz = Server katalog ∪ KARAR 57 · iOS ile aynı · "
                 f"noktalı İ'li İngilizce söz 0 (ölçü {olcu(liste)})")


if __name__ == "__main__":
    main()
