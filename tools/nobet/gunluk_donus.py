#!/usr/bin/env python3
"""DAILY RETURN (a) — servis + DTO + Activity kartı + `daily_return` ödül duvarı (Blok 100).

iOS 5ffac2fa (Blok 432-R, KARAR 123 S1 «kademe»; önce 50dffdc9 164b · 4189979e) `DailyReturnService` · `DailyReturnViewModel` (claim/sunum) ·
`DailyReturnActivityCard` · `DailyReturnSceneHost.ctaSection` karşılığı. Tam ekran
sahnenin başlığı, serisi, takvimi, patlaması, sayacı ve hatırlatıcı bildirim (b)
dilimidir; burada sahne YALNIZ kapatma + CTA bölümüdür. Ölçülen (dosya:satır +
kural adı; değer basılmaz):

  D1  uçlar YALNIZ servisten: `apiClient.get('/daily-return/home')` +
      `apiClient.post('/daily-return/claim')` (gövdesiz — sunucu istemciden tarih
      almaz); servisin başka ucu 0; kart · durum · sahne `apiClient`e gitmez;
      literal ödül/gün verisi (`gold: <sayı>`, `cycleDay: <sayı>`) 0
  D2  DTO: iOS'un yedi yapısının her alanı RN tipinde, aynı zorunlulukla
      (iOS `T?` ↔ RN `ad?:`; zorunlu ↔ `ad:`); çözümleyici zorunlu alan eksikse
      yanıtı DÜŞÜRÜR (iOS `Decodable`)
  D3  yüklemler iOS formülüyle: `toplanabilir = claimable && rewardEligible !== false`
      · `baglamaGerekli = claimable && rewardEligible === false`
  D4  kart (iOS `DailyReturnActivityCard`): Activity'de PnL'den sonra, DAILY QUESTS'ten
      önce; `available` + `today` yoksa sıfır iz; ikinci satır duvar → hazır → mühürlü
      sırası; `!claimable` → "hâlâ senin"; sağ: duvar ikonu → READY → mühür + YARIN
      önizlemesi (`cycleDay % track.length + 1`); dokunuş light → sahne isteği
      (`activity_card`); çerçeve altın 0.4/0.15; basış 0.95; görünüşte `fetchIfStale`
  D5  sahne CTA (iOS `ctaSection`): hata satırı CTA'nın üstünde (Tekrar Dene) ·
      toplanabilir → CLAIM DAY N · bağlama gerekli → ortak
      `<SkOdulDuvari kaynak="daily_return">` · değilse alındı satırı; CLAIM light;
      bağlama sheet'i sahnede, bağlanınca ev yeniden okunur
  D6  durum: POST'tan ÖNCE `toplanabilir` kapısı; 403 ACCOUNT_LINK_REQUIRED →
      bağlama sheet'i; hata `error`+`uyari`; alındı `win`+`success` (+ kilometre taşı
      merdiveni 7/14 · 21 · 28); zaten alındı `step`+`light`; okuma hatası `home`u ezmez;
      sahne açılışı `login`+`light`, kapanışı light + cüzdan tazelemesi
  D7  dil: üretici tablosu (`gunlukDonus/dil/{en,tr}.json`) iOS 5ffac2fa
      `Localizable.strings` ile BİREBİR; kart/sahnenin okuduğu her anahtar tabloda;
      TR değerlerinde KARAR 57 e / 78 / 60 yasak sözleri 0
  D8  elle metin 0: kart ve sahnede JSX metin literali yok

iOS kaynağı `git -C <SK_DONUS_IOS_KOK|../IOS> show <SK_DONUS_IOS_REF|5ffac2fa>:…`;
okunamazsa ⚪ ölçülemedi.
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, cogul_metinleri, cogul_yolu  # noqa: E402

AD = "gunluk_donus"
IOS_KOK = os.environ.get("SK_DONUS_IOS_KOK") or os.path.join(os.path.dirname(KOK), "IOS")
IOS_REF = os.environ.get("SK_DONUS_IOS_REF") or "5ffac2fa"
IOS_SERVIS = "CryptoHighway/Service/BackendService/DailyReturnService.swift"
IOS_KART = "CryptoHighway/NewComponents/Activity/DailyReturnActivityCard.swift"
IOS_SAHNE = "CryptoHighway/Components/DailyReturn/DailyReturnSceneHost.swift"
IOS_VM = "CryptoHighway/ViewModel/DailyReturnViewModel.swift"
IOS_DIL = {
    "en": "CryptoHighway/Localization/en.lproj/Localizable.strings",
    "tr": "CryptoHighway/Localization/tr.lproj/Localizable.strings",
}

ACTIVITY = "src/screens/ActivityScreen/index.tsx"
SERVIS = "src/services/gunlukDonus/gunlukDonus.service.ts"
DURUM = "src/store/gunlukDonusStore.ts"
KART = "src/screens/ActivityScreen/components/GunlukDonusKarti/index.tsx"
SAHNE = "src/sk/ekranlar/gunlukDonus/GunlukDonusSahnesi.tsx"
DIL_URET = "src/sk/ekranlar/gunlukDonus/dil/uret.mjs"
DIL_TS = "src/sk/ekranlar/gunlukDonus/dil.ts"

# iOS yapısı → RN tipi (alan adları iOS'unkiyle aynı; tip adı Türkçe).
YAPILAR = {
    "DailyReturnItemGrant": "GunlukDonusKalemi",
    "DailyReturnTrackEntry": "GunlukDonusTrackGirdisi",
    "DailyReturnToday": "GunlukDonusBugun",
    "DailyReturnStreak": "GunlukDonusSeri",
    "DailyReturnHomeData": "GunlukDonusEv",
    "DailyReturnClaimResult": "GunlukDonusTahsil",
    "DailyReturnReward": "GunlukDonusOdul",
}
# KARAR 57 e (stake = yatırılan) · 78 (Pazar) · 60 (Daily Streak) — bu rollerde TR'de 0.
YASAK_TR = ["bahis", "bankrol", "ayrılan", "Pazar Yeri", "oyuncu pazarı", "Marketplace", "MarketPlace", "Günlük Seri"]

YORUM = re.compile(r"^\s*(//|\*|/\*)")


def oku(yol):
    p = os.path.join(KOK, yol)
    if not os.path.isfile(p):
        return None
    with open(p, encoding="utf-8") as f:
        return f.read()


def kod(metin):
    """Yorum satırlarını boşaltır; satır sonu `// …` yorumlarını da siler."""
    out = []
    for s in (metin or "").split("\n"):
        if YORUM.match(s):
            out.append("")
            continue
        out.append(re.sub(r"\s//\s.*$", "", s))
    return "\n".join(out)


def ios(yol):
    r = subprocess.run(["git", "-C", IOS_KOK, "show", f"{IOS_REF}:{yol}"], capture_output=True, text=True)
    if r.returncode != 0 or not r.stdout:
        bitir(OLCULEMEDI, f"{AD}: iOS {IOS_REF}:{yol} okunamadı ({IOS_KOK})")
    return r.stdout


def ios_cogul(yol, haric=()):
    """iOS 156: çoğul şablonlar `.stringsdict`te — `other` açılımı (`ortak.cogul_metinleri`); taşınan anahtar "yok" sayılmaz.
    Tablonun `.stringsdict`i yoksa {}."""
    r = subprocess.run(["git", "-C", IOS_KOK, "show", f"{IOS_REF}:{cogul_yolu(yol)}"], capture_output=True)
    return cogul_metinleri(r.stdout if r.returncode == 0 else b"", haric)


def ios_strings(dil):
    tablo = {}
    for m in re.finditer(r'^"((?:[^"\\]|\\.)+)"\s*=\s*"((?:[^"\\]|\\.)*)"\s*;', ios(IOS_DIL[dil]), re.M):
        tablo[m.group(1)] = m.group(2).replace('\\"', '"').replace("\\n", "\n")
    tablo.update(ios_cogul(IOS_DIL[dil]))
    return tablo


kirmizi = []


def kural(kosul, ad, yol):
    if not kosul:
        kirmizi.append(f"{yol}: {ad}")


# ── iOS kaynağı (çapalar) ────────────────────────────────────────────────
i_servis = ios(IOS_SERVIS)
i_kart = ios(IOS_KART)
i_sahne = ios(IOS_SAHNE)
i_vm = ios(IOS_VM)
for parca, ad in (
    ('Endpoint(path: "/daily-return/home", method: .GET)', "iOS-home"),
    ('Endpoint(path: "/daily-return/claim", method: .POST)', "iOS-claim"),
    ("var toplanabilir: Bool { claimable && rewardEligible != false }", "iOS-toplanabilir"),
    ("var baglamaGerekli: Bool { claimable && rewardEligible == false }", "iOS-baglama"),
):
    if parca not in i_servis:
        bitir(OLCULEMEDI, f"{AD}: iOS çapası kayboldu ({ad}) — {IOS_SERVIS} yeniden ölç")
if 'SKOdulDuvari(kaynak: "daily_return")' not in i_sahne or 'vm.requestPresentation(source: "activity_card")' not in i_kart:
    bitir(OLCULEMEDI, f"{AD}: iOS sahne/kart çapası kayboldu — yeniden ölç")
if 'guard !isClaiming, home?.today?.toplanabilir == true else { return }' not in i_vm:
    bitir(OLCULEMEDI, f"{AD}: iOS claim kapısı çapası kayboldu ({IOS_VM})")

# iOS yapı alanları: ad → (alan → opsiyonel mi)
ios_alan = {}
for m in re.finditer(r"^( *)struct (\w+): Decodable[^{]*\{\n", i_servis, re.M):
    # Gövde: aynı girintideki kapanış `}`a kadar; iç içe yapının (`DailyReturnReward`)
    # alanları dış yapıya sayılmaz (yalnız bir kademe içerideki `let`ler).
    son = re.compile(r"^" + m.group(1) + r"\}", re.M).search(i_servis, m.end())
    govde = i_servis[m.end():son.start() if son else len(i_servis)]
    alanlar = {}
    for a in re.finditer(r"^" + m.group(1) + r"    let (\w+): ([\w\[\]]+)(\?)?", govde, re.M):
        alanlar[a.group(1)] = bool(a.group(3))
    ios_alan[m.group(2)] = alanlar
for y in YAPILAR:
    if not ios_alan.get(y):
        bitir(OLCULEMEDI, f"{AD}: iOS yapısı {y} okunamadı")

# ── RN ───────────────────────────────────────────────────────────────────
servis, durum, kart, sahne = oku(SERVIS), oku(DURUM), oku(KART), oku(SAHNE)
for yol, metin in ((SERVIS, servis), (DURUM, durum), (KART, kart), (SAHNE, sahne), (DIL_URET, oku(DIL_URET)), (DIL_TS, oku(DIL_TS))):
    kural(metin is not None, "dosya-yok", yol)
sv, dr, kr, sh, ak = kod(servis), kod(durum), kod(kart), kod(sahne), kod(oku(ACTIVITY))

# D1
kural("apiClient.get('/daily-return/home')" in sv, "D1-home", SERVIS)
kural(re.search(r"apiClient\.post\('/daily-return/claim'\)", sv), "D1-claim-govdesiz", SERVIS)
kural(len(re.findall(r"apiClient\.\w+\(", sv)) == 2, "D1-baska-uc", SERVIS)
for yol, m in ((DURUM, dr), (KART, kr), (SAHNE, sh)):
    kural("apiClient" not in m, "D1-dogrudan-istek", yol)
    kural(not re.search(r"\b(gold|cycleDay|day|current|longest)\s*:\s*\d", m), "D1-literal-veri", yol)

# D2
for iy, rn in YAPILAR.items():
    tip = re.search(r"export type " + rn + r" = \{([\s\S]*?)\n\};", sv)
    if not tip:
        kural(False, f"D2-tip-{rn}", SERVIS)
        continue
    for alan, ops in ios_alan[iy].items():
        kural(re.search(r"^\s*" + alan + (r"\?:" if ops else r":"), tip.group(1), re.M), f"D2-{rn}.{alan}{'?' if ops else ''}", SERVIS)
    kural(len(re.findall(r"^\s*\w+\??:", tip.group(1), re.M)) == len(ios_alan[iy]), f"D2-{rn}-fazla-alan", SERVIS)
kural(re.search(r"export const gunlukDonusEvCoz", sv) and re.search(r"export const gunlukDonusTahsilCoz", sv), "D2-cozumleyici", SERVIS)

# D3
kural(re.search(r"export const donusToplanabilir = \(b: GunlukDonusBugun \| undefined\): boolean =>\s*b\?\.claimable === true && b\.rewardEligible !== false;", sv), "D3-toplanabilir", SERVIS)
kural(re.search(r"export const donusBaglamaGerekli = \(b: GunlukDonusBugun \| undefined\): boolean =>\s*b\?\.claimable === true && b\.rewardEligible === false;", sv), "D3-baglama", SERVIS)

# D4 — Activity sırası
i_pnl, i_kart_a, i_quest = ak.find("<PnlStats"), ak.find("<GunlukDonusKarti"), ak.find("<QuestStrip")
kural(-1 < i_pnl < i_kart_a < i_quest, "D4-activity-sira", ACTIVITY)
kural(re.search(r"const bugun = home\?\.available === true \? home\.today : undefined;", kr), "D4-kapi", KART)
kural(re.search(r"if \(!home \|\| !bugun\) return null;", kr), "D4-sifir-iz", KART)
kural(re.search(r"donusBaglamaGerekli\(bugun\)\s*\?\s*tT\('sk\.terminal\.hata\.hesapBagla'\)\s*:\s*bugun\.claimable\s*\?\s*dTf\('activity\.dailyReturn\.ready', bugun\.cycleDay\)\s*:\s*dTf\('activity\.dailyReturn\.sealed', yerelAcilis\(bugun\.nextClaimAt\)\)", kr), "D4-ikinci-satir", KART)
kural(re.search(r"\{!bugun\.claimable \? \([\s\S]{0,200}?dTf\('activity\.dailyReturn\.dayYours', bugun\.cycleDay\)", kr), "D4-halaSenin", KART)
kural(re.search(r"donusBaglamaGerekli\(bugun\) \? \(\s*<SezonIkon ad=\"person\.crop\.circle\.badge\.exclamationmark\"[\s\S]{0,300}?\) : donusToplanabilir\(bugun\) \? \([\s\S]{0,400}?dT\('etiket\.ready'\)[\s\S]{0,300}?\) : \([\s\S]{0,300}?\"checkmark\.seal\.fill\"[\s\S]{0,500}?dT\('etiket\.tomorrow'\)", kr), "D4-sag-sira", KART)
kural(re.search(r"\(bugun\.cycleDay % track\.length\) \+ 1", kr), "D4-yarin", KART)
kural(re.search(r"his\('light'\);\s*sunumIste\('activity_card'\);", kr), "D4-dokunus", KART)
kural("saydam(altin, donusToplanabilir(bugun) ? 0.4 : 0.15)" in kr, "D4-cerceve", KART)
kural("pressed ? 0.95 : 1" in kr, "D4-basis", KART)
kural(re.search(r"useEffect\(\(\) => \{\s*fetchIfStale\(\);", kr), "D4-tazele", KART)
kural(re.search(r"<SeriRozeti seri=\{seri\} boy=\{34\} />", kr) and "seri > 0" in kr, "D4-rozet", KART)
kural(re.search(r"<HoloCerceve vurgu=\{amber\}", kr), "D4-holo-turuncu", KART)

# D5 — sahne CTA
kural(re.search(r"\{hataMesaji \? \([\s\S]{0,700}?dT\('daily\.tryAgain'\)[\s\S]{0,400}?\) : null\}\s*\{bugun \? \(", sh), "D5-hata-ustte", SAHNE)
kural(re.search(r"donusToplanabilir\(bugun\) \? \([\s\S]{0,900}?dTf\('daily\.claimDay', bugun\.cycleDay\)[\s\S]{0,600}?\) : donusBaglamaGerekli\(bugun\) \? \(\s*<SkOdulDuvari kaynak=\"daily_return\" ac=\{hesapBaglaAc\} />\s*\) : \(\s*<AlindiSatiri", sh), "D5-sira", SAHNE)
# CLAIM = iOS `LFAPressStyle` + `hapticFeedback()` → ortak `Bas` (varsayılan light; `hisTuru` verilmez).
claim_bas = re.search(r"<Bas\b[^>]*?testID=\"gunluk-donus-claim\"[^>]*>", sh)
kural(claim_bas and "onPress={claim}" in claim_bas.group(0) and "hisTuru" not in claim_bas.group(0)
      and "disabled={tahsilEdiliyor}" in claim_bas.group(0), "D5-claim-light", SAHNE)
kural(re.search(r"<SkHesapBaglaSheet[\s\S]{0,300}?baglandi=\{[\s\S]{0,160}?fetch\(\)", sh), "D5-sheet-sonra-ev", SAHNE)
kural(re.search(r"dT\('daily\.return\.claimed'\)", sh), "D5-alindi", SAHNE)
kural(re.search(r"onPress=\{sahneyiKapat\}", sh), "D5-kapat", SAHNE)

# D6 — durum
kural(re.search(r"claim: async \(\) => \{\s*if \(get\(\)\.tahsilEdiliyor \|\| !donusToplanabilir\(get\(\)\.home\?\.today\)\) return;", dr), "D6-kapi-once", DURUM)
kural(re.search(r"r\.hata\.durum === 403 && r\.hata\.kod === 'ACCOUNT_LINK_REQUIRED'[\s\S]{0,120}?hesapBaglaAcik: true", dr), "D6-403-sheet", DURUM)
kural("fx.eylem('error', 'uyari')" in dr, "D6-hata-his", DURUM)
kural("fx.eylem('win', 'success')" in dr, "D6-alindi-his", DURUM)
kural("fx.eylem('step', 'light')" in dr, "D6-zaten-alindi", DURUM)
kural(re.search(r"case 28:[\s\S]{0,400}?'equipPrimal', 'heavy'[\s\S]{0,300}?case 21:[\s\S]{0,200}?'equipAncient', 'heavy'[\s\S]{0,300}?'equipParagon', 'medium'", dr), "D6-merdiven", DURUM)
kural(re.search(r"if \(r\.tur === 'tamam'\) set\(\{ home: r\.veri \}\);", dr), "D6-okuma-ezmez", DURUM)
kural("fx.eylem('login', 'light')" in dr, "D6-acilis", DURUM)
kural(re.search(r"sahneyiKapat: \(\) => \{[\s\S]{0,200}?fx\.his\('light'\);[\s\S]{0,200}?cuzdaniBayatlat\(\)", dr), "D6-kapanis", DURUM)

# D7 — dil
uret = oku(DIL_URET) or ""
m_an = re.search(r"export const ANAHTARLAR = \[([\s\S]*?)\];", uret)
anahtarlar = re.findall(r"'([\w.]+)'", m_an.group(1)) if m_an else []
tablolar = {}
for dil in ("en", "tr"):
    j = oku(f"src/sk/ekranlar/gunlukDonus/dil/{dil}.json")
    tablolar[dil] = json.loads(j) if j else {}
    ist = ios_strings(dil)
    kural(sorted(tablolar[dil]) == sorted(anahtarlar) and anahtarlar, f"D7-{dil}-anahtar-kumesi", DIL_URET)
    for k in anahtarlar:
        kural(k in ist and tablolar[dil].get(k) == ist[k], f"D7-{dil}-{k}-iOS", f"src/sk/ekranlar/gunlukDonus/dil/{dil}.json")
for yol, m in ((KART, kr), (SAHNE, sh)):
    for k in re.findall(r"\bdTf?\('([\w.]+)'", m):
        kural(k in anahtarlar, f"D7-okunan-{k}", yol)
for k, v in tablolar["tr"].items():
    for yasak in YASAK_TR:
        kural(yasak.lower() not in v.lower(), f"D7-tr-yasak-{k}", "src/sk/ekranlar/gunlukDonus/dil/tr.json")

# D8 — elle metin
for yol, m in ((KART, kr), (SAHNE, sh)):
    kural(not re.search(r"(?<![=\-])>\s*[A-Za-zÇĞİÖŞÜçğıöşü][^<{};=]*</", m), "D8-jsx-metin", yol)

if kirmizi:
    print("\n".join(f"   {k}" for k in kirmizi))
    bitir(KIRMIZI, f"{AD}: {len(kirmizi)} kural kırmızı (iOS {IOS_REF})")
bitir(YESIL, f"{AD}: Daily Return (a) iOS {IOS_REF} birebir (uçlar · DTO {len(YAPILAR)} yapı · yüklemler · Activity kartı · CTA + daily_return duvarı · claim kapısı/hissi · dil {len(anahtarlar)} anahtar × 2)")
