#!/usr/bin/env python3
"""TR BİÇİM nöbeti — yüzde · büyük harf · seri sesi (RN-tr-bicim, 2026-10-08).

Web `w-lang` (789c13c) ile aynı üç bulgunun RN ikizi. `src/**` kaynağında
(testler hariç, yorumlar atlanır) üç kural:

YÜZDE (KARAR 52 i: EN `45%` · TR `%45`, ayraç dilden). Yüzde yalnız
`src/sk/sayi/sayi.ts`ten geçer (`yuzdeMetni` · `oranMetni` · `yuzdeSabit` ·
`yuzdeEki`); `%`yi sayıya elle yapıştıran her yer dilsizdir:
  y_sonda      — şablonda/JSX'te `${x}%` · `{x}%` (stil/SVG ölçüsü değilse)
  y_onde       — dilsiz `%${x}` (TR biçimi EN'de de basılır)
  y_literal    — tam yüzde literal `'98.9%'` · `'+5%'` (ölçü/snapPoint değilse)
  y_toFixed    — `x.toFixed(n) + '%'`
  y_dil_kolu   — `dil === 'tr' ? `%${…}` : …` yerel kopya (tek biçimleyici)
  y_ek_param   — `= '%'` / `?? '%'` / `|| '%'` varsayılan ek (PnL rozeti deseni)

BÜYÜK HARF (iOS `BuyukHarf.swift` + web `caps.ts`). Android `textTransform:
'uppercase'` cihazın yerelini kullanır (`TextTransform.kt`:
`uppercase(Locale.getDefault())`): TR telefonda İngilizce "Daily" → "DAİLY",
EN telefonda Türkçe "seviye" → "SEVIYE". Büyütme JS'te, metnin kendi diliyle
yapılır: `src/sk/harf/` (`buyukHarf` · `Text`).
  b_rn_text    — büyük harf kaynağı olan dosya `Text`i 'react-native'den alır
                 (SK'de her dosya kaynaktır: rol yazıları tema ile büyür;
                 SK dışında `textTransform: 'uppercase'` taşıyan dosya ya da
                 onu göreli içe aktaran dosya)
  b_animated   — aynı dosyada `Animated.Text` (yerel büyütmeyi atlar)
  b_yerel      — `toLocaleUpperCase()` dilsiz ya da `'en-US'` dışı yerel;
                 elle `replace(/i/g, 'İ')` (tek yer: `src/sk/harf/harf.ts`)
  b_ceviri     — çeviri sonucu `t(…).toUpperCase()` (TR'de İ düşer)
  b_ham_stil   — (Blok 320 · KARAR 110 e; Denetim 316 §E) `src/**` (`screens` + `components`
                 + `sk`) içinde stil `textTransform: … 'uppercase'`: büyütme dili stilde
                 saklı kalır, `Metin` bilinmeyen İngilizce dizeyi (sunucu adı, yönetim
                 sözü) Türkçe sayar → "ANCİENT". Büyütme çağrı yerinde, kipi yazılarak
                 yapılır: `buyukHarf(metin, 'dil' | 'kod')`. Yalnız tek kaynak
                 (`src/sk/harf/`) ve adıyla izinli SK rol yazıları (IZIN, gerekçeli).

SERİ SESİ (iOS `ZeroLaw.daysVoice`, SKUstBar.swift:346):
  a_ham        — `accessibilityLabel` ham sayı şablonu (`${n}`, `String(n)`):
                 ekran okuyucu "12" der, iOS "12 day streak" / "12 günlük Streak"

İZİN dosya başına SAYIDIR, gerekçesiyle; yalnız azalır. Dedektör her koşuda
kendi örnekleriyle sınanır (kör sayaç "0" derse yeşil ile "bakamadım" aynı
şekle bürünürdü). `--liste` isabetleri basar (yer, değer değil).
"""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, bitir, izlenen_dosyalar  # noqa: E402
from sayi_bicim import yorumsuz  # noqa: E402

TEK_KAYNAK = {"src/sk/sayi/sayi.ts", "src/sk/harf/harf.ts", "src/sk/harf/Metin.tsx"}

