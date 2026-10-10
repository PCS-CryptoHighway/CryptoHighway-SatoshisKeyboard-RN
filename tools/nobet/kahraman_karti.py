#!/usr/bin/env python3
"""Activity KAHRAMAN KARTI — iOS `CharacterHeroCard` aynası (Blok 144; eksiltme açığı).

iOS Activity'nin kalbi (`NewComponents/Activity/CharacterHeroCard.swift`) RN'de
yüzeysizdi: `a11y.relics.*` tabloda, çağıranı 0 (Blok 138 bulgusu). Ölçülen (her
biri dosya:satır ya da anahtar adı; değer basılmaz):

  H1  iOS Activity kartı çizer (`CharacterHeroCard()`) ⇒ RN Activity de çizer
      (`<KahramanKarti`, `AccountInfo`dan sonra, `PnlStats`dan önce)
  H2  veri YALNIZ gerçek kaynaktan: kart `useSeriDurumu` (`/intel/progress`) ·
      `useWallet` · `useUserItems` · `useProfile` · `useSecimler` okur; kart ve
      mantık dosyası `apiClient`e gitmez; literal ilerleme/bakiye sayısı
      (`longestStreak: 12`, `usdBalance: 5` …) ve `Math.random` 0
  H3  dil: iOS kartının okuduğu HER anahtar (`AppLocale.t` + `AppLocale.plural`)
      RN ilerleme tablosunda EN+TR ve iOS değeriyle BİREBİR (çoğul iOS
      `Localizable.stringsdict`ten `anahtar#one/#other` olarak düzlenir); RN kartı
      her birini okur (istisna yalnız aşağıdaki listede, gerekçeli, bayatlarsa 🔴)
  H4  a11y: relic sayacı `a11y.relics.owned` + `a11y.relics.zero` ilerleme `t`
      kapısından (S7 TR sayı eki); seri pili `ZeroLaw.daysVoice(` + okunmadıysa
      `sk.m3.durum.soruluyor`
  H5  dokunuş hedefleri: iOS kartının her `router.pushX(` çağrısı iOS
      `SKYol.swift` eşlemesiyle bir SK yoluna çözülür ⇒ RN kartı aynı yolu
      `yolYurut('<yol>'` ile yürütür
  H6  ZERO LAW + okunamayan sıfır basılmaz: sayaç `notYet`, okunmadı `unknownTight`,
      seri sıfırı `dayOne` (iki parçaya bölünür); `'0/5'` literali 0
  H7  cihaz anahtarları iOS adıyla: `mastery.originStrand.v1` · `chronicle.hw.`

iOS kaynağı `git -C <SK_IOS_KOK|../IOS> show <SK_IOS_REF|origin/sk>:…`; okunamazsa
⚪ ölçülemedi (kopya liste ile yeşil verilmez).
"""
import json
import os
import plistlib
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, kardes_kaynak, cogul_metinleri  # noqa: E402

AD = "kahraman_karti"
IOS_KOK, IOS_REF = kardes_kaynak("IOS")["kok"], kardes_kaynak("IOS")["ref"]  # filo env'i (Blok 162)

IOS_KART = "CryptoHighway/NewComponents/Activity/CharacterHeroCard.swift"
IOS_ACTIVITY = "CryptoHighway/View/Main/Activity/ActivityView.swift"
IOS_YOL = "CryptoHighway/SK/Kabuk/SKYol.swift"
IOS_DIL = "CryptoHighway/Localization/{dil}.lproj/Localizable.strings"
IOS_COGUL = "CryptoHighway/Localization/{dil}.lproj/Localizable.stringsdict"

ACTIVITY = "src/screens/ActivityScreen/index.tsx"
KART = "src/screens/ActivityScreen/components/KahramanKarti/index.tsx"
MANTIK = "src/screens/ActivityScreen/components/KahramanKarti/kahraman.ts"
RN_DIL = "src/sk/ekranlar/ilerleme/dil/{dil}.json"

# iOS kartının okuduğu ama RN'de KAYNAĞI olmayan anahtarlar — gerekçe zorunlu.
# Kaynak RN'ye gelince istisna BAYAT sayılır (🔴): yüzey o gün açılır.
ISTISNA = {
    "etiket.new": ("RecordsLedger", "FIRST MARKS (iOS `RecordsLedger.isFresh`) RN'de yok — A-17 Record Hall"),
}

VERI_KANCALARI = ["useSeriDurumu", "useWallet", "useUserItems", "useProfile", "useSecimler"]


def ios(yol):
    r = subprocess.run(["git", "-C", IOS_KOK, "show", f"{IOS_REF}:{yol}"], capture_output=True)
    if r.returncode != 0:
        return None
    return r.stdout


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


