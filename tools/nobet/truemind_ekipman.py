#!/usr/bin/env python3
"""Activity TRUE MIND kartı + EQUIPMENT bölümü — iOS aynası (Blok 147; eksiltme açığı).

iOS `ActivityView` kahraman kartının hemen altında `TrueMindCard` (Components/TrueMind)
ve EQUIPMENT bölümünü (`ActivitySectionLabel` + `LFAEquipmentSection` +
`LFABadgeSection`) çizer; RN Activity'de ikisi de yoktu (Blok 144 (3) tablosu).
Ölçülen (her biri dosya:satır ya da anahtar adı; değer basılmaz):

  T1  yer: iOS sırası kahraman → TRUE MIND → EQUIPMENT ⇒ RN Activity
      `<KahramanKarti` < `<TrueMindKarti` < `<EkipmanBolumu` < `<PnlStats`
  T2  veri YALNIZ gerçek kaynaktan: TRUE MIND `useTmeEvi(` (`GET /tme/home`, tip
      iOS `TmeHome`un okunan alanlarını taşır) · EQUIPMENT `useBadgeStatus(`
      (`/lfa/badge`) + `useRozetYuvalari(` (`GET /v3/badges`, servis
      `lfa.service.ts`); yüzey ve mantık dosyası `apiClient`e gitmez; literal veri
      (`remaining: 3`, `paragon: 1200` …) ve `Math.random` 0
  T3  dil: iOS yüzeylerinin okuduğu HER anahtar (TrueMindCard `Text("…")` ·
      `TrueMind.voiceLine` · EQUIPMENT etiketi · yuva · rozet · pasif etiketi)
      RN ilerleme tablosunda EN+TR iOS değeriyle BİREBİR ve RN yüzeyi/mantığı
      her birini `'anahtar'` olarak okur
  T4  a11y: TRUE MIND dört satırı TEK öğe (`accessible` + `voiceLine`) · ATTACK ve
      yuvalar `accessibilityRole="button"` · TERMINAL yuvası `disabled`
  T5  dokunuş: iOS yuva/soğuk satır `router.pushX(` iOS `SKYol.swift` eşlemesiyle
      ⇒ RN `yolYurut('<yol>'`; ATTACK `ctaRoute` "lfa" → `lfaPlay` (iOS `.streak`
      sekmesi = `LFAPlayView` = `SKYol.lfaPlay`), "terminal" → `navigateToTerminal(.item)`
      eşlemesi; SKYol'da vakası olmayan push yalnız ISTISNA'da (bayatlarsa 🔴)
  T6  ZERO LAW: `'0/3'` literali 0, sıfır yuvada `toTarget(`; `floor1` taban/kanıt
      sayılarında; borç ve THE STANDING sıfırda çizilmez (`> 0` / `>= 1` kapısı)
  T7  kapı + cihaz anahtarı: kart `available` değilse ya da okunmadıysa `null`;
      düşüş anı iOS adıyla `'tme.floorSeen'`
  T8  çıpa: iOS `.id(SKRayKoku.trueMindCipasi)` ⇒ RN `trueMind` yolu boş kök değil
      (grup `rotalar.ts` Activity'ye `TRUE_MIND_CIPASI` ile gider)

iOS kaynağı `git -C <SK_IOS_KOK|../IOS> show <SK_IOS_REF|origin/sk>:…`; okunamazsa
⚪ ölçülemedi (kopya liste ile yeşil verilmez).
"""
import hashlib
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, kardes_kaynak, cogul_metinleri, cogul_yolu  # noqa: E402

AD = "truemind_ekipman"
IOS_KOK, IOS_REF = kardes_kaynak("IOS")["kok"], kardes_kaynak("IOS")["ref"]  # filo env'i (Blok 162)