# Ölçü bağlamı: `width: `${p}%``, `offset={`${…}%`}`, `cx="50%"`, `snapPoints: ['30%']`.
OLCU = re.compile(
    r"""(?:\b(?:width|height|left|right|top|bottom|offset|cx|cy|r|rx|ry|fx|fy|x|y|x1|x2|y1|y2|minWidth|maxWidth|"""
    r"""minHeight|maxHeight|flexBasis)\s*[:=]\s*\{?\s*[`'"]|snapPoints|SNAP_POINTS|"""
    r"""\[\s*'\d+%'\s*(?:,\s*'\d+%'\s*)*\])"""
)
DESENLER = {
    "y_sonda": re.compile(r"\}%(?!\$\{)"),
    "y_onde": re.compile(r"%\$\{"),
    "y_literal": re.compile(r"""(['"`])[+\-~ ]*\d[\d.,]*\s?%\1"""),
    "y_toFixed": re.compile(r"""toFixed\(\d*\)\s*\+\s*['"`]\s?%"""),
    "y_dil_kolu": re.compile(r"""===\s*'tr'\s*\?\s*`%"""),
    "y_ek_param": re.compile(r"""\b\w+\s*=\s*'%'|(?:\?\?|\|\|)\s*['"`]%['"`]"""),
    "b_yerel": re.compile(r"""toLocaleUpperCase\(\s*(?!['"]en-US['"]\s*\))|replace\(/i/g,\s*'İ'\)"""),
    "b_ceviri": re.compile(r"""\b(?:t|skT|i18next\.t|[a-z]{1,10}T)\([^;]*?\)\s*\.\s*(?:toUpperCase|toLocaleUpperCase)\("""),
    "a_ham": re.compile(r"""accessibilityLabel=\{\s*(?:`\$\{[\w.?]+\}`\s*\}|String\(|[^{}]*\?\s*`\$\{[\w.?]+\}`\s*:)"""),
}
OLCULU = {"y_sonda", "y_literal"}  # ölçü bağlamında sayılmaz

RN_TEXT = re.compile(r"""import\s*(?:type\s*)?\{[^}]*\bText\b(?!\s*as\s)[^}]*\}\s*from\s*['"]react-native['"]""", re.S)
# Büyük harf taşıyan `Animated.Text` (rol yazısı, textTransform) ya da `Text`ten türetilen animasyonlu bileşen.
ANIMATED_TEXT = re.compile(r"<Animated\.Text\b[^>]*?(?:textTransform|yazi\.|yaziRolu|\brol=)|createAnimatedComponent\(\s*Text\s*\)", re.S)
BUYUK_STIL = re.compile(r"""textTransform\s*:\s*['"]uppercase['"]""")
HAM_STIL = re.compile(r"""textTransform\s*:[^,;}\n]*['"]uppercase['"]""")
GORELI = re.compile(r"""from\s+['"](\.{1,2}/[^'"]+)['"]""")

# (yol, desen) → (izin sayısı, gerekçe). Her satır ölçüldü (RN-tr-bicim).
IZIN = {
    # KARAR 110 e (Blok 320): SK rol yazıları — metin SK katalogundan, `Metin` 'dil' kipinde büyütür (Denetim 316 §E "risk yok").
    ("src/sk/tema/useTema.tsx", "b_ham_stil"): (1, "tema rol yazısı `buyukHarf: true` → uppercase; her SK yazısı `Metin`ten geçer (b_rn_text), metin katalogdan"),
    ("src/sk/ekranlar/ilerleme/StreakHubEkrani.tsx", "b_ham_stil"): (1, "streak.hero.sub.* TR/EN katalog metni, SK `Text` (Metin) 'dil' kipi"),
    ("src/sk/uyanis/ekran/parcalar.tsx", "b_ham_stil"): (1, "`istem` rolü — uyanış katalog metni, SK `Text` (Metin) 'dil' kipi"),
    ("src/sk/ekranlar/ayarlar/GrafikAyarlari.tsx", "a_ham"): (1, "enerji noktaları: iOS'ta VoiceOver etiketi yok (GraphicsSettingsView.swift:331 energyMeter), ses dizesi yok; RN rakamı okur, dilden bağımsız"),
}


def say(yol, metin):
    isabet = []
    for no, satir in enumerate(yorumsuz(metin).splitlines(), 1):
        olcu = bool(OLCU.search(satir))
        for ad, d in DESENLER.items():
            if ad in OLCULU and olcu:
                continue
            for _ in d.finditer(satir):
                isabet.append((yol, no, ad))
    return isabet