def cogul_duzle(girdi):
    """iOS stringsdict girdisi → {'one': …, 'other': …} (RN `anahtar#one/#other` ile aynı kural)."""
    bicim = girdi["NSStringLocalizedFormatKey"]
    m = re.search(r"%(?:(\d+)\$)?#@(\w+)@", bicim)
    if not m:
        return None
    konum, degisken = m.group(1), m.group(2)
    kurallar = girdi[degisken]
    sonuc = {}
    for kat in ("one", "other"):
        ic = kurallar.get(kat, kurallar["other"])
        ic = ic.replace("%d", f"%{konum}$d") if konum else ic
        sonuc[kat] = bicim[: m.start()] + ic + bicim[m.end():]
    return sonuc


def main():
    hatalar = []
    kart_ios = ios(IOS_KART)
    act_ios = ios(IOS_ACTIVITY)
    yol_ios = ios(IOS_YOL)
    if kart_ios is None or act_ios is None or yol_ios is None:
        bitir(OLCULEMEDI, f"{AD}: iOS kaynağı okunamadı ({IOS_KOK} @ {IOS_REF})")
    kart_ios = kart_ios.decode("utf-8")
    act_ios = act_ios.decode("utf-8")
    yol_ios = yol_ios.decode("utf-8")

    activity = oku(ACTIVITY) or ""
    kart = oku(KART)
    mantik = oku(MANTIK)
    if kart is None:
        hatalar.append(f"H1 {KART} yok — iOS kartının RN yüzeyi yok")
        kart = ""
    if mantik is None:
        hatalar.append(f"H1 {MANTIK} yok")
        mantik = ""
    rn = kart + "\n" + mantik

    # H1 — Activity çizer, yerinde.
    if "CharacterHeroCard()" in act_ios:
        if "<KahramanKarti" not in activity:
            hatalar.append(f"H1 {ACTIVITY}: <KahramanKarti çizilmiyor (iOS ActivityView çiziyor)")
        else:
            i_k = activity.find("<KahramanKarti")
            i_a = activity.find("<AccountInfo")
            i_p = activity.find("<PnlStats")
            if not (0 <= i_a < i_k < i_p):
                hatalar.append(f"H1 {ACTIVITY}: kart AccountInfo'dan sonra, PnlStats'tan önce değil")

    # H2 — veri yalnız gerçek kaynaktan.
    for kanca in VERI_KANCALARI:
        if kanca + "(" not in kart:
            hatalar.append(f"H2 {KART}: {kanca}( okunmuyor")
    for ad, metin in ((KART, kart), (MANTIK, mantik)):
        if "apiClient" in metin:
            hatalar.append(f"H2 {ad}: apiClient'e doğrudan gidiyor")
        if "Math.random" in metin:
            hatalar.append(f"H2 {ad}: Math.random")
        for m in re.finditer(r"\b(longestStreak|longestChainCount|bestPeakAps|totalExecutions|currentStreak|usdBalance|p1xBalance|quantity)\s*:\s*\d", metin):
            satir = metin[: m.start()].count("\n") + 1
            hatalar.append(f"H2 {ad}:{satir}: literal veri ({m.group(1)})")

    # H3 — dil: iOS kartının anahtarları RN tablosunda birebir + kartta okunur.
    duz = sorted(set(re.findall(r'AppLocale\.t\("([^"]+)"', kart_ios)))
    cogul = sorted(set(re.findall(r'AppLocale\.plural\("([^"]+)"', kart_ios)))
    if len(duz) < 25 or len(cogul) < 2:
        hatalar.append(f"H3 VAKUM: iOS kartında {len(duz)} düz / {len(cogul)} çoğul anahtar (beklenen ≥ 25 / ≥ 2)")
    for dil in ("en", "tr"):
        ham = ios(IOS_DIL.format(dil=dil))
        ham_c = ios(IOS_COGUL.format(dil=dil))
        rn_dil = oku(RN_DIL.format(dil=dil))
        if ham is None or ham_c is None:
            bitir(OLCULEMEDI, f"{AD}: iOS {dil} dil tablosu okunamadı")
        if rn_dil is None:
            hatalar.append(f"H3 {RN_DIL.format(dil=dil)} yok")
            continue
        tablo = strings_coz(ham.decode("utf-8"))
        # iOS 156: çoğul şablonlar `.stringsdict`te — `other` açılımı (`ortak.cogul_metinleri`); taşınan anahtar "yok" sayılmaz.
        # Kartın `AppLocale.plural` ile okuduğu çoğullar (`cogul`) `#one/#other` olarak aşağıda denetlenir; düz
        # `AppLocale.t` anahtarı `.stringsdict`e taşındıysa (`a11y.relics.owned`) düz metniyle karşılaştırılır.
        tablo.update(cogul_metinleri(ham_c, haric=cogul))
        sozluk = plistlib.loads(ham_c)
        rn_tablo = json.loads(rn_dil)
        for k in duz:
            if k not in tablo:
                hatalar.append(f"H3 iOS {dil}: {k} tabloda yok")
            elif rn_tablo.get(k) != tablo[k]:
                hatalar.append(f"H3 RN {dil}: {k} {'yok' if k not in rn_tablo else 'iOS değerinden kaymış'}")
        for k in cogul:
            if k not in sozluk:
                hatalar.append(f"H3 iOS {dil}: {k} stringsdict'te yok")
                continue
            d = cogul_duzle(sozluk[k])
            for kat in ("one", "other"):
                rk = f"{k}#{kat}"
                if d is None or rn_tablo.get(rk) != d[kat]:
                    hatalar.append(f"H3 RN {dil}: {rk} {'yok' if rk not in rn_tablo else 'iOS değerinden kaymış'}")
    for k in duz + cogul:
        if k in ISTISNA:
            kaynak, _ = ISTISNA[k]
            if re.search(rf"export\s+(const|function|class)\s+{kaynak}\b", "\n".join(
                    oku(p) or "" for p in _ts_dosyalari())):
                hatalar.append(f"H3 istisna BAYAT: {k} — {kaynak} artık RN'de var; yüzeyi aç")
            continue
        if f"'{k}'" not in rn:
            hatalar.append(f"H3 {KART}: '{k}' okunmuyor (iOS kartı okuyor)")
    for k in ISTISNA:
        if k not in duz + cogul:
            hatalar.append(f"H3 istisna BAYAT: {k} iOS kartında artık yok")

    # H4 — a11y.
    if not re.search(r"from '[./]*/sk/ekranlar/ilerleme/dil'", kart):
        hatalar.append(f"H4 {KART}: ilerleme dil kapısı (S7) içe alınmıyor")
    for k in ("a11y.relics.owned", "a11y.relics.zero", "sk.m3.durum.soruluyor"):
        if f"'{k}'" not in kart:
            hatalar.append(f"H4 {KART}: '{k}' a11y sözü yok")
    if "ZeroLaw.daysVoice(" not in kart:
        hatalar.append(f"H4 {KART}: seri pili ZeroLaw.daysVoice( okumuyor")
    if kart.count("accessibilityLabel") < 3:
        hatalar.append(f"H4 {KART}: accessibilityLabel < 3 (seri · relic sayacı · avatar)")

    # H5 — dokunuş hedefleri iOS SKYol eşlemesiyle.
    push_yol = {}
    for m in re.finditer(r"case \.(\w+):\s*router\.push(\w+)\(", yol_ios):
        push_yol.setdefault(m.group(2), m.group(1))
    pushlar = sorted(set(re.findall(r"router\.push(\w+)\(", kart_ios)))
    if len(pushlar) < 5:
        hatalar.append(f"H5 VAKUM: iOS kartında {len(pushlar)} push (beklenen ≥ 5)")
    # Kart yolu ya doğrudan `yolYurut('<yol>'` ile ya da gövdesi `yolYurut(` çağıran tek
    # sarmalayıcıyla (`const dokun = (yol: SkYol) => { … yolYurut(yol, … }`) yürütür.
    sarmalayici = re.search(r"const (\w+) = \(yol: SkYol\) => \{[^}]*\byolYurut\(yol\b", kart)
    cagri = rf"(?:yolYurut{'|' + sarmalayici.group(1) if sarmalayici else ''})\('{{yol}}'"
    for p in pushlar:
        yol = push_yol.get(p)
        if yol is None:
            hatalar.append(f"H5 iOS push{p}: SKYol eşlemesi yok")
        elif not re.search(cagri.replace("{yol}", re.escape(yol)), kart):
            hatalar.append(f"H5 {KART}: '{yol}' yolYurut'a gitmiyor (iOS push{p})")

    # H6 — ZERO LAW + okunamayan sıfır.
    for soz in ("notYet", "unknownTight", "dayOne"):
        if soz not in rn:
            hatalar.append(f"H6 {KART}: {soz} sözü yok")
    if re.search(r"['\"`]0/5['\"`]", rn):
        hatalar.append(f"H6 {KART}: '0/5' literali")

    # H7 — cihaz anahtarları.
    for k in ("mastery.originStrand.v1", "chronicle.hw."):
        if f"'{k}" not in rn:
            hatalar.append(f"H7 {MANTIK}: '{k}' iOS anahtar adı yok")

    if hatalar:
        for h in hatalar:
            print(f"  · {h}")
        bitir(KIRMIZI, f"{AD}: {len(hatalar)} açık — iOS CharacterHeroCard ({IOS_REF}) RN'de eksik")
    bitir(YESIL, f"{AD}: kart Activity'de · {len(duz)} düz + {len(cogul)} çoğul anahtar EN+TR birebir · "
                 f"{len(pushlar)} dokunuş SKYol'la eş · a11y relic + seri ✓ · istisna {len(ISTISNA)} "
                 f"({os.path.basename(IOS_KOK)} @{IOS_REF})")


def _ts_dosyalari():
    r = subprocess.run(["git", "ls-files", "--", "src/*.ts", "src/*.tsx"], cwd=KOK, capture_output=True, text=True)
    return [p for p in r.stdout.splitlines() if "__tests__" not in p]


if __name__ == "__main__":
    main()