IOS_TM = "CryptoHighway/Components/TrueMind/TrueMindCard.swift"
IOS_TM_MODEL = "CryptoHighway/Model/TrueMind.swift"
IOS_ACTIVITY = "CryptoHighway/View/Main/Activity/ActivityView.swift"
IOS_YUVA = "CryptoHighway/NewComponents/Activity/LFAEquipmentSection.swift"
IOS_ROZET = "CryptoHighway/NewComponents/Activity/LFABadgeSection.swift"
IOS_ROZET_MODEL = "CryptoHighway/Model/LFABadge.swift"
IOS_YOL = "CryptoHighway/SK/Kabuk/SKYol.swift"
IOS_DIL = "CryptoHighway/Localization/{dil}.lproj/Localizable.strings"

ACTIVITY = "src/screens/ActivityScreen/index.tsx"
TM_KART = "src/screens/ActivityScreen/components/TrueMindKarti/index.tsx"
EKIPMAN = "src/screens/ActivityScreen/components/EkipmanBolumu/index.tsx"
TM_MANTIK = "src/sk/ekranlar/aktivite/trueMind.ts"
EK_MANTIK = "src/sk/ekranlar/aktivite/ekipman.ts"
SERVIS = "src/services/lfa/lfa.service.ts"
KANCA = "src/hook/LFA/lfa.hook.ts"
TIP = "src/sk/ekranlar/salon/tipler.ts"
ROTALAR = "src/sk/ekranlar/salon/rotalar.ts"
RN_DIL = "src/sk/ekranlar/ilerleme/dil/{dil}.json"

# iOS'un dokunduğu ama RN'de VARIŞI olmayan push'lar — gerekçe zorunlu.
# iOS SKYol'a vakası eklenirse ya da RN'de ekranı doğarsa istisna BAYAT (🔴).
ISTISNA_PUSH = {
    "CryptoEquipment": ("CryptoEquipment", "PRO yuvası: iOS `CryptoEquipmentView` (SKYol vakası yok); RN'de ekranı yok → yuva okunur, dokunulmaz"),
}

# TR değeri proje ad taramasının (CLAUDE.md §6) sözcüklerinden biriyle aynı Türkçe ortak
# sözcüğü taşıyan anahtarlar: RN TR tablosuna YAZILMAZ (commit kuralı), RN TR'de EN'e
# düşer. Kayıt iOS TR değerinin sha256'sı; değer değişirse istisna BAYAT (🔴, yeniden
# ölç). Kural daralınca (ORKESTRA-KUYRUK 10-08 07:4x önerisi) liste silinir.
AD_CAKISMASI = {
    "tme.voice.score": "55f387da9d66a69482e0876c0b0269f3730f98e86e8d8f972bf292c8397b71a1",
}

# `TmeHome`un iOS kartında okunan alanları (tip bunları taşımalı).
TME_ALANLARI = [
    "available", "sessionTarget", "willDays", "mindScore", "streakDays", "remaining",
    "sittingsReached", "slipping", "amount", "tier", "run", "lifetime", "peak",
    "capToday", "chainOpen", "askLine", "namingLine", "ctaRoute", "ctaLabel",
]


def ios(yol):
    r = subprocess.run(["git", "-C", IOS_KOK, "show", f"{IOS_REF}:{yol}"], capture_output=True)
    if r.returncode != 0:
        return None
    return r.stdout.decode("utf-8")


def oku(yol):
    p = os.path.join(KOK, yol)
    if not os.path.exists(p):
        return None
    with open(p, encoding="utf-8") as f:
        return f.read()


def strings_coz(metin):
    tablo = {}
    for m in re.finditer(r'^"([^"]+)"\s*=\s*"((?:[^"\\]|\\.)*)";', metin, re.M):
        tablo[m.group(1)] = m.group(2).replace('\\"', '"').replace("\\n", "\n").replace("\\\\", "\\")
    return tablo


def govde(metin, imza):
    """`imza`yla başlayan Swift gövdesi (süslü parantez dengesiyle)."""
    i = metin.find(imza)
    if i < 0:
        return ""
    j = metin.find("{", i)
    d = 0
    for k in range(j, len(metin)):
        if metin[k] == "{":
            d += 1
        elif metin[k] == "}":
            d -= 1
            if d == 0:
                return metin[j:k + 1]
    return ""


