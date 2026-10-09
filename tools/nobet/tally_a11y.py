#!/usr/bin/env python3
"""THE TALLY erişilebilirlik etiketleri ↔ iOS (RN-tally-a11y, Blok 130).

Ölçüm (Blok 126 raporu): iOS `Components/Tally/TallySeridi.swift` her düğüme
durumuna göre ayrı bir erişilebilirlik etiketi verir (`dugumSesi`), çekim
düğmesine ipucu (`tally.a11y.draw`) ekler; RN `TallySeridi.tsx` düğümleri
etiketsiz bırakıyordu, ipucu yoktu → `tally.a11y.knot.pending/locked` ve
`tally.a11y.draw` RN'de çağıransızdı. Dil satırları zaten vardı.

iOS (kaynak `SK_IOS_KOK` (yoksa ../IOS) çalışma ağacı, `SK_IOS_REF` verilirse
`git show <ref>:…`; okunamazsa ⚪ ölçülemedi):
  I1  `Tally.strings` EN + TR'deki her `tally.a11y.*` satırı (≥ 7, yoksa 🔴 vakum)
  I2  `TallySeridi.swift` içinde çağrılan her `tally.a11y.*` anahtarı
  I3  `dugumSesi` durum → anahtar eşlemesi (`.cekildi` · `.bekliyor` · `.kilitli`)
      ve kilitlide eşik argümanı
RN (`src/sk/ekranlar/ilerleme/`):
  R1  I1'in her satırı `dil/en.json` + `dil/tr.json`de BAYT BAYT
  R2  I2'nin her anahtarı `TallySeridi.tsx`te `t('…'` ile çağrılır (iOS'ta
      okunan her etiket RN'de de okunur)
  R3  `dugumSesi` aynı eşleme: 'cekildi' → drawn · 'bekliyor' → pending ·
      'kilitli' → locked + `d.esik`; ad `tally.sigil.<id>.name`
  R4  her düğüm (`tally-dugum-…`) `accessible` + `accessibilityRole` +
      `accessibilityLabel={dugumSesi(d, durum)}` taşır
  R5  çekim düğmesi `accessibilityHint={t('tally.a11y.draw', …)}`; `Bas` ipucunu
      `Pressable`a geçirir
KARAR 87 (Blok 138 ← iOS 132 `hatBlogu`; önce özet, ayrıntı istenince):
  I4  iOS hat `.accessibilityElement(children: .contain)` kabı, özet
      (`sesliCumle`) düğümlerden ÖNCE tek öğe, "düğüm N / 8" `accessibilityHidden`
      — iOS ref bu biçimde değilse 🔴 (nöbet iOS ⊇ Blok 132 ister)
  R6  RN hat `tally-hat` kabı KENDİSİ odak değil (`accessible` / etiket yok —
      TalkBack'te `accessible` ebeveyn çocukları yutar, Blok 130 bulgusu);
      `tally-ozet` üst satırı `accessible` + `accessibilityLabel={sesli}`, dosyada
      TEK özet, düğüm haritasından ÖNCE; `tally-dugum-satiri` ("düğüm N / 8")
      `accessibilityElementsHidden` + `importantForAccessibility="no-hide-descendants"`
KARAR 87 (e) (Blok 157 ← iOS 143 `sesliCumle`; yalnız karar bilgisi):
  I5  iOS `Tally.stringsdict` `tally.a11y.pending` (EN one/other · TR other);
      `sesliCumle` 0 nişanda `tally.a11y.line`, değilse `tally.a11y.line.pending`
      + `TallyMetin.cogul("tally.a11y.pending", …)`; özet `.accessibilityHint`
      = `tally.channel` — iOS ref bu biçimde değilse 🔴 (iOS ⊇ Blok 143)
  R7  RN dil `tally.a11y.pending#one` / `#other` = iOS stringsdict düzlenmiş
      hâli BAYT BAYT (ilerleme `cikar.mjs` `cogulDuzle`); `sesli` iki dallı
      (`bekleyen.length === 0` → `tally.a11y.line` · değilse `.line.pending`
      + `cogul('tally.a11y.pending', bekleyen.length)`); özette "düğüm N / 8"
      YOK (`TallyHatti.ulasilan` · `TallyHatti.sayi` `sesli`de geçmez);
      `tally-ozet` `accessibilityHint={t('tally.channel')}`
Sayılı TR satırları (`'de` ekli) ilerleme `t` kapısından geçer: `tr_sayi_eki` S7.
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, cogul_metinleri, cogul_yolu  # noqa: E402

AD = "tally_a11y"
IOS_KOK = os.environ.get("SK_IOS_KOK") or os.path.join(os.path.dirname(KOK), "IOS")
IOS_REF = os.environ.get("SK_IOS_REF")
RN = os.path.join(KOK, "src/sk/ekranlar/ilerleme")
SERIT = os.path.join(RN, "TallySeridi.tsx")
ORTAK_TSX = os.path.join(RN, "ortak.tsx")
SATIR = re.compile(r'^\s*"((?:[^"\\]|\\.)*)"\s*=\s*"((?:[^"\\]|\\.)*)"\s*;', re.M)


def ios_oku(yol):
    if IOS_REF:
        r = subprocess.run(["git", "-C", IOS_KOK, "show", f"{IOS_REF}:{yol}"], capture_output=True, text=True)
        return r.stdout if r.returncode == 0 else None
    p = os.path.join(IOS_KOK, yol)
    return open(p, encoding="utf-8").read() if os.path.exists(p) else None


def coz(ham):
    return ham.replace('\\"', '"').replace("\\n", "\n").replace("\\\\", "\\")


def govde(t, imza):
    i = t.find(imza)
    if i < 0:
        return ""
    j = t.find("{", i)
    d = 0
    for k in range(j, len(t)):
        d += t[k] == "{"
        d -= t[k] == "}"
        if d == 0:
            return t[j:k + 1]
    return ""


def main():
    ios_dil = {d: ios_oku(f"CryptoHighway/Localization/{d}.lproj/Tally.strings") for d in ("en", "tr")}
    ios_serit = ios_oku("CryptoHighway/Components/Tally/TallySeridi.swift")
    if None in ios_dil.values() or ios_serit is None:
        bitir(OLCULEMEDI, f"{AD}: iOS Tally kaynağı okunamadı ({IOS_KOK}{' @' + IOS_REF if IOS_REF else ''}) — ölçülemedi")
    k = []
    # ── I1 / R1 dil ─────────────────────────────────────────────────────────
    ios_satir = {d: {a: coz(v) for a, v in SATIR.findall(m) if a.startswith("tally.a11y.")} for d, m in ios_dil.items()}
    # iOS 156: çoğul şablonlar `.stringsdict`te — `other` açılımı (`ortak.cogul_metinleri`); taşınan anahtar "yok" sayılmaz. Kendi `#one/#other` diye
    # düzlediği `tally.a11y.pending` (I5/R7) düz kopya olarak girmez.
    for d in ios_satir:
        cogul = cogul_metinleri(ios_oku(cogul_yolu(f"CryptoHighway/Localization/{d}.lproj/Tally.strings")) or "", haric=("tally.a11y.pending",))
        ios_satir[d].update({a: v for a, v in cogul.items() if a.startswith("tally.a11y.")})
    if min(len(v) for v in ios_satir.values()) < 7:
        k.append(f"VAKUM iOS tally.a11y satırı {[len(v) for v in ios_satir.values()]} (≥ 7)")
    for d in ("en", "tr"):
        rn = json.load(open(os.path.join(RN, f"dil/{d}.json"), encoding="utf-8"))
        for a, v in sorted(ios_satir[d].items()):
            if a not in rn:
                k.append(f"R1 {d}.json `{a}` yok")
            elif rn[a] != v:
                k.append(f"R1 {d}.json `{a}` iOS'tan farklı")
    # ── I2 / R2 çağrılar ────────────────────────────────────────────────────
    ios_cagri = set(re.findall(r'"(tally\.a11y\.[a-zA-Z.]+)"', ios_serit))
    serit = open(SERIT, encoding="utf-8").read()
    rn_cagri = set(re.findall(r"(?:\bt|\bcogul)\(\s*'(tally\.a11y\.[a-zA-Z.]+)'", serit))
    if len(ios_cagri) < 7:
        k.append(f"VAKUM iOS TallySeridi tally.a11y çağrısı {len(ios_cagri)} (≥ 7)")
    for a in sorted(ios_cagri - rn_cagri):
        k.append(f"R2 iOS `{a}` okuyor, RN TallySeridi okumuyor")
    # ── I3 / R3 durum → etiket ─────────────────────────────────────────────
    ios_ses = govde(ios_serit, "private func dugumSesi(")
    ios_es = dict(re.findall(r'case \.(cekildi|bekliyor|kilitli):\s*return TallyMetin\.tf\("tally\.a11y\.knot\.(\w+)"', ios_ses))
    if len(ios_es) != 3 or not re.search(r'"tally\.a11y\.knot\.locked", ad, dugum\.esik\)', ios_ses):
        k.append(f"VAKUM iOS `dugumSesi` eşlemesi okunamadı ({ios_es})")
    rn_ses = govde(serit, "const dugumSesi = (")
    if not rn_ses:
        k.append("R3 RN `dugumSesi` yok")
    rn_es = dict(re.findall(r"case '(cekildi|bekliyor|kilitli)':\s*return t\('tally\.a11y\.knot\.(\w+)'", rn_ses))
    if rn_es != ios_es:
        k.append(f"R3 RN durum → etiket {rn_es} ≠ iOS {ios_es}")
    if rn_ses and not re.search(r"t\('tally\.a11y\.knot\.locked', ad, d\.esik\)", rn_ses):
        k.append("R3 kilitli düğüm eşiği okumuyor (`ad, d.esik`)")
    if rn_ses and not re.search(r"const ad = t\(`tally\.sigil\.\$\{d\.sigilId\}\.name`\)", rn_ses):
        k.append("R3 düğüm adı `tally.sigil.<id>.name`den değil")
    # ── R4 düğüm öğesi ─────────────────────────────────────────────────────
    m = re.search(r"<View\s+key=\{d\.sira\}\s+testID=\{`tally-dugum-[^>]*>", serit, re.S)
    dugum = m.group(0) if m else ""
    for parca, ad in ((r"\baccessible\b", "accessible"), (r'accessibilityRole="text"', 'accessibilityRole="text"'),
                      (r"accessibilityLabel=\{dugumSesi\(d, durum\)\}", "accessibilityLabel={dugumSesi(d, durum)}")):
        if not re.search(parca, dugum):
            k.append(f"R4 düğüm öğesi `{ad}` taşımıyor")
    # ── R5 çekim ipucu ─────────────────────────────────────────────────────
    if not re.search(r"accessibilityHint=\{t\('tally\.a11y\.draw', t\(`tally\.sigil\.\$\{d\.sigilId\}\.name`\)\)\}", serit):
        k.append("R5 çekim düğmesi `tally.a11y.draw` ipucunu taşımıyor")
    ortak = open(ORTAK_TSX, encoding="utf-8").read()
    bas = govde(ortak, "export const Bas: React.FC<")
    bas_tam = ortak[ortak.find("export const Bas: React.FC<"):ortak.find("// ── İtilen ekran kabuğu")]
    if "accessibilityHint?: string" not in bas or "accessibilityHint={accessibilityHint}" not in bas_tam:
        k.append("R5 `Bas` ipucunu `Pressable`a geçirmiyor")
    # ── I4 / R6 KARAR 87 hat ───────────────────────────────────────────────
    ios_hat = govde(ios_serit, "private var hatBlogu")
    ios_kap = re.findall(r"\.accessibilityElement\(children: \.(\w+)\)", ios_hat)
    ios_ozet, ios_dugum = ios_hat.find(".accessibilityLabel(sesliCumle)"), ios_hat.find("ForEach(TallyHatti.dugumler)")
    if (not ios_kap or ios_kap[-1] != "contain" or ios_hat.count(".accessibilityLabel(sesliCumle)") != 1
            or ios_dugum < 0 or ios_ozet > ios_dugum
            or not re.search(r'"tally\.knot"[^\n]*\)\s*(?:\.[^\n]*\n\s*)*?\.accessibilityHidden\(true\)', ios_hat)):
        k.append("I4 iOS `hatBlogu` KARAR 87 biçiminde değil (kap `.contain` · özet önce · tekrar gizli) — iOS ref ⊇ Blok 132 olmalı")
    acilis = lambda tid: (re.search(r"<View\b[^>]*testID=\"" + tid + r"\"[^>]*>", serit, re.S) or re.search(r"<\w+\b[^>]*testID=\"" + tid + r"\"[^>]*>", serit, re.S))
    hat = acilis("tally-hat")
    if not hat:
        k.append("R6 hat kabı `tally-hat` yok")
    elif re.search(r"\baccessible\b(?!\w)|accessibilityLabel=", hat.group(0)):
        k.append("R6 hat kabı kendisi odak (`accessible`/etiket) — çocuk düğümleri yutar (KARAR 87)")
    ust = acilis("tally-ozet")
    dugum_yeri = serit.find("TallyHatti.dugumler.map(")
    if not ust:
        k.append("R6 özet üst satırı `tally-ozet` yok")
    else:
        if not re.search(r"\baccessible\b(?!=\{false\})", ust.group(0)) or "accessibilityLabel={sesli}" not in ust.group(0):
            k.append("R6 `tally-ozet` tek öğe değil (`accessible` + `accessibilityLabel={sesli}`)")
        if dugum_yeri < 0 or ust.start() > dugum_yeri:
            k.append("R6 özet düğümlerden SONRA — önce özet, ayrıntı istenince (KARAR 87)")
    if serit.count("accessibilityLabel={sesli}") != 1:
        k.append(f"R6 özet etiketi {serit.count('accessibilityLabel={sesli}')} kez (tek olmalı)")
    tekrar = acilis("tally-dugum-satiri")
    if not tekrar or "t('tally.knot'" not in serit[tekrar.end():tekrar.end() + 200]:
        k.append("R6 \"düğüm N / 8\" satırı `tally-dugum-satiri` yok")
    elif "accessibilityElementsHidden" not in tekrar.group(0) or 'importantForAccessibility="no-hide-descendants"' not in tekrar.group(0):
        k.append("R6 \"düğüm N / 8\" satırı TalkBack/VoiceOver'a açık — özetin tekrarı (KARAR 87)")
    # ── I5 / R7 KARAR 87 (e) özet: yalnız karar bilgisi ───────────────────
    ios_sozluk = {d: ios_oku(f"CryptoHighway/Localization/{d}.lproj/Tally.stringsdict") for d in ("en", "tr")}
    ios_ses_cumle = govde(ios_serit, "private var sesliCumle")
    if (None in ios_sozluk.values() or "tally.a11y.line.pending" not in ios_ses_cumle
            or 'TallyMetin.cogul("tally.a11y.pending"' not in ios_ses_cumle or "bekleyenler.isEmpty" not in ios_ses_cumle
            or '.accessibilityHint(TallyMetin.t("tally.channel"))' not in ios_hat):
        k.append("I5 iOS `sesliCumle` KARAR 87 (e) biçiminde değil (iki dal · stringsdict çoğulu · kanal ipucu) — iOS ref ⊇ Blok 143 olmalı")
    else:
        def cogul_duzle(plist):
            m = re.search(r"<key>tally\.a11y\.pending</key>(.*?)</dict>\s*</dict>", plist, re.S)
            blok = m.group(1) if m else ""
            kat = dict(re.findall(r"<key>(one|other)</key>\s*<string>([^<]*)</string>", blok))
            return {"one": kat.get("one", kat.get("other")), "other": kat.get("other")}
        for d in ("en", "tr"):
            beklenen = cogul_duzle(ios_sozluk[d])
            rn = json.load(open(os.path.join(RN, f"dil/{d}.json"), encoding="utf-8"))
            if None in beklenen.values():
                k.append(f"I5 iOS {d} `tally.a11y.pending` çoğulu okunamadı")
            for kat, v in beklenen.items():
                if rn.get(f"tally.a11y.pending#{kat}") != v:
                    k.append(f"R7 {d}.json `tally.a11y.pending#{kat}` iOS stringsdict'ten farklı ya da yok")
    sesli_m = re.search(r"const sesli\s*=([\s\S]*?);\n", serit)
    sesli = sesli_m.group(1) if sesli_m else ""
    if not sesli:
        k.append("R7 RN `sesli` özeti yok")
    else:
        if "ulasilan" in sesli or "TallyHatti.sayi" in sesli:
            k.append("R7 özet \"düğüm N / 8\" taşıyor (KARAR 87 e: sekiz düğüm ayrı odakta)")
        if not re.search(r"bekleyen\.length === 0\s*\?\s*t\(\s*'tally\.a11y\.line',", sesli):
            k.append("R7 0 nişanda yan cümlesiz `tally.a11y.line` dalı yok")
        if not re.search(r"t\(\s*'tally\.a11y\.line\.pending',[\s\S]*cogul\(\s*'tally\.a11y\.pending',\s*bekleyen\.length\s*\)", sesli):
            k.append("R7 bekleyen nişan `tally.a11y.line.pending` + `cogul('tally.a11y.pending', …)` değil")
    if ust and "accessibilityHint={t('tally.channel')}" not in ust.group(0):
        k.append("R7 `tally-ozet` kanal ipucunu (`tally.channel`) taşımıyor")
    if k:
        for x in k:
            print(f"  · {x}")
        bitir(KIRMIZI, f"{AD}: {len(k)} ihlal")
    bitir(YESIL, f"{AD}: iOS {len(ios_satir['en'])} satır EN+TR bayt bayt · {len(ios_cagri)} çağrı RN'de · "
                 f"durum → etiket 3/3 · 8 düğüm etiketli · çekim ipucu ✓ · KARAR 87 hat: kap · özet önce · tekrar gizli ✓ · (e) özet 3 sayı · çoğul · kanal ipucu ✓ ({os.path.basename(IOS_KOK)}"
                 f"{' @' + IOS_REF if IOS_REF else ''})")


if __name__ == "__main__":
    main()
