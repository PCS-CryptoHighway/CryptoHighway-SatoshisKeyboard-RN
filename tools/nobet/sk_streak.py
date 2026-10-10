#!/usr/bin/env python3
"""SK › STREAK sayfası — iOS `sk-streak-anatomi` + `sk-streak-2` aynası
(plan PLAN-STREAK-ANATOMI-2026-10-08 K1–K7 · PLAN-STREAK-2-2026-10-08 K1–K3 → K8).

M0'da iki streak ekranı var: `ch-streak` (CH Streak Protocol = RN `StreakHubEkrani`,
Pro rayı STREAK çipi; KALIR) ve `streak` (SK › Streak: alev · DAILY STREAK ⓘ ·
Day N · tutma cümlesi · ilk adımlar · günlük gold · taşlar · görevler · bildirim).
iOS 9a1a34fe ikincisini `SKStreakKoku` ile doğurdu; SK 🔥 + çekmece STREAK ona
gider. Bu nöbet RN karşılığını ölçer (her ihlal dosya:satır + kural; değer basılmaz):

  K1  İKİ KAPI: sözleşmede `skStreak` yolu · çekmece STREAK → `skStreak` · Pro
      rayı STREAK çipi → `streakHub` KALIR · üst çubuk 🔥 `git('skStreak')` ·
      ilerleme grubu `skStreak`i `SkStreakEkrani`ne kaydeder · `YOL_TABANI`nda
      yedek boş kök (grup geri alınırsa yol dürüst köke döner)
  K2  veri YALNIZ sunucudan: servis `GET /sk/streak` · `POST /sk/streak/claim` ·
      `GET /sk/path` · `POST /sk/trial/replay`; başka uç 0; ekran ve durum dosyası
      `apiClient`e gitmez; literal sahte veri (`currentStreak: <sayı>`,
      `steps: [{`, `milestones: [{`) 0
  K3  TUTMA CÜMLESİ tek çekirdekten (`seriHali`): iki sunucu alanından biri yoksa
      `okunmadi` (cümle yok); ekranda `currentStreak ?? 0` / `|| 0` yok (okunmayan
      seri sıfıra dönmez); geri sayım yalnız `koru` hâlinde
  K4  ANATOMİ (M0 sırası): alev → etiket → gün → cümle → council → ilk adımlar →
      gold → LAST 28 DAYS → taşlar → görev şeridi → THE FIRST WEEK → bildirim;
      beş ⓘ (`streak.page` · `trial.path` · `streak.gold` · `streak.milestones` ·
      `week.page`) katalogda var
  K5  i18n: iOS `SKIlerleme.strings`in her anahtarı EN+TR `locales`te iOS
      değeriyle BİREBİR; ekranın okuduğu her `ilerleme.*` anahtarı iki dilde var
  K6  GOLD: formül tek yerde (`seriGold`: 10 + 2·(gün−1), tavan 60; iOS
      `SKSeriGold`); CLAIM tutarı sunucunun `goldToday`u; 409 ACCOUNT_REQUIRED →
      ödül duvarı (`SkHesapBaglaSheet`)
  K7  KAPALI HÂL: 404 → `kapali` → `sk.m3.durum.kapali` ("NOT OPEN ON THIS
      SERVER"); ağ/401/5xx → `offline`; yolda → `soruluyor` (SkBosKok deseni)
  K8  GÜN VERİSİ YALNIZ SUNUCUDAN (sk-rn-streak-2; iOS `sk_streak_gunler_guard` G1–G6,
      Server 791c3827 add-only): servis `days` · `daysSince` · `all` · `week` okur,
      dördü de OPSİYONEL (eski sunucu kırılmaz); `kept`/`done` `boolean | null`
      (null = ölçülemedi); ekranda `?? false` / `=== true` / `!!` yok, `null` dalı açık;
      "—" ve "not counted" tek yerde; ızgara yalnız `GUN_SAYISI` (28, tek tanım)
      gün gelince; ilk adımlar `all ?? steps`, sabit `15` yok; istemci gün TÜRETMEZ
      (`lastKept` · `FIRST_WEEK` · `length: 28` · gün aritmetiği yasak)

iOS kaynağı `git -C <SK_STREAK_IOS_KOK|../IOS> show <SK_STREAK_IOS_REF|9a1a34fe>:…`;
okunamazsa ⚪ ölçülemedi (kopya liste ile yeşil verilmez).
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, cogul_metinleri, cogul_yolu  # noqa: E402

AD = "sk_streak"
IOS_KOK = os.environ.get("SK_STREAK_IOS_KOK") or os.path.join(os.path.dirname(KOK), "IOS")
IOS_REF = os.environ.get("SK_STREAK_IOS_REF") or "67889f23"
IOS_DIL = {
    "en": "CryptoHighway/Localization/en.lproj/SKIlerleme.strings",
    "tr": "CryptoHighway/Localization/tr.lproj/SKIlerleme.strings",
}

SOZLESME = "src/sk/kabuk/sozlesme/skDunya.json"
USTBAR = "src/sk/kabuk/SkUstBar.tsx"
YOL = "src/sk/kabuk/yol.ts"
ROTA = "src/sk/ekranlar/ilerleme/rotalar.ts"
EKRAN = "src/sk/ekranlar/ilerleme/SkStreakEkrani.tsx"
CEKIRDEK = "src/sk/ekranlar/ilerleme/seriCumlesi.ts"
SERVIS = "src/services/skIlerleme/skIlerleme.service.ts"
DURUM = "src/store/skIlerlemeStore.ts"
BILGI = ("src/sk/bilgi/icerik/streak.icerik.json", "src/sk/bilgi/icerik/trial.icerik.json",
         "src/sk/bilgi/icerik/week.icerik.json")

UCLAR = {("get", "/sk/streak"), ("post", "/sk/streak/claim"), ("get", "/sk/path"), ("post", "/sk/trial/replay")}
# M0 `streak` sayfasının sırası (iOS `sk_streak_anatomi_guard` A1).
SIRA = ["sk-streak-alev", "sk-streak-etiket", "sk-streak-gun", "sk-streak-cumle", "sk-streak-council",
        "sk-streak-adimlar", "sk-streak-gold", "sk-streak-takvim", "sk-streak-taslar", "<QuestStrip",
        "sk-streak-hafta", "sk-streak-bildirim"]
BILGILER = ["streak.page", "trial.path", "streak.gold", "streak.milestones", "week.page"]

YORUM = re.compile(r"^\s*(//|\*|/\*)")


def oku(yol):
    p = os.path.join(KOK, yol)
    if not os.path.isfile(p):
        return None
    with open(p, encoding="utf-8") as f:
        return f.read()


def kod(metin):
    """Yorum satırlarını boşaltır (satır numarası korunur)."""
    return "\n".join("" if YORUM.match(s) else s for s in metin.split("\n"))


def satir(metin, idx):
    return metin.count("\n", 0, idx) + 1


def ios_strings(dil):
    r = subprocess.run(["git", "-C", IOS_KOK, "show", f"{IOS_REF}:{IOS_DIL[dil]}"],
                       capture_output=True, text=True)
    if r.returncode != 0 or not r.stdout:
        return None
    tablo = {}
    for m in re.finditer(r'^"((?:[^"\\]|\\.)+)"\s*=\s*"((?:[^"\\]|\\.)*)"\s*;', r.stdout, re.M):
        tablo[m.group(1)] = m.group(2).replace('\\"', '"').replace("\\n", "\n").replace("\\\\", "\\")
    # iOS 156: çoğul şablonlar `.stringsdict`te — `other` açılımı (`ortak.cogul_metinleri`); taşınan anahtar "yok" sayılmaz.
    c = subprocess.run(["git", "-C", IOS_KOK, "show", f"{IOS_REF}:{cogul_yolu(IOS_DIL[dil])}"], capture_output=True)
    tablo.update(cogul_metinleri(c.stdout if c.returncode == 0 else b""))
    return tablo


def anahtar_degeri(d, anahtar):
    """i18next sırası: önce iç içe yol, yoksa düz (noktalı) anahtar (`ignoreJSONStructure`)."""
    cur = d
    for p in anahtar.split("."):
        if not isinstance(cur, dict) or p not in cur:
            cur = None
            break
        cur = cur[p]
    if isinstance(cur, str):
        return cur
    v = d.get(anahtar) if isinstance(d, dict) else None
    return v if isinstance(v, str) else None


ios = {dil: ios_strings(dil) for dil in IOS_DIL}
for dil, tablo in ios.items():
    if not tablo:
        bitir(OLCULEMEDI, f"{AD}: iOS {IOS_REF}:{IOS_DIL[dil]} okunamadı ({IOS_KOK}) — i18n aynası ölçülemedi")

ihlal = []
dosyalar = {y: oku(y) for y in (USTBAR, YOL, ROTA, EKRAN, CEKIRDEK, SERVIS, DURUM)}
for yol, metin in dosyalar.items():
    if metin is None:
        ihlal.append(f"{yol}: dosya yok")
ustbar, yol_ts, rota, ekran, cekirdek, servis, durum = (dosyalar[y] for y in (USTBAR, YOL, ROTA, EKRAN, CEKIRDEK, SERVIS, DURUM))

# K1 · iki kapı
try:
    soz = json.loads(oku(SOZLESME) or "{}")
except json.JSONDecodeError:
    soz = {}
    ihlal.append(f"{SOZLESME}: K1 JSON çözülemedi")
if "skStreak" not in soz.get("yollar", []):
    ihlal.append(f"{SOZLESME}: K1 skStreak yolu yok (iOS SKYol.skStreak)")
cek = soz.get("cekmece", {})
cekmece_streak = [c for c in cek.get("skFazlasi", []) + [s for b in cek.get("bolumler", []) for s in b.get("satirlar", [])]
                  if c.get("ad") == "STREAK"]
if not cekmece_streak or any(c.get("hedef", {}).get("yol") != "skStreak" for c in cekmece_streak):
    ihlal.append(f"{SOZLESME}: K1 çekmece STREAK → skStreak değil")
pro_streak = [c for ray in soz.get("raylar", {}).values() for c in ray if c.get("ad") == "STREAK"]
if not pro_streak or any(c.get("hedef", {}).get("yol") != "streakHub" for c in pro_streak):
    ihlal.append(f"{SOZLESME}: K1 ray STREAK çipi streakHub'da kalmalı (CH Streak Protocol, eksiltme yok)")
if ustbar is not None:
    uk = kod(ustbar)
    m = re.search(r'testID="sk-ust-bar-seri"[\s\S]*?onPress=\{[^}]*git\(\s*\'(\w+)\'', uk)
    if not m:
        ihlal.append(f"{USTBAR}: K1 🔥 basışı bulunamadı")
    elif m.group(1) != "skStreak":
        ihlal.append(f"{USTBAR}:{satir(uk, m.start(1))}: K1 🔥 → {m.group(1)} (SK Streak sayfası olmalı)")
if rota is not None:
    rk = kod(rota)
    if not re.search(r"\bskStreak\s*:\s*\{\s*rota:\s*ILERLEME_ROTALARI\.skStreak", rk):
        ihlal.append(f"{ROTA}: K1 skStreak yolu kayıtlı değil")
    if not re.search(r"ad:\s*ILERLEME_ROTALARI\.skStreak[^}]*return\s+SkStreakEkrani", rk):
        ihlal.append(f"{ROTA}: K1 SkStreakEkrani yığına kayıtlı değil")
    if not re.search(r"\bstreakHub\s*:\s*\{\s*rota:\s*ILERLEME_ROTALARI\.streakHub", rk):
        ihlal.append(f"{ROTA}: K1 streakHub kaydı düştü (eksiltme)")
if yol_ts is not None and not re.search(r"^\s*skStreak:\s*\{\s*bos:", kod(yol_ts), re.M):
    ihlal.append(f"{YOL}: K1 YOL_TABANI skStreak yedek boş kökü yok")

# K2 · veri yalnız sunucudan
if servis is not None:
    sk_ = kod(servis)
    gorulen = set()
    for m in re.finditer(r"apiClient\.(\w+)\(\s*(['`\"])([^'`\"]*)\2", sk_):
        uc = (m.group(1), m.group(3))
        gorulen.add(uc)
        if uc not in UCLAR:
            ihlal.append(f"{SERVIS}:{satir(sk_, m.start())}: K2 sayfa dışı uç")
    for uc in sorted(UCLAR - gorulen):
        ihlal.append(f"{SERVIS}: K2 {uc[0].upper()} {uc[1]} yok")
for yol, metin in ((EKRAN, ekran), (DURUM, durum)):
    if metin is None:
        continue
    mk = kod(metin)
    for m in re.finditer(r"\bapiClient\b", mk):
        ihlal.append(f"{yol}:{satir(mk, m.start())}: K2 apiClient doğrudan (yalnız skIlerleme.service)")
for yol, metin in ((EKRAN, ekran), (DURUM, durum), (SERVIS, servis), (CEKIRDEK, cekirdek)):
    if metin is None:
        continue
    mk = kod(metin)
    for ad, desen in (("literal seri", r"\bcurrentStreak\s*:\s*\d"),
                      ("literal adım listesi", r"\bsteps\s*:\s*\[\s*\{"),
                      ("literal taş listesi", r"\bmilestones\s*:\s*\[\s*\{"),
                      ("literal gold", r"\bgoldToday\s*:\s*\d"),
                      ("literal gün listesi", r"\bdays\s*:\s*\[\s*\{"),
                      ("literal hafta listesi", r"\bweek\s*:\s*\[\s*\{"),
                      ("literal tam adım listesi", r"\ball\s*:\s*\[\s*\{")):
        for m in re.finditer(desen, mk):
            ihlal.append(f"{yol}:{satir(mk, m.start())}: K2 {ad} (sahte veri)")

# K3 · tutma cümlesi
if cekirdek is not None:
    ck = kod(cekirdek)
    if not re.search(r"export const seriHali\s*=", ck):
        ihlal.append(f"{CEKIRDEK}: K3 seriHali çekirdeği yok")
    if not re.search(r"currentStreak\s*===?\s*undefined\s*\|\|\s*todayCounted\s*===?\s*undefined[^;]*okunmadi", ck):
        ihlal.append(f"{CEKIRDEK}: K3 alanlardan biri yokken 'okunmadi' dalı yok")
    if re.search(r"\bfrom\s+'react", ck) or "apiClient" in ck:
        ihlal.append(f"{CEKIRDEK}: K3 çekirdek saf değil (react/apiClient)")
if ekran is not None:
    ek = kod(ekran)
    for m in re.finditer(r"currentStreak\s*(\?\?|\|\|)\s*0", ek):
        ihlal.append(f"{EKRAN}:{satir(ek, m.start())}: K3 okunmayan seri sıfıra dönüyor")
    if not re.search(r"seriHali\(", ek):
        ihlal.append(f"{EKRAN}: K3 cümle seriHali'den türemiyor")
    if len(re.findall(r"ilerleme\.cumle\.koru", ek)) != 1:
        ihlal.append(f"{EKRAN}: K3 geri sayım cümlesi tek yerde değil")

# K4 · anatomi
if ekran is not None:
    ek = kod(ekran)
    govde = ek[ek.find("export const SkStreakEkrani"):] if "export const SkStreakEkrani" in ek else ""
    if not govde:
        ihlal.append(f"{EKRAN}: K4 SkStreakEkrani yok")
    else:
        ret = govde[govde.find("return ("):]
        konum = []
        for parca in SIRA:
            esit = parca if parca.startswith("<") else None
            if esit:
                i = ret.find(parca)
            else:
                bilesen = {
                    "sk-streak-alev": "<Alev", "sk-streak-etiket": "<EtiketSatiri", "sk-streak-gun": "<GunBasligi",
                    "sk-streak-cumle": "<TutmaCumlesi", "sk-streak-council": "<CouncilSatiri",
                    "sk-streak-adimlar": "<IlkAdimlar", "sk-streak-gold": "<GunlukGold",
                    "sk-streak-takvim": "<SonYirmiSekizGun", "sk-streak-taslar": "<KilometreTaslari",
                    "sk-streak-hafta": "<IlkHafta", "sk-streak-bildirim": "<BildirimSatiri",
                }[parca]
                i = ret.find(bilesen)
                if f'testID="{parca}"' not in ek and f"testID='{parca}'" not in ek:
                    ihlal.append(f"{EKRAN}: K4 {parca} testID yok")
            if i < 0:
                ihlal.append(f"{EKRAN}: K4 {parca} çizilmiyor")
            konum.append(i)
        bulunan = [k for k in konum if k >= 0]
        if bulunan != sorted(bulunan):
            ihlal.append(f"{EKRAN}: K4 M0 blok sırası bozuk (alev→etiket→gün→cümle→council→adımlar→gold→28 gün→taşlar→görevler→ilk hafta→bildirim)")
    for b in BILGILER:
        if f"'{b}'" not in ek and f'"{b}"' not in ek:
            ihlal.append(f"{EKRAN}: K4 ⓘ {b} yok")
katalog = set()
for yol in BILGI:
    try:
        katalog |= set(json.loads(oku(yol) or "{}").get("sayfalar", {}).keys())
    except json.JSONDecodeError:
        ihlal.append(f"{yol}: K4 JSON çözülemedi")
for b in BILGILER:
    if b not in katalog:
        ihlal.append(f"src/sk/bilgi: K4 ⓘ {b} katalogda yok (bilgi-ayna streak/trial)")

# K5 · i18n
yerel = {}
for dil in ("en", "tr"):
    yol = f"src/localization/locales/{dil}.json"
    try:
        yerel[dil] = json.loads(oku(yol) or "{}")
    except json.JSONDecodeError:
        ihlal.append(f"{yol}: K5 JSON çözülemedi")
        yerel[dil] = {}
    for k, v_ios in ios[dil].items():
        v = anahtar_degeri(yerel[dil], k)
        if v is None:
            ihlal.append(f"{yol}: K5 {k} yok")
        elif v != v_ios:
            ihlal.append(f"{yol}: K5 {k} iOS {IOS_REF} değeriyle aynı değil")
kullanilan = set()
for metin in (ekran, durum):
    if metin:
        kullanilan |= set(re.findall(r"\b(?:iT|t)\(\s*'(ilerleme\.[a-zA-Z0-9_.]+)'", kod(metin)))
for k in sorted(kullanilan):
    for dil in ("en", "tr"):
        if anahtar_degeri(yerel[dil], k) is None:
            ihlal.append(f"src/localization/locales/{dil}.json: K5 ekranın okuduğu {k} yok")
for k in sorted(set(ios["en"]) - kullanilan):
    ihlal.append(f"{EKRAN}: K5 iOS anahtarı {k} ekranda okunmuyor (rol eksik)")

# K6 · gold
if cekirdek is not None:
    ck = kod(cekirdek)
    if not re.search(r"export const seriGold\s*=", ck):
        ihlal.append(f"{CEKIRDEK}: K6 seriGold yok")
    for sabit, deger in (("TABAN_GOLD", 10), ("ADIM_GOLD", 2), ("TAVAN_GOLD", 60)):
        if not re.search(rf"\b{sabit}\s*=\s*{deger}\b", ck):
            ihlal.append(f"{CEKIRDEK}: K6 {sabit} = {deger} değil (iOS SKSeriGold)")
for yol, metin in ((EKRAN, ekran), (DURUM, durum)):
    if metin and re.search(r"\b10\s*\+\s*2\s*\*|Math\.min\(\s*60", kod(metin)):
        ihlal.append(f"{yol}: K6 gold formülü çekirdek dışında")
if ekran is not None:
    ek = kod(ekran)
    if not re.search(r"ilerleme\.gold\.al'[^)]*goldToday", ek):
        ihlal.append(f"{EKRAN}: K6 CLAIM tutarı sunucunun goldToday'i değil")
    if "SkHesapBaglaSheet" not in ek:
        ihlal.append(f"{EKRAN}: K6 409 ACCOUNT_REQUIRED ödül duvarı (SkHesapBaglaSheet) yok")
if servis is not None and not re.search(r"'ACCOUNT_REQUIRED'\s*\)?\s*[:?]?[^\n]*hesapGerekli", kod(servis)):
    ihlal.append(f"{SERVIS}: K6 409 ACCOUNT_REQUIRED → hesapGerekli sınıflaması yok")

# K7 · kapalı hâl
if servis is not None:
    sk7 = kod(servis)
    if not re.search(r"status\s*===\s*404\s*\?\s*\{\s*tur:\s*'kapali'\s*\}", sk7):
        ihlal.append(f"{SERVIS}: K7 404 → 'kapali' yok")
    if "'offline'" not in sk7:
        ihlal.append(f"{SERVIS}: K7 offline hâli yok")
if ekran is not None:
    ek = kod(ekran)
    for anahtar in ("sk.m3.durum.kapali", "sk.m3.durum.offline", "sk.m3.durum.soruluyor"):
        if anahtar not in ek:
            ihlal.append(f"{EKRAN}: K7 {anahtar} durum satırı yok")

# K8 · gün verisi yalnız sunucudan
if servis is not None:
    s8 = kod(servis)
    for alan in ("days", "daysSince", "all", "week"):
        if not re.search(rf"\bv\.{alan}\b", s8):
            ihlal.append(f"{SERVIS}: K8 sunucunun `{alan}` alanı okunmuyor")
        if not re.search(rf"\b{alan}\?\s*:", s8):
            ihlal.append(f"{SERVIS}: K8 `{alan}` opsiyonel değil (eski sunucu kırılır)")
    for alan in ("kept", "done"):
        if not re.search(rf"\b{alan}\s*:\s*boolean\s*\|\s*null", s8):
            ihlal.append(f"{SERVIS}: K8 `{alan}` boolean | null değil (ölçülemedi hâli düşer)")
        for m in re.finditer(rf"\b{alan}\s*(\?\?|\|\|)\s*(false|true)", s8):
            ihlal.append(f"{SERVIS}:{satir(s8, m.start())}: K8 `{alan}` null'u yutuyor")
    tanim = re.findall(r"export const GUN_SAYISI\s*=\s*(\d+)", s8)
    if tanim != ["28"]:
        ihlal.append(f"{SERVIS}: K8 GUN_SAYISI = 28 tek tanım değil (Server SON_GUN_SAYISI)")
if ekran is not None:
    e8 = kod(ekran)
    for ad, desen in (("istemci türetimi lastKept", r"\blastKept\b"), ("istemci türetimi FIRST_WEEK", r"\bFIRST_WEEK\b"),
                      ("28 literal", r"(?<![\w.%])28(?![\w])"), ("15 literal (sayı progress.total'ın)", r"(?<![\w.%])15(?![\w])"),
                      ("gün aritmetiği", r"\b(setDate|getDate|setUTCDate|getUTCDate)\(|86400000|864e5|24\s*\*\s*60\s*\*\s*60"),
                      ("üretilmiş dizi", r"Array\.from\(\s*\{\s*length"),
                      ("null yutan kept/done", r"\b(kept|done)\s*(\?\?|\|\|)\s*(false|true)|\b(kept|done)\s*===\s*true|!!\s*\w+\.(kept|done)\b")):
        for m in re.finditer(desen, e8):
            ihlal.append(f"{EKRAN}:{satir(e8, m.start())}: K8 {ad}")
    if not re.search(r"\.days\b", e8):
        ihlal.append(f"{EKRAN}: K8 LAST 28 DAYS sunucunun `days`ını okumuyor")
    if not re.search(r"\.week\b", e8):
        ihlal.append(f"{EKRAN}: K8 THE FIRST WEEK sunucunun `week`ini okumuyor")
    if not re.search(r"\.all\s*\?\?\s*\w+\.steps", e8):
        ihlal.append(f"{EKRAN}: K8 ilk adımlar `all ?? steps` değil")
    if not re.search(r"\.length\s*[!=]==\s*GUN_SAYISI", e8):
        ihlal.append(f"{EKRAN}: K8 28 gün kapısı (`length === GUN_SAYISI`) yok — bozuk cevap çizilir")
    for alan in ("kept", "done"):
        if not re.search(rf"\b{alan}\s*===\s*null|case null", e8) or not re.search(rf"\b{alan}\b", e8):
            ihlal.append(f"{EKRAN}: K8 `{alan}` null dalı açık değil")
    if len(re.findall(r"ilerleme\.hafta\.sayilmiyor", e8)) != 1:
        ihlal.append(f"{EKRAN}: K8 'not counted' cümlesi tek yerde değil")
    takvim = e8[e8.find("const GunKutusu"):e8.find("const SonYirmiSekizGun")] if "const GunKutusu" in e8 else ""
    if "SifirYasasi.unknownTight" not in takvim:
        ihlal.append(f"{EKRAN}: K8 ölçülmeyen gün kutusu '—' (SifirYasasi.unknownTight) çizmiyor")
if durum is not None:
    d8 = kod(durum)
    for m in re.finditer(r"\blastKept\b|\bFIRST_WEEK\b|\bdays\s*=|\bweek\s*=", d8):
        ihlal.append(f"{DURUM}:{satir(d8, m.start())}: K8 durum dosyası gün/hafta türetiyor")

for s in ihlal[:60]:
    print(f"   {s}")
if ihlal:
    bitir(KIRMIZI, f"{AD}: {len(ihlal)} ihlal (K1 kapı · K2 veri · K3 cümle · K4 anatomi · K5 i18n · K6 gold · K7 kapalı · K8 gün verisi)")
bitir(YESIL, f"{AD}: iki kapı · 4 uç · tutma cümlesi · M0 sırası 12 blok · {len(BILGILER)} ⓘ · {len(ios['en'])} anahtar EN+TR · gold · kapalı hâl · 28 gün/ilk hafta/tam liste sunucudan")
