"""KOŞULLAR EŞİTLİĞİ — RN Kullanım Şartları = Server /terms (Blok 480, 2026-10-26).

Kusur (ölçüldü, RN sk 6aa32bda ↔ Server sk 6b5e1840): `termsOfUse` 10 bölüm,
Server 15 · TR §2 «borsa ve kripto para ticari deneyimi» (KARAR 95/103) ·
«(Itemler)» · «oyun içindeki kaldıraçlı borsa» · iletişim e-postası ve adres
Server'dan farklı · tarih 07.10.2026 ↔ 2026-10-26.

Sözleşme:
  K1 · `{en,tr}.json › termsOfUse.sections` = Server `TERMS_EN/TR` bölüm
       bölüm: başlık `"<numara> <başlık>"`, içerik bayt bayt (`${SABİT}`ler
       Server değeriyle çözülür). RN Android hattıdır → Server'ın
       `platform=android` çıktısı (tam metin, §5 Android maddesi dahil);
       iOS'ta ekran o maddeyi `termsPlatformaGore` kuralıyla düşer
       (`src/screens/Legal/termsPlatforma.ts`).
  K2 · `screenTitle` = Server `headerTitle` · `lastUpdated` = Server
       `lastUpdatedLabel` (`LAST_UPDATED` çözülmüş).
  Yön tek: RN kopyası Server'a uyar. Server okunamazsa ⚪ (temiz DEĞİL).

Server kökü `kardes_kaynak("Server")` (`SK_AYNA_SERVER=../Server-…`), ref'ten okunur.
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, KIRMIZI, OLCULEMEDI, YESIL, bitir, kardes_kaynak  # noqa: E402

LEGAL = "src/features/app/legal.route.ts"


def sabitler(ts):
    return dict(re.findall(r"^const ([A-Z_]+) = '([^']*)';", ts, re.M))


def sunucu_terms(ts, dil):
    m = re.search(rf"export const TERMS_{dil.upper()}: Section\[\] = \[(.*?)\n\];", ts, re.S)
    if not m:
        raise ValueError(f"TERMS_{dil.upper()} bulunamadı")
    s = sabitler(ts)
    out = []
    for num, baslik, govde in re.findall(
        r"number: '([^']*)',\s*title: '([^']*)',\s*content: `(.*?)`,\s*\}", m.group(1), re.S
    ):
        out.append((f"{num} {baslik}", re.sub(r"\$\{([A-Z_]+)\}", lambda x: s[x.group(1)], govde)))
    if not out:
        raise ValueError(f"TERMS_{dil.upper()} ayrıştırılamadı")
    return out


def sunucu_etiket(ts):
    s = sabitler(ts)
    m = re.search(r"router\.get\('/terms'.*?\n\}\);", ts, re.S)
    if not m:
        raise ValueError("/terms rotası yok")
    bas = re.findall(r"headerTitle: '([^']*)'", m.group(0))
    tar = [t.replace("${LAST_UPDATED}", s["LAST_UPDATED"]) for t in re.findall(r"lastUpdatedLabel: `([^`]*)`", m.group(0))]
    if len(bas) != 2 or len(tar) != 2:
        raise ValueError("/terms etiketleri ayrıştırılamadı")
    return {"tr": (bas[0], tar[0]), "en": (bas[1], tar[1])}


def main():
    k = kardes_kaynak("Server")
    r = subprocess.run(["git", "-C", k["kok"], "show", f"{k['ref']}:{LEGAL}"], capture_output=True, text=True)
    if r.returncode != 0:
        bitir(OLCULEMEDI, f"kosullar_esitlik: Server {os.path.basename(k['kok'])}@{k['ref']} okunamadı")
    ts = r.stdout
    try:
        etiket = sunucu_etiket(ts)
        cift = {}
        for dil in ("en", "tr"):
            with open(os.path.join(KOK, f"src/localization/locales/{dil}.json"), encoding="utf-8") as f:
                rn = json.load(f)["termsOfUse"]
            cift[dil] = (sunucu_terms(ts, dil), rn)
    except (ValueError, KeyError, OSError) as e:
        bitir(OLCULEMEDI, f"kosullar_esitlik: ayrıştırılamadı ({e})")

    ihlal = []
    for dil, (srv, rn) in cift.items():
        if (rn.get("screenTitle"), rn.get("lastUpdated")) != etiket[dil]:
            ihlal.append(f"{dil} etiket ≠ Server /terms")
        bol = rn.get("sections") or []
        if len(bol) != len(srv):
            ihlal.append(f"{dil} bölüm sayısı RN {len(bol)} ≠ Server {len(srv)}")
        for i, ((st, sc), b) in enumerate(zip(srv, bol)):
            if b.get("title") != st:
                ihlal.append(f"{dil} sections[{i}].title ≠ Server")
            if b.get("content") != sc:
                ihlal.append(f"{dil} sections[{i}].content ≠ Server ({st.split(' ')[0]})")
    if ihlal:
        print("\n".join("   · " + x for x in ihlal))
        bitir(KIRMIZI, f"kosullar_esitlik: {len(ihlal)} ihlal (termsOfUse ≠ Server /terms)")
    n = {d: len(v[0]) for d, v in cift.items()}
    bitir(YESIL, f"kosullar_esitlik: termsOfUse = Server /terms (EN {n['en']} · TR {n['tr']} bölüm, android tam metin) · {os.path.basename(k['kok'])}@{k['ref']}")


if __name__ == "__main__":
    main()
