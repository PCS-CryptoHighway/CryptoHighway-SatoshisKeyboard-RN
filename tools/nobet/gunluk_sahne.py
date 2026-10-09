#!/usr/bin/env python3
"""DAILY RETURN (b) — tam sahne + 28 günlük takvim + sayaç + otomatik açılış (Blok 115).

iOS ebcd7751 `DailyReturnSceneHost` (host + sahne) · `DailyReturnCalendarGrid` ·
`DailyReturnGoldBurst` · `DailyReturnViewModel` (sayaç, defter, taç) karşılığı.
(a) dilimi (servis, DTO, kart, CTA) `gunluk_donus.py`dedir; bu nöbet onun üstüne
kurulanı ölçer. Ölçülen (dosya:satır + kural adı; değer basılmaz):

  G1  KÖK: sahne kökte, iki kabukta — `RootNavigator` `<GunlukDonusKoku />`u
      `isAuthenticated && !isAdminMode` altında takar; `src/`de `<GunlukDonusSahnesi`
      TEK yerde (kök), Activity'de 0; kök 60 sn devrilme denetimi + ön plana dönüş
  G2  SAHNE ANATOMİSİ iOS sırasıyla: yıldız zemini (70 · 200 · altın) → xmark →
      `daily.header.plain` → `daily.return.header.plain` → seri bölümü → takvim →
      odak kartı → altbilgi → CTA; patlama CTA'dan sonra (üstte); dürtme + dönüş
      tuşu alındı hâlinde
  G3  KURALLAR (saf, iOS sayılarıyla): patlama şiddeti 28→4 · 21→3 · 7/14→2 · 1;
      süre 1.4 sn, parçacık 24 + 14·şiddet; taç serisi [30, 60, 100, 200, 365],
      rank 365→3 · 100→2 · 1, gün 28 + milestone → rank 0; dürtme kapanış ≤ 48 sa,
      premium yakınlık yalnız `premiumPurchasable === true`; Z-11 parkur satırı
      yalnız `cur == 0 && best > 0`; defter cümlesi `n >= 2`
  G4  TAKVİM: 7 sütun; milestone `TierCercevesi` PARAGON (gün ≤ 14) / ANCIENT;
      alınmış %40 + mühür; sıradaki altın 1.5 çizgi; eşya varsa `EsyaIkonu`, yoksa
      "Ng"; tek geçiş 0.94 → 1 (döngü yok)
  G5  SAYAÇ: `serverOffset` sunucu saatinden; metin `saat()` (HH:MM:SS), kadans
      `kadans()`; claimability sayaçtan DEĞİL sunucu alanından
  G6  OTOMATİK AÇILIŞ: koşul iOS'la birebir (available ∧ claimable ∧
      rewardEligible ≠ false ∧ dateKey ≠ `dailyReturnAutoShownDay` ∧ sahne kapalı);
      kapı varken 15 × 2 sn; gecikmeler 0.8 / 1.0 / 0.6 sn; gösterim kaydı
      sunucu `dateKey`iyle, sunumdan ÖNCE
  G7  DEFTER + TAÇ: iOS anahtar adları (`dailyReturnLifetimeCount` ·
      `dailyReturnLifetimeSeeded` · `dailyReturnCrownedStreak`); +1 yalnız
      `claimed` dalında; taç kapanışta küresel tören kuyruğuna
  G8  DİL: sahnenin/kökün/takvimin okuduğu her anahtar üretici tablosunda;
      `SAHNE_ANAHTARLARI` iOS ebcd7751'in sahne anahtarlarını kapsar
  G9  HATIRLATICI (Blok 121'de 115 kilidi çözüldü): sahne/kök/durum kütüphaneye
      doğrudan dokunmaz — tek kapı `gunlukDonus/hatirlatici.ts`; ayrıntılı
      sözleşme `tools/nobet/gunluk_hatirlatici.py` (H1–H11)
  G10 elle metin 0: yeni dosyalarda JSX metin literali yok

iOS kaynağı `git -C <SK_DONUS_IOS_KOK|../IOS> show <SK_SAHNE_IOS_REF|ebcd7751>:…`;
okunamazsa ⚪ ölçülemedi.
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir  # noqa: E402

AD = "gunluk_sahne"
IOS_KOK = os.environ.get("SK_DONUS_IOS_KOK") or os.path.join(os.path.dirname(KOK), "IOS")
IOS_REF = os.environ.get("SK_SAHNE_IOS_REF") or "ebcd7751"
IOS_HOST = "CryptoHighway/Components/DailyReturn/DailyReturnSceneHost.swift"
IOS_TAKVIM = "CryptoHighway/Components/DailyReturn/DailyReturnCalendarGrid.swift"
IOS_PATLAMA = "CryptoHighway/Components/DailyReturn/DailyReturnGoldBurst.swift"
IOS_VM = "CryptoHighway/ViewModel/DailyReturnViewModel.swift"

ROOT = "src/navigations/RootNavigator.tsx"
ACTIVITY = "src/screens/ActivityScreen/index.tsx"
DURUM = "src/store/gunlukDonusStore.ts"
D = "src/sk/ekranlar/gunlukDonus/"
SAHNE = D + "GunlukDonusSahnesi.tsx"
KOKU = D + "GunlukDonusKoku.tsx"
TAKVIM = D + "GunlukDonusTakvimi.tsx"
PATLAMA = D + "AltinPatlamasi.tsx"
KURAL = D + "kurallar.ts"
URET = D + "dil/uret.mjs"
AYAR = "src/sk/ekranlar/ayarlar/BildirimAyarlari.tsx"
PAKET = "package.json"

# Blok 121: yerel bildirim kütüphanesi `react-native-notify-kit` (KARAR 16 dayanakları DURUM'da);
# öteki adaylar (arşivli notifee, Android'de zamanlamayan wix, Expo altyapısı isteyen expo) 0.
YEREL_BILDIRIM = ["@notifee/react-native", "expo-notifications", "react-native-push-notification",
                  "@react-native-community/push-notification-ios", "react-native-notifications"]

YORUM = re.compile(r"^\s*(//|\*|/\*)")


def oku(yol):
    p = os.path.join(KOK, yol)
    if not os.path.isfile(p):
        return None
    with open(p, encoding="utf-8") as f:
        return f.read()


def kod(metin):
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


kirmizi = []


def kural(kosul, ad, yol):
    if not kosul:
        kirmizi.append(f"{yol}: {ad}")


def sira(metin, parcalar, ad, yol):
    """Parçalar metinde bu sırayla geçiyor mu (her biri bir öncekinden sonra)."""
    i = -1
    for p in parcalar:
        j = metin.find(p, i + 1)
        if j < 0:
            kural(False, f"{ad} (yok: {p[:40]})", yol)
            return
        i = j


# ── iOS çapaları (kaynak kaydıysa ⚪, sessiz yeşil yok) ──────────────────
i_host, i_takvim, i_patlama, i_vm = ios(IOS_HOST), ios(IOS_TAKVIM), ios(IOS_PATLAMA), ios(IOS_VM)
for parca, metin, ad in (
    ('@AppStorage("dailyReturnAutoShownDay")', i_host, "autoShownDay"),
    ("retryBudget = 15", i_host, "retry-15"),
    ("home.today?.rewardEligible != false", i_host, "rewardEligible"),
    ("armAutoPresent(after: 0.8)", i_host, "gecikme-0.8"),
    ("armAutoPresent(after: 1.0)", i_host, "gecikme-1.0"),
    ("armAutoPresent(after: 0.6)", i_host, "gecikme-0.6"),
    ("Timer.publish(every: 60", i_host, "devrilme-60"),
    ("starCount: 70", i_host, "yildiz-70"),
    ("case 28: return 4", i_host, "siddet-28"),
    ("count: 7", i_takvim, "takvim-7"),
    ("tier: entry.day <= 14 ? .paragon : .ancient", i_takvim, "takvim-kademe"),
    ("private static let duration: TimeInterval = 1.4", i_patlama, "patlama-1.4"),
    ("let count = 24 + intensity * 14", i_patlama, "patlama-sayi"),
    ("[30, 60, 100, 200, 365].contains(s)", i_vm, "tac-seri"),
    ('private static let ledgerKey = "dailyReturnLifetimeCount"', i_vm, "defter-anahtar"),
):
    if parca not in metin:
        bitir(OLCULEMEDI, f"{AD}: iOS {IOS_REF} çapası kayboldu ({ad}) — yeniden ölç")
IOS_SAHNE_ANAHTARLARI = sorted(set(re.findall(r'AppLocale\.t\("((?:daily|dailyReturn|a11y\.noun)\.[\w.]+)"', i_host)))

# ── RN ───────────────────────────────────────────────────────────────────
dosyalar = {y: oku(y) for y in (ROOT, ACTIVITY, DURUM, SAHNE, KOKU, TAKVIM, PATLAMA, KURAL, URET, AYAR, PAKET)}
for y, m in dosyalar.items():
    kural(m is not None, "dosya-yok", y)
rt, ak, dr, sh, ko, tk, pt, kr = (kod(dosyalar[y]) for y in (ROOT, ACTIVITY, DURUM, SAHNE, KOKU, TAKVIM, PATLAMA, KURAL))

# G1 — kök
kural(re.search(r"\{isAuthenticated && !isAdminMode && <GunlukDonusKoku />\}", rt), "G1-kok-iki-kabuk", ROOT)
kural("GunlukDonusSahnesi" not in ak, "G1-activity-mount-0", ACTIVITY)
kural("<GunlukDonusSahnesi />" in ko, "G1-kok-sahneyi-takar", KOKU)
mountlar = []
for kokdir, _, adlar in os.walk(os.path.join(KOK, "src")):
    if "__tests__" in kokdir:
        continue
    for a in adlar:
        if a.endswith(".tsx"):
            with open(os.path.join(kokdir, a), encoding="utf-8") as f:
                mountlar += [a] * kod(f.read()).count("<GunlukDonusSahnesi")
kural(mountlar == ["GunlukDonusKoku.tsx"], "G1-tek-mount", "src/")
kural(re.search(r"setInterval\(\(\) => \{?\s*refetchIfDayRolled\(\)", ko) and "60_000" in ko, "G1-devrilme-60sn", KOKU)
kural(re.search(r"AppState\.addEventListener\('change'", ko), "G1-on-plan", KOKU)

# G2 — sahne anatomisi
sira(sh, ["<YildizZemin sayi={70} yukseklik={200}", 'testID="gunluk-donus-kapat"', "dT('daily.header.plain')",
          "dT('daily.return.header.plain')", "<SeriBolumu", "<GunlukDonusTakvimi", "<OdakKarti", "<Altbilgi",
          'testID="gunluk-donus-claim"', "<AltinPatlamasi"], "G2-sira", SAHNE)
sira(sh, ["const AlindiSatiri", "dT('daily.return.claimed')", "<GeriSayim", "<PassDurtmesi", "daily.return.cta.continue",
          "daily.return.cta.backToMat"], "G2-alindi-sira", SAHNE)
kural(re.search(r"<YildizZemin[^>]*vurgu=\{r\('kimlik', K\.lfaGold\)\}", sh), "G2-yildiz-altin", SAHNE)

# G3 — saf kurallar
kural(re.search(r"export const patlamaSiddeti = \(gun: number\): number =>\s*gun === 28 \? 4 : gun === 21 \? 3 : gun === 7 \|\| gun === 14 \? 2 : 1;", kr), "G3-siddet", KURAL)
kural("export const PATLAMA_MS = 1400;" in kr and re.search(r"24 \+ siddet \* 14", kr), "G3-patlama", KURAL)
kural("export const TAC_SERILERI = [30, 60, 100, 200, 365] as const;" in kr, "G3-tac-seri", KURAL)
kural(re.search(r"rank: s >= 365 \? 3 : s >= 100 \? 2 : 1", kr) and re.search(r"gun === 28 && milestone", kr), "G3-tac-rank", KURAL)
kural("48 * 3600" in kr and re.search(r"premiumPurchasable === true", kr), "G3-durtme", KURAL)
kural(re.search(r"cur === 0 && best > 0 && gun !== undefined && toplam !== undefined && toplam > 0", kr), "G3-parkur", KURAL)
kural(re.search(r"n < 2", kr), "G3-defter-esik", KURAL)

# G4 — takvim
kural("const SUTUN = 7;" in tk, "G4-7-sutun", TAKVIM)
kural(re.search(r"<TierCercevesi tier=\{girdi\.day <= 14 \? 'PARAGON' : 'ANCIENT'\}", tk), "G4-kademe", TAKVIM)
kural(re.search(r"const opaklik = alindi \? 0\.4 : 1;", tk) and "{ opacity: opaklik }" in tk, "G4-alindi-40", TAKVIM)
kural(re.search(r"const kenar = siradaki \? 1\.5 : 0\.5;", tk) and "borderWidth: kenar," in tk, "G4-siradaki", TAKVIM)
kural("<EsyaIkonu" in tk and re.search(r"`\$\{girdi\.gold\}g`", tk), "G4-esya-ya-da-gold", TAKVIM)
kural("0.94" in tk and "withRepeat" not in tk, "G4-tek-gecis", TAKVIM)

# G5 — sayaç
kural(re.search(r"sunucuFarki", dr) and re.search(r"serverNow", dr), "G5-server-offset", DURUM)
kural(re.search(r"kadans\(", sh) and re.search(r"saat\(", sh), "G5-saat-kadans", SAHNE)

# G6 — otomatik açılış
kural(re.search(r"OTOMATIK_GOSTERIM_ANAHTARI = 'dailyReturnAutoShownDay'", dr + ko + kr), "G6-anahtar", KOKU)
kural(re.search(r"export const otomatikAcilabilir =[\s\S]{0,400}?available[\s\S]{0,200}?claimable === true[\s\S]{0,200}?rewardEligible !== false[\s\S]{0,200}?dateKey !== gosterilen[\s\S]{0,120}?!sahneAcik", kr), "G6-kosul", KURAL)
kural("YENIDEN_DENEME = 15" in ko and "2000" in ko, "G6-15x2", KOKU)
for ms in ("800", "1000", "600"):
    kural(re.search(r"kur\(" + ms + r"\)", ko), f"G6-gecikme-{ms}", KOKU)
kural(re.search(r"gosterimiYaz\(dateKey\)[\s\S]{0,120}?sunumIste\('auto'\)", ko), "G6-kayit-once", KOKU)
kural(re.search(r"kaynak === 'activity_card' \|\| kaynak === 'notif'", dr), "G6-manuel-otomatik-ayrimi", DURUM)

# G7 — defter + taç
for k in ("dailyReturnLifetimeCount", "dailyReturnLifetimeSeeded", "dailyReturnCrownedStreak"):
    kural(f"'{k}'" in dr + kr, f"G7-{k}", DURUM)
kural(re.search(r"if \(r\.veri\.claimed\) \{[\s\S]{0,400}?donusuKaydet\(", dr), "G7-yalniz-claimed", DURUM)
kural(re.search(r"useTorenKuyrugu\.getState\(\)\.ekle\(", dr), "G7-tac-kuyruk", DURUM)

# G8 — dil
uret = dosyalar[URET] or ""
m_an = re.search(r"export const ANAHTARLAR = \[([\s\S]*?)\];", uret)
anahtarlar = set(re.findall(r"'([\w.]+)'", m_an.group(1))) if m_an else set()
for k in IOS_SAHNE_ANAHTARLARI:
    kural(k in anahtarlar, f"G8-iOS-anahtari-{k}", URET)
for yol, m in ((SAHNE, sh), (KOKU, ko), (TAKVIM, tk), (KURAL, kr), (DURUM, dr)):
    for k in re.findall(r"\bdTf?\('([\w.]+)'", m):
        kural(k in anahtarlar, f"G8-okunan-{k}", yol)

# G9 — hatırlatıcı: tek kapı `hatirlatici.ts` (Blok 121; ayrıntı `gunluk_hatirlatici`)
paket = json.loads(dosyalar[PAKET] or "{}")
bag = {**paket.get("dependencies", {}), **paket.get("devDependencies", {})}
kural(not any(k in bag for k in YEREL_BILDIRIM), "G9-oteki-kutuphane-0", PAKET)
kural(re.search(r'testID="ayar-bildirim-gunluk"[\s\S]{0,300}?acik=\{gunlukHatirlatma\}', dosyalar[AYAR] or ""), "G9-ayar-gercek-anahtar", AYAR)
for yol, m in ((DURUM, dr), (KOKU, ko), (SAHNE, sh)):
    kural(not re.search(r"react-native-notify-kit|@notifee|createTriggerNotification", m), "G9-kutuphane-tek-kapidan", yol)

# G10 — elle metin
for yol, m in ((SAHNE, sh), (KOKU, ko), (TAKVIM, tk), (PATLAMA, pt)):
    kural(not re.search(r"(?<![=\-])>\s*[A-Za-zÇĞİÖŞÜçğıöşü][^<{};=]*</", m), "G10-jsx-metin", yol)

if kirmizi:
    print("\n".join(f"   {k}" for k in kirmizi))
    bitir(KIRMIZI, f"{AD}: {len(kirmizi)} kural kırmızı (iOS {IOS_REF})")
bitir(YESIL, f"{AD}: Daily Return (b) iOS {IOS_REF} birebir (kök iki kabuk · sahne anatomisi · takvim 7×4 · sayaç · otomatik açılış · defter/taç · dil {len(IOS_SAHNE_ANAHTARLARI)} sahne anahtarı · hatırlatıcı tek kapıdan)")