def oku(yol):
    try:
        with open(os.path.join(KOK, yol), encoding="utf-8") as f:
            return f.read()
    except OSError:
        return ""


def coz(yol, hedef):
    taban = os.path.normpath(os.path.join(os.path.dirname(yol), hedef))
    for ek in ("", ".ts", ".tsx", "/index.ts", "/index.tsx"):
        if os.path.isfile(os.path.join(KOK, taban + ek)):
            return taban + ek
    return None


def buyuk_kaynak(yol, metin):
    """SK'de her dosya; SK dışında `textTransform: 'uppercase'` ya da onu taşıyan göreli modül."""
    if yol.startswith("src/sk/"):
        return True
    if BUYUK_STIL.search(yorumsuz(metin)):
        return True
    for m in GORELI.finditer(metin):
        h = coz(yol, m.group(1))
        if h and not h.startswith("src/sk/") and BUYUK_STIL.search(yorumsuz(oku(h))):
            return True
    return False


def harf_isabetleri(yol, metin):
    if yol in TEK_KAYNAK or not yol.endswith(".tsx"):
        return []
    if not buyuk_kaynak(yol, metin):
        return []
    temiz = yorumsuz(metin)
    isabet = []
    m = RN_TEXT.search(temiz)
    if m:
        isabet.append((yol, temiz[: m.start()].count("\n") + 1, "b_rn_text"))
    for a in ANIMATED_TEXT.finditer(temiz):
        isabet.append((yol, temiz[: a.start()].count("\n") + 1, "b_animated"))
    return isabet


def ham_stil_isabetleri(yol, metin):
    """KARAR 110 e: stilde büyütme 0 (tek kaynak dışında); kip çağrı yerinde yazılır."""
    if yol in TEK_KAYNAK or not yol.endswith((".ts", ".tsx")):
        return []
    temiz = yorumsuz(metin)
    return [(yol, temiz[: m.start()].count("\n") + 1, "b_ham_stil") for m in HAM_STIL.finditer(temiz)]


