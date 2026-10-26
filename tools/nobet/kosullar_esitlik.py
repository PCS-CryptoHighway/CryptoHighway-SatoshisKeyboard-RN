"""KOŞULLAR EŞİTLİĞİ — RN Kullanım Şartları = Server /terms (Blok 480, 2026-10-26; Blok 485).

Kusur (ölçüldü, RN sk 6aa32bda ↔ Server sk 6b5e1840): `termsOfUse` 10 bölüm,
Server 15 · TR §2 «borsa ve kripto para ticari deneyimi» (KARAR 95/103) ·
«(Itemler)» · «oyun içindeki kaldıraçlı borsa» · iletişim e-postası ve adres
Server'dan farklı · tarih 07.10.2026 ↔ 2026-10-26.
Blok 485 (Server 482 + 485, sk 55ecf659): Server §4/§5/§6/§7'ye Android eşleri
ve §6 `androidTitle` geldi; RN Android oyuncusu Apple satırlarını görüyordu.

Sözleşme (tek kaynak Server baytı — AI Agents [990–1020 sn] «one source of truth … from any platform»):
  K1 · `{en,tr}.json › termsOfUse.sections` = Server `TERMS_EN/TR` KAYNAĞI bölüm
       bölüm: başlık `"<numara> <başlık>"`, `androidTitle` `"<numara> <androidTitle>"`
       (yalnız Server'da varsa), içerik bayt bayt (`${SABİT}`ler çözülür) —
       Apple satırları ve Android eşleri birlikte.
  K2 · `screenTitle` = Server `headerTitle` · `lastUpdated` = Server
       `lastUpdatedLabel` (`LAST_UPDATED` çözülmüş).
  K3 · ÇIKTI: ekranın seçicisi (`src/screens/Legal/termsPlatforma.ts`, TypeScript
       derleyicisiyle koşulur) `android` için Server `/terms?platform=android`,
       `ios` için Server varsayılan çıktısını verir. Server kuralı kaynaktan
       okunur: `esler(TERMS_X, '<önek>')` önekleri (eşin Apple satırı hemen üstü)
       + `essizler(TERMS_X, [...])` Apple maddeleri (Android'de eşsiz düşer).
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
    """Server TERMS_<DİL> kaynağı → [{title, androidTitle?, content}] (RN biçimi)."""
    m = re.search(rf"export const TERMS_{dil.upper()}: Section\[\] = \[(.*?)\n\];", ts, re.S)
    if not m:
        raise ValueError(f"TERMS_{dil.upper()} bulunamadı")
    s = sabitler(ts)
    out = []
    for num, baslik, abaslik, govde in re.findall(
        r"number: '([^']*)',\s*title: '([^']*)',(?:\s*androidTitle: '([^']*)',)?\s*content: `(.*?)`,\s*\}",
        m.group(1), re.S,
    ):
        b = {"title": f"{num} {baslik}"}
        if abaslik:
            b["androidTitle"] = f"{num} {abaslik}"
        b["content"] = re.sub(r"\$\{([A-Z_]+)\}", lambda x: s[x.group(1)], govde)
        out.append(b)
    if not out:
        raise ValueError(f"TERMS_{dil.upper()} ayrıştırılamadı")
    return out


def sunucu_kurali(ts, dil):
    """Server `TERMS_ANDROID_ESLERI` girdileri: eş önekleri + eşsiz Apple maddesi önekleri."""
    d = dil.upper()
    esler = re.findall(rf"\.\.\.esler\(TERMS_{d}, ('[^']*'|\"[^\"]*\")\)", ts)
    essiz = re.search(rf"\.\.\.essizler\(TERMS_{d}, \[(.*?)\]\)", ts, re.S)
    if not esler or not essiz:
        raise ValueError(f"TERMS_ANDROID_ESLERI {dil} ayrıştırılamadı")
    dize = lambda x: x[1:-1]
    return [dize(e) for e in esler], [dize(e) for e in re.findall(r"'[^']*'|\"[^\"]*\"", essiz.group(1))]


def sunucu_cikti(kaynak, kural, android):
    """Server `termsPlatformaGore` (tam satır eşitliği, bölümler arası tek küme)."""
    esler, essiz = kural
    apple, eslik = set(), set()
    for b in kaynak:
        st = b["content"].split("\n")
        for i, l in enumerate(st):
            if any(l.startswith(o) for o in esler):
                if i == 0:
                    raise ValueError(f"{b['title']} Android eşinin üstünde Apple satırı yok")
                apple.add(st[i - 1])
                eslik.add(l)
            if any(l.startswith(o) for o in essiz):
                apple.add(l)
    for o in essiz:
        if not any(l.startswith(o) for b in kaynak for l in b["content"].split("\n")):
            raise ValueError(f"§5 eşsiz Apple maddesi bulunamadı ({o})")
    dusen = apple if android else eslik
    return [{"title": b["androidTitle"] if android and b.get("androidTitle") else b["title"],
             "content": "\n".join(l for l in b["content"].split("\n") if l not in dusen)} for b in kaynak]


SECICI = r"""
const ts = require('typescript'); const fs = require('fs'); const path = require('path');
const kok = process.argv[1];
const kod = ts.transpileModule(fs.readFileSync(path.join(kok, 'src/screens/Legal/termsPlatforma.ts'), 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019 } }).outputText;
const m = { exports: {} }; new Function('module', 'exports', 'require', kod)(m, m.exports, require);
const out = {};
for (const dil of ['en', 'tr']) {
  const s = JSON.parse(fs.readFileSync(path.join(kok, `src/localization/locales/${dil}.json`), 'utf8')).termsOfUse.sections;
  out[dil] = { android: m.exports.termsPlatforma(s, 'android'), ios: m.exports.termsPlatforma(s, 'ios') };
}
process.stdout.write(JSON.stringify(out));
"""


def rn_cikti():
    r = subprocess.run(["node", "-e", SECICI, KOK], capture_output=True, text=True, cwd=KOK)
    if r.returncode != 0:
        raise ValueError(f"termsPlatforma koşulamadı: {r.stderr.strip()[:200]}")
    return json.loads(r.stdout)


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
        cift, cikti = {}, {}
        for dil in ("en", "tr"):
            with open(os.path.join(KOK, f"src/localization/locales/{dil}.json"), encoding="utf-8") as f:
                rn = json.load(f)["termsOfUse"]
            kaynak = sunucu_terms(ts, dil)
            kural = sunucu_kurali(ts, dil)
            cift[dil] = (kaynak, rn)
            cikti[dil] = {"android": sunucu_cikti(kaynak, kural, True), "ios": sunucu_cikti(kaynak, kural, False)}
        rn_sec = rn_cikti()
    except (ValueError, KeyError, OSError, json.JSONDecodeError) as e:
        bitir(OLCULEMEDI, f"kosullar_esitlik: ayrıştırılamadı ({e})")

    ihlal = []
    for dil, (srv, rn) in cift.items():
        if (rn.get("screenTitle"), rn.get("lastUpdated")) != etiket[dil]:
            ihlal.append(f"{dil} etiket {(rn.get('screenTitle'), rn.get('lastUpdated'))} ≠ Server /terms {etiket[dil]}")
        bol = rn.get("sections") or []
        if len(bol) != len(srv):
            ihlal.append(f"{dil} bölüm sayısı RN {len(bol)} ≠ Server {len(srv)}")
        for i, (sb, b) in enumerate(zip(srv, bol)):
            for alan in ("title", "androidTitle", "content"):
                if b.get(alan) != sb.get(alan):
                    ihlal.append(f"{dil} sections[{i}].{alan} ≠ Server kaynağı ({sb['title'].split(' ')[0]})")
        for plat in ("android", "ios"):
            beklenen, gercek = cikti[dil][plat], rn_sec[dil][plat]
            if len(beklenen) != len(gercek):
                ihlal.append(f"{dil} {plat} çıktısı bölüm sayısı RN {len(gercek)} ≠ Server {len(beklenen)}")
            for sb, b in zip(beklenen, gercek):
                if (b.get("title"), b.get("content")) != (sb["title"], sb["content"]):
                    ihlal.append(f"{dil} {plat} çıktısı {sb['title'].split(' ')[0]} ≠ Server /terms{'?platform=android' if plat == 'android' else ''}")
    if ihlal:
        print("\n".join("   · " + x for x in ihlal))
        bitir(KIRMIZI, f"kosullar_esitlik: {len(ihlal)} ihlal (termsOfUse ≠ Server /terms)")
    n = {d: len(v[0]) for d, v in cift.items()}
    bitir(YESIL, f"kosullar_esitlik: termsOfUse = Server /terms kaynağı (EN {n['en']} · TR {n['tr']} bölüm) · android/ios çıktısı = Server · {os.path.basename(k['kok'])}@{k['ref']}")


if __name__ == "__main__":
    main()
