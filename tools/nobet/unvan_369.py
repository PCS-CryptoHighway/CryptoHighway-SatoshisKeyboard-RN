#!/usr/bin/env python3
"""KAHRAMAN UNVANI — RN Blok 369 (onay 66 §D-1; KARAR-NOTU-369-UNVAN-2026-10-16, KARAR 116 taslağı).

Activity kahraman kartının unvan ailesi (`hero.epithet.*`, `KahramanKarti/kahraman.ts` › ustalık sicili)
RN ilerleme tablosunda iOS'tan gelir. TR'de iki satır yarım kalmıştı: «KEEPER · ALEV» · «KEEPER · RELIC»
(EN "KEEPER OF THE FLAME" · "KEEPER OF RELICS"); kardeşleri TR tamlama (ZİNCİRİN USTASI · QUANTUM REFORGE
ELİ · KASANIN EFENDİSİ). Karar: aile TR'de tek dil, tek biçim; keeper = koruyucu (KARAR 59 g), unvanda
hep nesnesiyle; İngilizce kalan terim (QUANTUM REFORGE · RELIC) eksiz (KARAR 57 d).

  U0 VAKUM — EN ve TR'de unvan ailesi aynı 5 anahtar; değilse ⚪.
  U1 İNGİLİZCE ARTIK — TR unvanda EN unvan sözü (KEEPER · OF · THE · MASTER · LORD · HAND …) 0.
  U2 BİÇİM — TR unvanda «·» 0.
  U3 EK — İngilizce kalan söze TR ek 0 (kesmeli ya da bitişik).
  U4 ÇAPA — iki onarılan satır karar notundaki baytla birebir.
  U5 iOS — iki satır iOS `Localizable.strings` ile bayt bayt (kök/ref filo env'i; okunamazsa ⚪).
  U6 DEFTER — onarılan satırlar onay okunana dek `tools/i18n/onaysiz_tr.txt`te ve BEKLENEN_369'da
     (`tools/nobet/onaysiz_369.py`); onaylanan satır ONAY_369'a geçer, deftere dönerse 🔴 (ters kural).

Relic eki (onay 70 §D-2 – D-3 · §L L3; orkestra KARARI: KARAR 57 d + 116 c):
  U7 EK — RN'nin bütün TR dil tablolarında (`src/**/tr.json`, izlenen) İngilizce «relic»e kesmeli Türkçe ek 0.
  U8 ÇAPA — `dojo.worn.empty` (salon) · `a11y.relics.owned#one/#other` (ilerleme) onay 70 §D baytı ve iOS ile bayt bayt.
  U9 DEFTER — üç satır onay 71 okuyana dek defterde (BEKLENEN_369_L3 / ONAY_369_L3).

Eşya türü relic (KARAR 116 eki f–g; onay 72 §D-1 – D-2; orkestra KARARI):
  U10 TÜR SÖZÜ — bütün TR dil tabloları + ⓘ TR aynaları (`src/sk/bilgi/icerik-tr/*.json`) eşya türü relic'in
      ikinci/üçüncü sözü 0: Türkçeleşmiş «relik» (söz başı sınırı; «reliği» dahil, «bir kerelik» sayılmaz) ve
      tür rolünde «KALINTI/Kalıntı/kalıntı». Nadirlik derecesi «Kalıntı» ayrı rol → adlı istisna DERECE; Server
      ⓘ aynası tür satırı istemcide elle düzeltilmez → adlı istisna AYNA_BEKLER (Server 372 ayna dalgası).
      İsabet vermeyen istisna bayat → 🔴.
  U11 ÇAPA — beş Tally satırı karar baytıyla ve iOS `Tally.strings` ile bayt bayt.
  U12 DEFTER — beş satır onay 74 okuyana dek defterde (BEKLENEN_369_L4 / ONAY_369_L4).
      Onay 74 (DENETIM-TR-ONAY-74-RELIC-TUR-2026-10-22 §A): 3 ONAY → ONAY_369_L4 (ters kural); 2 DÜZELT
      (`tally.channel` «her RELIC» — satır büyük harf rolüyle çizilir, RN `trSoz` «relic»i «RELİC» yapardı;
      `the-long-wall.desc` «birçok relic») yeni baytla, iOS ile bayt bayt, defterde → onay 75.
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, kardes_kaynak, cogul_metinleri, cogul_yolu  # noqa: E402
from onaysiz_369 import BEKLENEN_369, ONAY_369, BEKLENEN_369_L3, ONAY_369_L3  # noqa: E402
from onaysiz_369 import BEKLENEN_369_L4, ONAY_369_L4  # noqa: E402
from ortak import izlenen_dosyalar  # noqa: E402

AD = "unvan_369"
DIL = "src/sk/ekranlar/ilerleme/dil/{dil}.json"
DEFTER = "tools/i18n/onaysiz_tr.txt"
IOS_TR = "CryptoHighway/Localization/tr.lproj/Localizable.strings"
ONEK = "hero.epithet."
AILE = {"combat", "streak", "forge", "wealth", "collector"}
KALAN = {"QUANTUM", "REFORGE", "RELIC"}
CAPA = {
    "hero.epithet.streak": "ALEVİN KORUYUCUSU",
    "hero.epithet.collector": "RELIC KORUYUCUSU",
}
TR_HARF = "A-Za-zÇĞİÖŞÜçğıöşü"
RELIC_EK = re.compile(r"\brelic['\u2019][a-zçğıöşü]", re.I)
SALON_TR = "src/sk/ekranlar/salon/dil/tr.json"
ILERLEME_TR = DIL.format(dil="tr")
# RN 389: «ekipmanı» → «teçhizatı» (KARAR 118 S1; iOS 382, onay 82 #34 ONAY).
DOJO = ("Henüz açık bir hâl yok. Aynı hattan üç relic o hattın dünyasını açar. "
        "O zamana kadar dünya kuşandığın teçhizatı izler.")
CAPA_L3 = {
    f"{SALON_TR}:dojo.worn.empty": DOJO,
    f"{ILERLEME_TR}:a11y.relics.owned#one": "%2$d relic içinden %1$d elde",
    f"{ILERLEME_TR}:a11y.relics.owned#other": "%2$d relic içinden %1$d elde",
}
IOS_KARSILIK = {  # RN satırı → iOS (tablo, anahtar ya da stringsdict yolu)
    f"{SALON_TR}:dojo.worn.empty": "dojo.worn.empty",
    f"{ILERLEME_TR}:a11y.relics.owned#one": "a11y.relics.owned",
    f"{ILERLEME_TR}:a11y.relics.owned#other": "a11y.relics.owned",
}

HARF = "A-Za-zÇĞİÖŞÜçğıöşü"
RELIK = re.compile(rf"(?<![{HARF}])(?:[Rr]eli[kğ]|REL[İI][KĞ])")
KALINTI = re.compile(rf"(?<![{HARF}])(?:[Kk]al[ıi]nt[ıi]|KAL[Iİ]NT[Iİ])")
BILGI_TR = "src/sk/bilgi/icerik-tr/*.json"
# Nadirlik derecesi «Kalıntı» (Sıradan · Nadir · Destansı · Kalıntı) — ayrı rol, KALIR (KARAR 116 g).
DERECE = frozenset({
    "src/sk/paket/dil/tr.json:sk.paket.nadirlik.relic",
    "src/sk/paket/dil/tr.json:sk.paket.oran.cosmetic.relic",
    "src/sk/bilgi/icerik-tr/inventory.icerik.tr.json:sayfalar.inventory.cosmetics.nasil[1]",
    "src/sk/bilgi/icerik-tr/lfa.icerik.tr.json:sayfalar.lfa.drops.nasil[2]",
    "src/sk/bilgi/icerik-tr/lfa.icerik.tr.json:sayfalar.lfa.items.nasil[2]",
})
# Server ⓘ aynası (tür rolü, «Doktrin relikleri»): RN'de elle dokunulmaz; Server 372 ayna dalgasıyla gelir.
# RN 379: ayna Server aa597097'den indi («Doktrin hattından relic düşmez; kazanılır.») → istisna kapandı (iOS 378 eşi).
AYNA_BEKLER = frozenset()
IOS_TALLY = "CryptoHighway/Localization/tr.lproj/Tally.strings"
CAPA_L4 = {
    f"{ILERLEME_TR}:tally.source.relic": "İLK KAZANILMIŞ RELIC",
    f"{ILERLEME_TR}:tally.channel": ("Bu duvardaki her şey odadan gelir: zincirler, yaldızlı parçalar, "
                                     "kazanılmış her RELIC, tamamlanmış hatlar. Başka hiçbir şey buraya yazmaz."),
    f"{ILERLEME_TR}:tally.sigil.the-shelf.desc": "Yüz. Her relic burada saymaya başlar.",
    f"{ILERLEME_TR}:tally.sigil.the-patient-hand.desc": ("Üç yüz elli. Hiçbir zincir sayısı buraya tek başına "
                                                         "ulaşmaz. Relic, yaldızlı parça, tamamlanmış hat."),
    f"{ILERLEME_TR}:tally.sigil.the-long-wall.desc": ("Altı yüz. Hatlar tamamlanmış, parçalar yaldızlanmış, "
                                                      "birçok relic tutulmuş."),
}


def ios_tally():
    k = kardes_kaynak("IOS")
    r = subprocess.run(["git", "-C", k["kok"], "show", f"{k['ref']}:{IOS_TALLY}"],
                       capture_output=True, text=True)
    if r.returncode != 0:
        return None
    return {m.group(1): m.group(2) for m in
            re.finditer(r'^[ \t]*"((?:[^"\\]|\\.)*)"[ \t]*=[ \t]*"((?:[^"\\]|\\.)*)"[ \t]*;', r.stdout, re.M)}


def tablo(dil):
    with open(os.path.join(KOK, DIL.format(dil=dil)), encoding="utf-8") as f:
        return {k: v for k, v in json.load(f).items() if k.startswith(ONEK)}


def ios_tr():
    k = kardes_kaynak("IOS")
    r = subprocess.run(["git", "-C", k["kok"], "show", f"{k['ref']}:{IOS_TR}"],
                       capture_output=True, text=True)
    if r.returncode != 0:
        return None, f"{k['kok']} @ {k['ref']}"
    out = {}
    for m in re.finditer(r'^[ \t]*"((?:[^"\\]|\\.)*)"[ \t]*=[ \t]*"((?:[^"\\]|\\.)*)"[ \t]*;', r.stdout, re.M):
        out[m.group(1)] = m.group(2)
    # Çoğul tablo da açılır (cogul_okuyucu C1): unvan ailesi bugün düz, çoğula taşınırsa U5 yine okur.
    c = subprocess.run(["git", "-C", k["kok"], "show", f"{k['ref']}:{cogul_yolu(IOS_TR)}"],
                       capture_output=True, text=True)
    if c.returncode == 0:
        out.update(cogul_metinleri(c.stdout))
    return out, f"{os.path.basename(k['kok'])} @ {k['ref']}"


def defter():
    out = {}
    yol = os.path.join(KOK, DEFTER)
    if not os.path.isfile(yol):
        return out
    for s in open(yol, encoding="utf-8").read().splitlines():
        if not s.strip() or s.startswith("#"):
            continue
        p = s.split("\t")
        if len(p) == 2:
            try:
                out[p[0]] = json.loads(p[1])
            except ValueError:
                out[p[0]] = p[1]
    return out


def main():
    try:
        en, tr = tablo("en"), tablo("tr")
    except (OSError, ValueError) as e:
        bitir(OLCULEMEDI, f"{AD}: ilerleme tablosu okunamadı — {e}")
    bek = {ONEK + a for a in AILE}
    if set(en) != bek or set(tr) != bek:
        bitir(OLCULEMEDI, f"{AD} (U0): unvan ailesi EN {sorted(en)} · TR {sorted(tr)} ≠ {sorted(bek)}")
    artik = set()
    for v in en.values():
        artik.update(re.findall(r"[A-Z]+", v))
    artik -= KALAN
    if len(artik) < 5:
        bitir(OLCULEMEDI, f"{AD} (U1): EN unvan sözleri {sorted(artik)} — vakum")

    bulgu = []
    for k, v in sorted(tr.items()):
        for soz in re.findall(rf"[{TR_HARF}]+", v):
            if soz.upper() in artik:
                bulgu.append(f"U1 {k} «{v}»: İngilizce artık «{soz}» (KARAR 57 · 116)")
        if "·" in v:
            bulgu.append(f"U2 {k} «{v}»: «·» ayırıcı — aile tamlamadır")
        for terim in KALAN:
            if re.search(rf"\b{terim}(?:['\u2019]|[{TR_HARF}])", v):
                bulgu.append(f"U3 {k} «{v}»: İngilizce «{terim}» Türkçe ek almış (KARAR 57 d)")
    for k, b in CAPA.items():
        if tr.get(k) != b:
            bulgu.append(f"U4 {k} «{tr.get(k)}» ≠ çapa «{b}» (KARAR-NOTU-369 §5)")

    ios, kaynak = ios_tr()
    if ios is None:
        bitir(OLCULEMEDI, f"{AD} (U5): iOS tablosu okunamadı ({kaynak})")
    for k in CAPA:
        if ios.get(k) != tr.get(k):
            bulgu.append(f"U5 {k} RN «{tr.get(k)}» ≠ iOS «{ios.get(k)}» ({kaynak})")

    d = defter()
    tam = {f"{DIL.format(dil='tr')}:{k}": k for k in CAPA}
    for satir in sorted(BEKLENEN_369):
        k = tam.get(satir)
        if k is None:
            bulgu.append(f"U6 BEKLENEN_369 tanımsız satır {satir}")
        elif satir not in d:
            bulgu.append(f"U6 {satir} onaysız defterde yok (KARAR 81 c)")
        elif d[satir] != tr.get(k):
            bulgu.append(f"U6 {satir} defter «{d[satir]}» ≠ tablo «{tr.get(k)}»")
    for satir in sorted(ONAY_369 & set(d)):
        bulgu.append(f"U6 onaylı {satir} deftere döndü — ters kural (KARAR 81 c)")
    for satir in sorted(set(tam) - BEKLENEN_369 - ONAY_369):
        bulgu.append(f"U6 {satir} ne BEKLENEN ne ONAY kümesinde")

    # U7–U9 relic eki
    tablolar = [p for p in izlenen_dosyalar("src/**/tr.json") if "node_modules" not in p]
    if len(tablolar) < 10:
        bitir(OLCULEMEDI, f"{AD} (U7): yalnız {len(tablolar)} TR tablosu — vakum")
    yaprak = {}
    for yol in tablolar:
        try:
            with open(os.path.join(KOK, yol), encoding="utf-8") as f:
                veri = json.load(f)
        except (OSError, ValueError):
            continue
        def yuru(x, ad):
            if isinstance(x, dict):
                for k2, v2 in x.items():
                    yuru(v2, f"{ad}.{k2}" if ad else k2)
            elif isinstance(x, list):
                for i2, v2 in enumerate(x):
                    yuru(v2, f"{ad}[{i2}]")
            elif isinstance(x, str):
                yaprak[f"{yol}:{ad}"] = x
        yuru(veri, "")
    for anah, v in sorted(yaprak.items()):
        if RELIC_EK.search(v):
            bulgu.append(f"U7 {anah} «{v[:70]}»: İngilizce «relic»e Türkçe ek (KARAR 57 d · 116 c)")
    for anah, b in CAPA_L3.items():
        if yaprak.get(anah) != b:
            bulgu.append(f"U8 {anah} «{yaprak.get(anah)}» ≠ çapa «{b}» (onay 70 §D)")
        iv = ios.get(IOS_KARSILIK[anah])
        if iv != b:
            bulgu.append(f"U8 {anah} iOS «{iv}» ≠ çapa ({kaynak})")
    for anah in sorted(BEKLENEN_369_L3):
        if anah not in d:
            bulgu.append(f"U9 {anah} onaysız defterde yok (KARAR 81 c; onay 71)")
        elif d[anah] != yaprak.get(anah):
            bulgu.append(f"U9 {anah} defter «{d[anah]}» ≠ tablo «{yaprak.get(anah)}»")
    for anah in sorted(ONAY_369_L3 & set(d)):
        bulgu.append(f"U9 onaylı {anah} deftere döndü — ters kural (KARAR 81 c)")
    for anah in sorted(set(CAPA_L3) - BEKLENEN_369_L3 - ONAY_369_L3):
        bulgu.append(f"U9 {anah} ne BEKLENEN ne ONAY kümesinde")

    # U10–U12 eşya türü relic (KARAR 116 f–g)
    tablo_yaprak = len(yaprak)
    bilgi_say = 0
    for yol in izlenen_dosyalar(BILGI_TR):
        try:
            with open(os.path.join(KOK, yol), encoding="utf-8") as f:
                veri = json.load(f)
        except (OSError, ValueError):
            continue
        once = len(yaprak)
        def yuru2(x, ad):
            if isinstance(x, dict):
                for k2, v2 in x.items():
                    yuru2(v2, f"{ad}.{k2}" if ad else k2)
            elif isinstance(x, list):
                for i2, v2 in enumerate(x):
                    yuru2(v2, f"{ad}[{i2}]")
            elif isinstance(x, str):
                yaprak[f"{yol}:{ad}"] = x
        yuru2(veri, "")
        bilgi_say += len(yaprak) - once
    if bilgi_say < 500:
        bitir(OLCULEMEDI, f"{AD} (U10): ⓘ TR yaprak sayısı {bilgi_say} — vakum")
    gorulen = set()
    for anah, v in sorted(yaprak.items()):
        if RELIK.search(v):
            if anah in AYNA_BEKLER:
                gorulen.add(anah)
            else:
                bulgu.append(f"U10 {anah} «{v[:70]}»: «relik» — eşya türü TR'de RELIC (KARAR 116 f)")
        if KALINTI.search(v):
            if anah in DERECE:
                gorulen.add(anah)
            else:
                bulgu.append(f"U10 {anah} «{v[:70]}»: «Kalıntı» derece dışında — eşya türü RELIC "
                             f"(KARAR 116 f; derece ise DERECE istisnasına adıyla yaz)")
    for anah in sorted((DERECE | AYNA_BEKLER) - gorulen):
        bulgu.append(f"U10 istisna bayat: {anah} artık isabet değil — istisnayı sil")
    itally = ios_tally()
    if itally is None:
        bitir(OLCULEMEDI, f"{AD} (U11): iOS Tally tablosu okunamadı ({kaynak})")
    for anah, b in CAPA_L4.items():
        if yaprak.get(anah) != b:
            bulgu.append(f"U11 {anah} «{yaprak.get(anah)}» ≠ çapa «{b}» (KARAR 116 f)")
        iv = itally.get(anah.split(":", 1)[1])
        if iv != b:
            bulgu.append(f"U11 {anah} iOS «{iv}» ≠ çapa ({kaynak})")
    if not os.path.isfile(os.path.join(KOK, DEFTER)):
        # Ters kural boş kümede de ölçer: defter yoksa "deftere dönmedi" ile "bakamadım" aynı şekle girer.
        bitir(OLCULEMEDI, f"{AD} (U12): onaysız defter {DEFTER} YOK — ters kural ölçülemez")
    for anah in sorted(BEKLENEN_369_L4):
        if anah not in d:
            bulgu.append(f"U12 {anah} onaysız defterde yok (KARAR 81 c; onay 74 · 75)")
        elif d[anah] != yaprak.get(anah):
            bulgu.append(f"U12 {anah} defter «{d[anah]}» ≠ tablo «{yaprak.get(anah)}»")
    for anah in sorted(ONAY_369_L4 & set(d)):
        bulgu.append(f"U12 onaylı {anah} deftere döndü — ters kural (KARAR 81 c)")
    if BEKLENEN_369_L4 & ONAY_369_L4:
        bulgu.append("U12 aynı satır hem BEKLENEN hem ONAY kümesinde")
    for anah in sorted(set(CAPA_L4) - BEKLENEN_369_L4 - ONAY_369_L4):
        bulgu.append(f"U12 {anah} ne BEKLENEN ne ONAY kümesinde")

    if bulgu:
        print("\n".join("   🔴 " + b for b in bulgu))
        bitir(KIRMIZI, f"{AD}: {len(bulgu)} bulgu (kahraman unvanı TR)")
    bitir(YESIL, f"{AD}: 5/5 unvan · İngilizce artık 0 · «·» 0 · EN söze ek 0 · çapa 2/2 · iOS {kaynak} bayt bayt · "
                 f"defter {len(BEKLENEN_369)} bekliyor · onaylı {len(ONAY_369)} · relic eki 0 / {tablo_yaprak} TR yaprak "
                 f"({len(tablolar)} tablo) · çapa L3 3/3 iOS ile · L3 defter {len(BEKLENEN_369_L3)} bekliyor · "
                 f"tür sözü relik/KALINTI 0 / {len(yaprak)} yaprak (ⓘ {bilgi_say}; derece {len(DERECE)} · ayna bekler "
                 f"{len(AYNA_BEKLER)}) · çapa L4 5/5 iOS ile · L4 defter {len(BEKLENEN_369_L4)} bekliyor")


if __name__ == "__main__":
    main()