MUTASYONLAR = [
    ("const s = `${isProfit ? '+' : ''}${p.toFixed(2)}%`;", {"y_sonda"}),
    ("<Text>{priceChange.toFixed(2)}%</Text>", {"y_sonda"}),
    ("const s = `${isProfit ? '+' : ''}%${Math.abs(p).toFixed(2)}`;", {"y_onde"}),
    ("<View style={{ width: `${p * 100}%` }} />", set()),
    ("<Stop offset={`${i * 10}%`} />", set()),
    ("const r = ['Basic', 'sub', '1.0%', renk];", {"y_literal"}),
    ("{ value: isBuy ? '-5%' : '+5%', type: 'action' }", {"y_literal"}),
    ("<Svg width=\"100%\" height=\"100%\">", set()),
    ("snapPoints: ['30%'],", set()),
    ("return v.toFixed(2) + '%';", {"y_toFixed"}),
    ("return dil === 'tr' ? `%${g}` : `${g}%`;", {"y_dil_kolu", "y_onde", "y_sonda"}),
    ("const PnLTag = ({ value, suffix = '%', style }) => null;", {"y_ek_param"}),
    ("<Girdi yerTutucu=\"%\" />", set()),
    ("const f = `${value.toFixed(2)}${suffix ?? '%'}`;", {"y_ek_param"}),
    ("const e = ek || '%';", {"y_ek_param"}),
    ("<Kaydirici startLabel=\"1%\" endLabel=\"100%\" />", {"y_literal"}),
    ("<Rect x=\"0\" width=\"100%\" height=\"100%\" />", set()),
    ("<LinearGradient x1=\"0%\" y1=\"100%\" x2=\"0%\" y2=\"0%\">", set()),
    ("t('daily.claim.title').toLocaleUpperCase('tr-TR')", {"b_yerel", "b_ceviri"}),
    ("baslik.toLocaleUpperCase()", {"b_yerel"}),
    ("kod.toLocaleUpperCase('en-US')", set()),
    ("s.replace(/i/g, 'İ').replace(/ı/g, 'I').toUpperCase()", {"b_yerel"}),
    ("{getDuration(p).toUpperCase()}", set()),
    ("{t('subs.monthly').toUpperCase()}", {"b_ceviri"}),
    ("{sT('vip.next', 'NEXT').toUpperCase()}", {"b_ceviri"}),
    ("sembol.trim().toUpperCase()", set()),
    ("accessibilityLabel={ozet.seri > 0 ? `${ozet.seri}` : SifirYasasi.dayOne}", {"a_ham"}),
    ("accessibilityLabel={String(seri)}", {"a_ham"}),
    ("accessibilityLabel={ZeroLaw.daysVoice(ozet.seri)}", set()),
    ("accessibilityLabel={`${etiket} ${deger}`}", set()),
    ("accessibilityLabel={`${o.energyRank}`}", {"a_ham"}),
    ("accessibilityLabel={wrtf('a11y.claim', `${k.odulGold}`)}", set()),
    ("  notice: ['30%'],", set()),
    ("  dialog: ['35%', '55%'],", set()),
]
HARF_MUTASYONLARI = [
    ("src/sk/x/A.tsx", "import { Text, View } from 'react-native';", {"b_rn_text"}),
    ("src/sk/x/A.tsx", "import { Text as RNText } from 'react-native';", set()),
    ("src/sk/x/A.tsx", "import { TextInput, type TextStyle } from 'react-native';", set()),
    ("src/sk/x/A.tsx", "import { Text } from '../harf/Metin';\nconst A = Animated.createAnimatedComponent(Text);", {"b_animated"}),
    ("src/sk/x/A.tsx", "import { Text } from '../harf/Metin';\n<Animated.Text style={[t.yazi.bolum, { opacity }]}>x</Animated.Text>", {"b_animated"}),
    ("src/sk/x/A.tsx", "import { Text } from '../harf/Metin';\n<Animated.Text style={[inter(11, 'medium'), { opacity }]}>x</Animated.Text>", set()),
    ("src/screens/X/A.tsx", "import { Text } from 'react-native';\nconst s = { t: { textTransform: 'uppercase' } };", {"b_rn_text"}),
    ("src/screens/X/A.tsx", "import { Text } from 'react-native';\nconst s = { t: { fontSize: 12 } };", set()),
]

HAM_STIL_MUTASYONLARI = [
    ("src/screens/X/styles.ts", "export const s = { etiket: { fontSize: 11, textTransform: 'uppercase' } };", {"b_ham_stil"}),
    ("src/components/X/A.tsx", "const s = StyleSheet.create({ t: { textTransform: \"uppercase\" as const } });", {"b_ham_stil"}),
    ("src/screens/X/A.tsx", "<Text style={{ textTransform: aktif ? 'uppercase' : 'none' }}>x</Text>", {"b_ham_stil"}),
    ("src/screens/X/A.tsx", "<Text style={{ textTransform: 'none' }}>{buyukHarf(t('a.b'), 'dil')}</Text>", set()),
    ("src/screens/X/A.tsx", "// eski: textTransform: 'uppercase'\nconst a = 1;", set()),
    ("src/sk/harf/Metin.tsx", "const kasa = { textTransform: 'uppercase' };", set()),
    ("src/screens/X/notlar.md", "textTransform: 'uppercase'", set()),
]


def mutasyon():
    kor = []
    for ornek, beklenen in MUTASYONLAR:
        bulunan = {ad for _y, _no, ad in say("<mutasyon>", ornek)}
        if bulunan != beklenen:
            kor.append(f"{ornek!r}: beklenen {sorted(beklenen)} · bulunan {sorted(bulunan)}")
    for yol, ornek, beklenen in HARF_MUTASYONLARI:
        bulunan = {ad for _y, _no, ad in harf_isabetleri(yol, ornek)}
        if bulunan != beklenen:
            kor.append(f"{yol} {ornek!r}: beklenen {sorted(beklenen)} · bulunan {sorted(bulunan)}")
    for yol, ornek, beklenen in HAM_STIL_MUTASYONLARI:
        bulunan = {ad for _y, _no, ad in ham_stil_isabetleri(yol, ornek)}
        if bulunan != beklenen:
            kor.append(f"{yol} {ornek!r}: beklenen {sorted(beklenen)} · bulunan {sorted(bulunan)}")
    return kor


KATALOG_TABAN = 17  # CH i18next + 16 SK `dil/` tablosu (RN-tr-bicim)