def main():
    hatalar = []
    kaynak = {y: ios(y) for y in (IOS_TM, IOS_TM_MODEL, IOS_ACTIVITY, IOS_YUVA, IOS_ROZET, IOS_ROZET_MODEL, IOS_YOL)}
    if any(v is None for v in kaynak.values()):
        bitir(OLCULEMEDI, f"{AD}: iOS kaynağı okunamadı ({IOS_KOK} @ {IOS_REF})")
    tm_ios, model_ios, act_ios = kaynak[IOS_TM], kaynak[IOS_TM_MODEL], kaynak[IOS_ACTIVITY]
    yuva_ios, rozet_ios, rmodel_ios, yol_ios = kaynak[IOS_YUVA], kaynak[IOS_ROZET], kaynak[IOS_ROZET_MODEL], kaynak[IOS_YOL]
    ios_en = ios(IOS_DIL.format(dil="en"))
    ios_tr = ios(IOS_DIL.format(dil="tr"))
    if ios_en is None or ios_tr is None:
        bitir(OLCULEMEDI, f"{AD}: iOS dil tablosu okunamadı")
    ios_tablo = {"en": strings_coz(ios_en), "tr": strings_coz(ios_tr)}
    # iOS 156: çoğul şablonlar `.stringsdict`te — `other` açılımı (`ortak.cogul_metinleri`); taşınan anahtar "yok" sayılmaz.
    for d in ios_tablo:
        ios_tablo[d].update(cogul_metinleri(ios(cogul_yolu(IOS_DIL.format(dil=d))) or ""))

    activity = oku(ACTIVITY) or ""
    dosyalar = {}
    for yol in (TM_KART, EKIPMAN, TM_MANTIK, EK_MANTIK):
        icerik = oku(yol)
        if icerik is None:
            hatalar.append(f"T1 {yol} yok — iOS yüzeyinin RN karşılığı yok")
            icerik = ""
        dosyalar[yol] = icerik
    tm = dosyalar[TM_KART] + "\n" + dosyalar[TM_MANTIK]
    ek = dosyalar[EKIPMAN] + "\n" + dosyalar[EK_MANTIK]

    # T1 — yer (iOS sırası).
    i_h, i_t = act_ios.find("CharacterHeroCard()\n                        .padding(.horizontal"), act_ios.find("TrueMindCard()")
    i_e = act_ios.find("LFAEquipmentSection()")
    i_b = act_ios.find("LFABadgeSection()")
    if min(i_t, i_e, i_b) < 0 or not (i_t < i_e < i_b):
        hatalar.append("T1 VAKUM: iOS ActivityView'da TrueMindCard → LFAEquipmentSection → LFABadgeSection sırası okunamadı")
    sira = [activity.find(x) for x in ("<KahramanKarti", "<TrueMindKarti", "<EkipmanBolumu", "<PnlStats")]
    if sira[1] < 0:
        hatalar.append(f"T1 {ACTIVITY}: <TrueMindKarti çizilmiyor (iOS ActivityView çiziyor)")
    if sira[2] < 0:
        hatalar.append(f"T1 {ACTIVITY}: <EkipmanBolumu çizilmiyor (iOS ActivityView çiziyor)")
    if min(sira) >= 0 and not (sira[0] < sira[1] < sira[2] < sira[3]):
        hatalar.append(f"T1 {ACTIVITY}: sıra KahramanKarti → TrueMindKarti → EkipmanBolumu → PnlStats değil")
    if i_h < 0 and "CharacterHeroCard()" not in act_ios:
        hatalar.append("T1 VAKUM: iOS ActivityView'da CharacterHeroCard yok")

    # T2 — veri yalnız gerçek kaynaktan.
    if "useTmeEvi(" not in dosyalar[TM_KART]:
        hatalar.append(f"T2 {TM_KART}: useTmeEvi( okunmuyor")
    for kanca in ("useBadgeStatus(", "useRozetYuvalari("):
        if kanca not in dosyalar[EKIPMAN]:
            hatalar.append(f"T2 {EKIPMAN}: {kanca} okunmuyor")
    servis = oku(SERVIS) or ""
    if not re.search(r"apiClient\.get<[^>]+>\('/v3/badges'\)", servis):
        hatalar.append(f"T2 {SERVIS}: GET /v3/badges (üç yuva) istemcisi yok")
    if "useRozetYuvalari" not in (oku(KANCA) or ""):
        hatalar.append(f"T2 {KANCA}: useRozetYuvalari yok")
    tip = oku(TIP) or ""
    tme_tip = re.search(r"export type TmeEvi\b[\s\S]*?\n};", tip)
    if not tme_tip:
        hatalar.append(f"T2 {TIP}: TmeEvi tipi okunamadı")
    else:
        for alan in TME_ALANLARI:
            if not re.search(rf"\b{alan}\??:", tme_tip.group(0)):
                hatalar.append(f"T2 {TIP}: TmeEvi.{alan} yok (iOS TmeHome okuyor)")
    for yol, metin in dosyalar.items():
        if "apiClient" in metin:
            hatalar.append(f"T2 {yol}: apiClient'e doğrudan gidiyor")
        if "Math.random" in metin:
            hatalar.append(f"T2 {yol}: Math.random")
        for m in re.finditer(r"\b(remaining|mindScore|willDays|sessionTarget|sittingsReached|amount|lifetime|peak|equippedCount|paragon|frameLevel|passiveLevel)\s*:\s*\d", metin):
            satir = metin[: m.start()].count("\n") + 1
            hatalar.append(f"T2 {yol}:{satir}: literal veri ({m.group(1)})")

    # T3 — dil.
    anahtarlar = set()
    anahtarlar |= {k for k in re.findall(r'\bText\("([a-zA-Z][\w.]*)"\)', tm_ios) if k in ios_tablo["en"]}
    anahtarlar |= set(re.findall(r'AppLocale\.t\("([^"]+)"', govde(model_ios, "static func voiceLine")))
    if 'AppLocale.t("activity.section.equipment")' in act_ios:
        anahtarlar.add("activity.section.equipment")
    anahtarlar |= set(re.findall(r'AppLocale\.t\("([^"]+)"', yuva_ios))
    anahtarlar |= {k for k in re.findall(r'\bText\("([A-Za-z][\w.]*)"\)', yuva_ios) if k in ios_tablo["en"]}
    anahtarlar |= set(re.findall(r'AppLocale\.t\("([^"]+)"', rozet_ios))
    anahtarlar |= set(re.findall(r'AppLocale\.t\("([^"]+)"', govde(rmodel_ios, "var displayLabel")))
    anahtarlar |= set(re.findall(r'AppLocale\.t\("([^"]+)"', govde(rmodel_ios, "static func satir")))
    anahtarlar = sorted(anahtarlar)
    if len(anahtarlar) < 28:
        hatalar.append(f"T3 VAKUM: iOS yüzeylerinde {len(anahtarlar)} anahtar (beklenen ≥ 28)")
    for dil in ("en", "tr"):
        rn_dil = oku(RN_DIL.format(dil=dil))
        if rn_dil is None:
            hatalar.append(f"T3 {RN_DIL.format(dil=dil)} yok")
            continue
        rn_tablo = json.loads(rn_dil)
        for k in anahtarlar:
            if k not in ios_tablo[dil]:
                hatalar.append(f"T3 iOS {dil}: {k} tabloda yok")
            elif dil == "tr" and k in AD_CAKISMASI:
                if hashlib.sha256(ios_tablo[dil][k].encode("utf-8")).hexdigest() != AD_CAKISMASI[k]:
                    hatalar.append(f"T3 istisna BAYAT: {k} iOS TR değeri değişti — ad çakışmasını yeniden ölç")
                if k in rn_tablo:
                    hatalar.append(f"T3 RN tr: {k} ad çakışması istisnasında ama tabloda (commit kuralı)")
            elif rn_tablo.get(k) != ios_tablo[dil][k]:
                hatalar.append(f"T3 RN {dil}: {k} {'yok' if k not in rn_tablo else 'iOS değerinden kaymış'}")
    rn = tm + "\n" + ek
    for k in AD_CAKISMASI:
        if k not in anahtarlar:
            hatalar.append(f"T3 istisna BAYAT: {k} iOS yüzeylerinde artık yok")
    for k in anahtarlar:
        if f"'{k}'" not in rn:
            hatalar.append(f"T3 RN yüzeyi: '{k}' okunmuyor (iOS okuyor)")
    for yol in (TM_KART, EKIPMAN):
        if not re.search(r"from '[./]*/sk/ekranlar/ilerleme/dil'", dosyalar[yol]):
            hatalar.append(f"T3 {yol}: ilerleme dil kapısı (S7) içe alınmıyor")

    # T4 — a11y.
    if "voiceLine" not in govde(tm_ios, "private var govde") and ".accessibilityLabel(TrueMind.voiceLine(h))" not in tm_ios:
        hatalar.append("T4 VAKUM: iOS kartında voiceLine tek öğesi okunamadı")
    if not re.search(r"accessible\s*\n?\s*accessibilityLabel=\{\s*sesCumlesi\(", dosyalar[TM_KART]):
        hatalar.append(f"T4 {TM_KART}: dört satır tek öğe değil (accessible + accessibilityLabel={{sesCumlesi(…)}})")
    if 'accessibilityRole="button"' not in dosyalar[TM_KART]:
        hatalar.append(f"T4 {TM_KART}: ATTACK düğme rolü yok")
    if dosyalar[EKIPMAN].count('accessibilityRole="button"') < 2:
        hatalar.append(f"T4 {EKIPMAN}: yuva + soğuk satır düğme rolü < 2")
    if "disabled" not in dosyalar[EKIPMAN]:
        hatalar.append(f"T4 {EKIPMAN}: TERMINAL yuvası disabled değil")

    # T5 — dokunuş hedefleri.
    push_yol = {}
    for m in re.finditer(r"case \.(\w+):\s*router\.push(\w+)\(", yol_ios):
        push_yol.setdefault(m.group(2), m.group(1))
    terminal_yol = re.search(r"case \.(\w+):\s*router\.navigateToTerminal\(\.item\)", yol_ios)
    pushlar = sorted(set(re.findall(r"router\.push(\w+)\(", yuva_ios + rozet_ios)))
    if len(pushlar) < 2:
        hatalar.append(f"T5 VAKUM: iOS EQUIPMENT'ta {len(pushlar)} push (beklenen ≥ 2)")
    for p in pushlar:
        yol = push_yol.get(p)
        if p in ISTISNA_PUSH:
            if yol is not None:
                hatalar.append(f"T5 istisna BAYAT: push{p} artık SKYol.{yol}; yuvayı bağla")
            ekran = ISTISNA_PUSH[p][0]
            if re.search(rf"name=\"{ekran}\"", oku("src/navigations/MainNavigator.tsx") or ""):
                hatalar.append(f"T5 istisna BAYAT: RN'de {ekran} ekranı var; yuvayı bağla")
            continue
        if yol is None:
            hatalar.append(f"T5 iOS push{p}: SKYol eşlemesi yok")
        elif f"yolYurut('{yol}'" not in ek and f"dokun('{yol}'" not in ek:
            hatalar.append(f"T5 {EKIPMAN}: '{yol}' yolYurut'a gitmiyor (iOS push{p})")
    for p in ISTISNA_PUSH:
        if p not in pushlar:
            hatalar.append(f"T5 istisna BAYAT: push{p} iOS EQUIPMENT'ta artık yok")
    if 'case "lfa":' not in tm_ios or 'case "terminal":' not in tm_ios or terminal_yol is None:
        hatalar.append("T5 VAKUM: iOS ATTACK rotaları (lfa · terminal) okunamadı")
    else:
        if not re.search(r"lfa:\s*'lfaPlay'", dosyalar[TM_MANTIK]):
            hatalar.append(f"T5 {TM_MANTIK}: ctaRoute 'lfa' → 'lfaPlay' eşlemesi yok")
        if not re.search(rf"terminal:\s*'{terminal_yol.group(1)}'", dosyalar[TM_MANTIK]):
            hatalar.append(f"T5 {TM_MANTIK}: ctaRoute 'terminal' → '{terminal_yol.group(1)}' eşlemesi yok")
        if "yolYurut(" not in dosyalar[TM_KART]:
            hatalar.append(f"T5 {TM_KART}: ATTACK yolYurut( ile yürümüyor")

    # T6 — ZERO LAW.
    if re.search(r"['\"`]0/3['\"`]", ek):
        hatalar.append(f"T6 {EK_MANTIK}: '0/3' literali")
    if "toTarget(" not in ek:
        hatalar.append(f"T6 {EK_MANTIK}: sıfır yuvada toTarget( yok")
    for alan in ("willDays", "lifetime", "peak"):
        if not re.search(rf"floor1\([^)]*\b{alan}\b", tm):
            hatalar.append(f"T6 {TM_MANTIK}: {alan} floor1( geçidinden geçmiyor")
    if not re.search(r"\blifetime\s*>=\s*1\b", tm):
        hatalar.append(f"T6 {TM_KART}: THE STANDING lifetime >= 1 kapısı yok")
    if not re.search(r"sayiGosterilir\([^)]*\bamount\b", tm):
        hatalar.append(f"T6 {TM_KART}: borç sayiGosterilir( kapısından geçmiyor")
    if not re.search(r"sayiGosterilir\([^)]*\bremaining\b", tm):
        hatalar.append(f"T6 {TM_KART}: kalan sayiGosterilir( kapısından geçmiyor")

    # T7 — kapı + cihaz anahtarı.
    if not re.search(r"!\s*ev\?\.available|ev\?\.available\s*!==\s*true|!ev\s*\|\|\s*!ev\.available", dosyalar[TM_KART]):
        hatalar.append(f"T7 {TM_KART}: available kapısı yok (karanlık sistemin yüzeyi olmaz)")
    if "'tme.floorSeen'" not in tm:
        hatalar.append(f"T7 {TM_MANTIK}: 'tme.floorSeen' iOS anahtar adı yok")

    # T8 — çıpa.
    if "SKRayKoku.trueMindCipasi" not in act_ios:
        hatalar.append("T8 VAKUM: iOS ActivityView kartı trueMindCipasi ile işaretlemiyor")
    rot = oku(ROTALAR) or ""
    if not re.search(r"\btrueMind\s*:", rot) or "TRUE_MIND_CIPASI" not in rot:
        hatalar.append(f"T8 {ROTALAR}: trueMind yolu Activity çıpasına gitmiyor")
    if "TRUE_MIND_CIPASI" not in activity:
        hatalar.append(f"T8 {ACTIVITY}: TRUE_MIND_CIPASI çıpası yok")

    if hatalar:
        for h in hatalar:
            print(f"  · {h}")
        bitir(KIRMIZI, f"{AD}: {len(hatalar)} açık — iOS TrueMindCard + EQUIPMENT ({IOS_REF}) RN'de eksik")
    bitir(YESIL, f"{AD}: iki yüzey Activity'de iOS sırasıyla · {len(anahtarlar)} anahtar EN+TR birebir (TR ad çakışması {len(AD_CAKISMASI)}) · "
                 f"{len(pushlar)} push SKYol'la eş (istisna {len(ISTISNA_PUSH)}) · ATTACK 2 rota · a11y tek cümle ✓ "
                 f"({os.path.basename(IOS_KOK)} @{IOS_REF})")


if __name__ == "__main__":
    main()