def katalog_eksigi():
    """`src/sk/harf/harf.ts` uygulamanın bütün EN/TR kataloglarını okur mu (yeni tablo unutulursa
    TR'de İngilizce kalan satırı Türkçe sanır — sessiz İ)."""
    harf = oku("src/sk/harf/harf.ts")
    if not harf:
        return ["src/sk/harf/harf.ts yok"]
    eksik = []
    kataloglar = [y for y in izlenen_dosyalar("src/*/en.json", "src/**/en.json")
                  if "/__tests__/" not in y and ("/dil/" in y or "/locales/" in y)]
    if len(kataloglar) < KATALOG_TABAN:
        bitir(2, f"tr_bicim: yalnız {len(kataloglar)} EN katalog bulundu (< {KATALOG_TABAN}) — kör tarama, ölçülemedi")
    for yol in kataloglar:
        for ek in ("en.json", "tr.json"):
            hedef = os.path.relpath(os.path.join(KOK, yol[: -len("en.json")] + ek), os.path.join(KOK, "src/sk/harf"))
            if not hedef.startswith("."):
                hedef = "./" + hedef
            if f"from '{hedef}'" not in harf:
                eksik.append(f"{yol[: -len('en.json')]}{ek}")
    return eksik


def kapsam():
    for yol in izlenen_dosyalar("src"):
        if not yol.endswith((".ts", ".tsx")) or "/__tests__/" in yol or ".test." in yol:
            continue
        yield yol


def main():
    kor = mutasyon()
    toplam_m = len(MUTASYONLAR) + len(HARF_MUTASYONLARI) + len(HAM_STIL_MUTASYONLARI)
    if kor:
        for k in kor:
            print(f"   {k}")
        bitir(1, f"tr_bicim: dedektör kör — {len(kor)}/{toplam_m} örnek yanlış")
    eksik = katalog_eksigi()
    if eksik:
        for e in eksik:
            print(f"   🔴 harf.ts katalog okumuyor: {e}")
        bitir(1, f"tr_bicim: {len(eksik)} katalog büyük harf dil tespitinin dışında")
    dosyalar = list(kapsam())
    if len(dosyalar) < 800:
        bitir(2, f"tr_bicim: yalnız {len(dosyalar)} dosya okundu (< 800) — kör tarama, ölçülemedi")
    sayac, yerler = {}, {}
    for yol in dosyalar:
        if yol in TEK_KAYNAK:
            continue
        metin = oku(yol)
        for y, no, ad in say(yol, metin) + harf_isabetleri(yol, metin) + ham_stil_isabetleri(yol, metin):
            sayac[(y, ad)] = sayac.get((y, ad), 0) + 1
            yerler.setdefault((y, ad), []).append(no)
    if "--liste" in sys.argv:
        for (y, ad), nolar in sorted(yerler.items()):
            print(f"   {y}:{','.join(map(str, nolar))} {ad}")
    asan, dusur = [], []
    for anahtar, n in sorted(sayac.items()):
        izin = IZIN.get(anahtar, (0, ""))[0]
        if n > izin:
            y, ad = anahtar
            asan.append(f"{y}:{','.join(map(str, yerler[anahtar]))} {ad} ({n} > izin {izin})")
    for anahtar, (izin, _g) in IZIN.items():
        if sayac.get(anahtar, 0) < izin:
            dusur.append(f"{anahtar[0]} {anahtar[1]}: {sayac.get(anahtar, 0)} < izin {izin}")
    ozet = f"{len(dosyalar)} dosya · izinli {sum(min(n, IZIN.get(k, (0,))[0]) for k, n in sayac.items())} · örnek {toplam_m}/{toplam_m}"
    if asan:
        for a in asan:
            print(f"   🔴 {a}")
        bitir(1, f"tr_bicim: {len(asan)} yer dilsiz yüzde / yerel büyük harf / stilde büyütme / ham seri sesi · {ozet}")
    for d in dusur:
        print(f"   ↓ izni düşür: {d}")
    bitir(0, f"tr_bicim: yapışık yüzde · cihaz yerelli büyük harf · stilde büyütme (KARAR 110 e) · ham seri sesi izin dışı 0 · {ozet}")


if __name__ == "__main__":
    main()
