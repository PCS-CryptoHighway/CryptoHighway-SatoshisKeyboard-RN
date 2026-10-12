#!/usr/bin/env python3
"""Daily Return HATIRLATICI nöbeti — iOS `DailyReturnReminderScheduler` eşi (Blok 121).

Blok 115'in G9 kilidi ("yerel bildirim yok → satır kilitli, bağımlılık 0") bu
dilimin gerçek sözleşmesine döndü. Sayılar iOS kaynağından OKUNUR (literal
kopya değil): iOS değişirse burası kırmızıya düşer.

  H1  bağımlılık: yerel bildirim kütüphanesi YALNIZ `react-native-notify-kit`,
      sürüm sabit (x.y.z); arşivli/öteki adaylar 0
  H2  tek kapı: kütüphaneyi yalnız `gunlukDonus/hatirlatici.ts` içe alır
  H3  iOS sabitleri: kimlik · kanal (iOS threadIdentifier) · ayar anahtarı +
      varsayılan · red köprüsü anahtarı · pencere 10–21 · tavan +20 sa · eşik
      60 sn · derin bağ — değerler iOS'tan okunur
  H4  insani pencere mantığı: pencere içindeyse reset aynen; değilse sonraki
      yerel 10:00, `Math.min` ile tavan
  H5  tek atış: eskiyi sil → yenisini kur, aynı kimlik; TIMESTAMP tetik,
      kesin olmayan alarm (SET_AND_ALLOW_WHILE_IDLE), tekrar yok
  H6  izin: zamanlayıcı yalnız OKUR (`izinDurumu`); izinli değilse sessiz,
      reddedildiyse ömürde bir köprü. İzin İSTEĞİ yalnız Ayarlar'da: primer +
      oyuncunun hatırlatıcı anahtarını AÇMASI; açılış yollarında istek 0
  H7  ayar satırı gerçek anahtar: kilit yok, "NOT AVAILABLE" yok; açınca izin
      + yeniden planla, kapatınca iptal; değer kalıcı kayıttan okunur
  H8  akış: claim (yalnız `claimed` dalı) → kur · iOS
      `rescheduleReturnReminderFromCurrentState` koşulu · uygulama açılışında
      ilk taze okumadan sonra yeniden planla · çıkış/hesap silmede iptal ·
      dokunuş → sahne (`notif`) · arka plan olay kaydı
  H9  manifest: POST_NOTIFICATIONS var; SCHEDULE_EXACT_ALARM ve ACCESS_NOTIFICATION_POLICY
      kaldırılmış (dar izin)
  H10 dil: bildirim/köprü/ipucu metinleri iOS pin'i (a769d055) ile bayt bayt; kanal
      adı/açıklaması ayar satırının iOS anahtarları; elle metin 0
  H11 uzak push ikamesi 0: zamanlayıcı ve durum FCM'e / sunucuya gitmez
  H12 KARAR 86 (Blok 123): Android API < 33'te (izin kurulumla gelir, oyuncu
      onaylamadı) hatırlatıcı anahtarlarının "hiç yazılmamış" varsayılanı
      KAPALI; API ≥ 33 ve iOS'ta iOS varsayılanı. Eşik `bildirimIzni.ts`in
      izin penceresi eşiğinden okunur; okuma varsayılanı YAZMAZ (kayıtlı değer
      korunur); ayar ekranının ilk çizimi aynı varsayılandan
  S1–S12 22 sa STREAK hatırlatıcısı (Blok 123) — iOS `LFAStreakReminderScheduler`
      + `LFAOmegatsuResultHost` + `NotificationsSettingsView` + `OrdersViewModel`
      `convergenceReminderOverride` + `AppDelegate` birebir; aynı tek kapıdan,
      aynı izin yolundan; kimlikler Daily Return'den ayrı (biri ötekini silmez)

iOS kaynağı `git -C <SK_DONUS_IOS_KOK|../IOS> show <SK_SAHNE_IOS_REF|a769d055>:…`;
okunamazsa ⚪ ölçülemedi. Pin ebcd7751 (Blok 123) → a769d055 (Blok 205): iOS 163
halk adını tabloya taşıdı; `s-conv-halk-yok` çapası tablo anahtarı + EN değeri.
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, cogul_metinleri, cogul_yolu, izlenen_dosyalar  # noqa: E402

AD = "gunluk_hatirlatici"
IOS_KOK = os.environ.get("SK_DONUS_IOS_KOK") or os.path.join(os.path.dirname(KOK), "IOS")
IOS_REF = os.environ.get("SK_SAHNE_IOS_REF") or "a769d055"
IOS_ZAMANLAYICI = "CryptoHighway/Service/DailyReturnReminderScheduler.swift"
IOS_AYAR = "CryptoHighway/Components/Settings/NotificationsSettingsView.swift"
IOS_KOPRU = "CryptoHighway/Service/LFAStreakReminderScheduler.swift"
IOS_VM = "CryptoHighway/ViewModel/DailyReturnViewModel.swift"
IOS_OTURUM = "CryptoHighway/Service/SessionManager.swift"
IOS_SONUC = "CryptoHighway/Components/LFAGame/LFAOmegatsuResultHost.swift"
IOS_ORDERS = "CryptoHighway/ViewModel/OrdersViewModel.swift"
IOS_DELEGE = "CryptoHighway/AppDelegate.swift"

PAKET = "package.json"
HAT = "src/sk/ekranlar/gunlukDonus/hatirlatici.ts"
DURUM = "src/store/gunlukDonusStore.ts"
KOKU = "src/sk/ekranlar/gunlukDonus/GunlukDonusKoku.tsx"
AYAR = "src/sk/ekranlar/ayarlar/BildirimAyarlari.tsx"
CIKIS = "src/components/Sheet/LogoutSheet.tsx"
GIRIS = "index.js"
MANIFEST = "android/app/src/main/AndroidManifest.xml"
IZIN = "src/sk/ekranlar/ayarlar/bildirimIzni.ts"
STREAK = "src/components/LFA/streakHatirlatici.tsx"
LFA_KOPRU = "src/components/LFA/LfaSoketKoprusu.tsx"
HESAP = "src/sk/ekranlar/lonca/orders/hesap.ts"
KOK_NAV = "src/navigations/RootNavigator.tsx"
LONCA_DIL = "src/sk/ekranlar/lonca/dil/{}.json"
URET = "src/sk/ekranlar/gunlukDonus/dil/uret.mjs"
ACILIS = ["App.tsx", GIRIS, "src/navigations/RootNavigator.tsx", KOKU, DURUM, HAT,
          "src/components/LFA/streakHatirlatici.tsx", "src/components/LFA/LfaSoketKoprusu.tsx"]

KUTUPHANE = "react-native-notify-kit"
OTEKI = ["@notifee/react-native", "expo-notifications", "react-native-push-notification",
         "@react-native-community/push-notification-ios", "react-native-notifications",
         "@callstack/react-native-local-notifications"]
DIL_ANAHTARLARI = ["push.daily.title", "push.daily.body", "notif.denied.title", "notif.denied.body", "daily.waiting",
                   "push.streakRisk.title", "push.streakRisk.body", "push.d3.title", "push.d3.body"]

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


def ios_cogul(yol, haric=()):
    """iOS 156: çoğul şablonlar `.stringsdict`te — `other` açılımı (`ortak.cogul_metinleri`); taşınan anahtar "yok" sayılmaz.
    Tablonun `.stringsdict`i yoksa {}."""
    r = subprocess.run(["git", "-C", IOS_KOK, "show", f"{IOS_REF}:{cogul_yolu(yol)}"], capture_output=True)
    return cogul_metinleri(r.stdout if r.returncode == 0 else b"", haric)


def ios_strings(dil):
    yol = f"CryptoHighway/Localization/{dil}.lproj/Localizable.strings"
    m = ios(yol)
    out = {}
    for a in re.finditer(r'^"((?:[^"\\]|\\.)+)"\s*=\s*"((?:[^"\\]|\\.)*)";', m, re.M):
        out[a.group(1).replace('\\"', '"')] = a.group(2).replace('\\"', '"').replace("\\n", "\n")
    out.update(ios_cogul(yol))
    return out


kirmizi = []


def kural(kosul, ad, yol):
    if not kosul:
        kirmizi.append(f"{yol}: {ad}")


def govde(metin, imza, boy=1600):
    """`imza`dan başlayan ilk `boy` karakter (fonksiyon gövdesi için yeterli pencere)."""
    i = (metin or "").find(imza)
    return metin[i:i + boy] if i >= 0 else ""


def ios_say(desen, metin, ad):
    m = re.search(desen, metin)
    if not m:
        bitir(OLCULEMEDI, f"{AD}: iOS {IOS_REF} çapası kayboldu ({ad}) — yeniden ölç")
    return m


# ── iOS çapaları ─────────────────────────────────────────────────────────
i_z, i_a, i_k, i_vm, i_o = ios(IOS_ZAMANLAYICI), ios(IOS_AYAR), ios(IOS_KOPRU), ios(IOS_VM), ios(IOS_OTURUM)
I_KIMLIK = ios_say(r'private static let identifier = "([\w.]+)"', i_z, "kimlik").group(1)
I_KANAL = ios_say(r'threadIdentifier = "([\w.]+)"', i_z, "kanal").group(1)
I_BAG = ios_say(r'"deeplink": "(\w+)"', i_z, "derin-bag").group(1)
_p = ios_say(r"\((\d+)\.\.<(\d+)\)\.contains\(hour\)", i_z, "pencere")
I_BAS, I_SON = _p.group(1), _p.group(2)
ios_say(rf"DateComponents\(hour: {I_BAS}, minute: 0\)", i_z, "pencere-sonraki")
I_TAVAN = ios_say(r"reset\.addingTimeInterval\((\d+) \* 3600\)", i_z, "tavan").group(1)
I_ESIK = ios_say(r"guard seconds > (\d+) else", i_z, "esik").group(1)
ios_say(r"min\(next\d+, cap\)", i_z, "tavan-min")
ios_say(r"removePendingNotificationRequests\(withIdentifiers: \[identifier\]\)[\s\S]*center\.add\(request\)", i_z, "tek-atis")
ios_say(r"repeats: false", i_z, "tekrar-yok")
_a = ios_say(r'@AppStorage\("(\w+)"\) private var dailyReturnRemindersEnabled: Bool = (true|false)', i_a, "ayar")
I_AYAR, I_VARSAYILAN = _a.group(1), _a.group(2)
ios_say(rf'forKey: "{I_AYAR}"\) as\? Bool\) \?\? {I_VARSAYILAN}', i_vm, "ayar-claim-varsayilan")
ios_say(r"rescheduleReturnReminderFromCurrentState\(\)[\s\S]{0,200}?\} else \{\s*DailyReturnReminderScheduler\.cancel\(\)", i_a, "anahtar-ac-kapa")
I_KOPRU = ios_say(r'private static let shownKey = "([\w.]+)"', i_k, "kopru").group(1)
ios_say(r"guard let today = home\?\.today, today\.claimed,\s*let nextClaimAt = today\.nextClaimAt,\s*let streak = home\?\.streak", i_vm, "yeniden-kosul")
ios_say(r"home\?\.track\?\.count \?\? (\d+)", i_vm, "dongu")
ios_say(r"DailyReturnReminderScheduler\.cancel\(\)", i_o, "cikis-iptal")

# Blok 123 — streak (iOS `LFAStreakReminderScheduler` + çağıranları)
i_s, i_or, i_de = ios(IOS_SONUC), ios(IOS_ORDERS), ios(IOS_DELEGE)
S_KIMLIK = ios_say(r'private static let identifier = "([\w.]+)"', i_k, "s-kimlik").group(1)
S_D3 = ios_say(r'private static let identifierD3 = "([\w.]+)"', i_k, "s-d3-kimlik").group(1)
S_KANAL = ios_say(r'content\.threadIdentifier = "([\w.]+)"', i_k, "s-kanal").group(1)
ios_say(rf'd3\.threadIdentifier = "{re.escape(S_KANAL)}"', i_k, "s-d3-ayni-kanal")
S_BAG = ios_say(r'content\.userInfo = \["deeplink": "(\w+)"\]', i_k, "s-derin-bag").group(1)
S_SURE = ios_say(r"afterSeconds seconds: TimeInterval = (\d+) \* 60 \* 60", i_k, "s-sure").group(1)
S_D3_SURE = ios_say(r"timeInterval: (\d+) \* 60 \* 60,\s*repeats: false", i_k, "s-d3-sure").group(1)
S_MIN = ios_say(r"timeInterval: max\(seconds, (\d+)\)", i_k, "s-alt-sinir").group(1)
ios_say(r"removePendingNotificationRequests\(withIdentifiers: \[identifier, identifierD3\]\)[\s\S]*center\.add\(request\)", i_k, "s-iki-slot-sil-sonra-kur")
ios_say(r"if orderOverride == nil \{\s*let d3 = ", i_k, "s-d3-yalniz-kanonik")
ios_say(r'content\.title = orderOverride\?\.title \?\? AppLocale\.t\("push\.streakRisk\.title"\)', i_k, "s-baslik")
ios_say(r'd3\.title = AppLocale\.t\("push\.d3\.title"\)', i_k, "s-d3-baslik")
ios_say(r"guard settings\.authorizationStatus == \.authorized[\s\S]{0,200}?NotificationDeniedBridge\.fireOnceIfDenied", i_k, "s-izin-kopru")
_sa = ios_say(r'@AppStorage\("(\w+)"\) private var streakRemindersEnabled: Bool = (true|false)', i_a, "s-ayar")
S_AYAR, S_VARSAYILAN = _sa.group(1), _sa.group(2)
ios_say(rf'forKey: "{S_AYAR}"\) as\? Bool\) \?\? {S_VARSAYILAN}', i_s, "s-ayar-sonuc-varsayilan")
ios_say(r"if let streak = result\.currentStreak, streak > 0 \{", i_s, "s-tetik")
S_TS = ios_say(r'UserDefaults\.standard\.set\(Date\(\)\.timeIntervalSince1970, forKey: "(\w+)"\)', i_s, "s-son-zincir").group(1)
S_SERI = ios_say(r'UserDefaults\.standard\.set\(streak, forKey: "(\w+)"\)', i_s, "s-son-seri").group(1)
ios_say(rf'let lastTs = UserDefaults\.standard\.double\(forKey: "{S_TS}"\)', i_a, "s-ayar-son-zincir")
ios_say(rf"let remaining = {S_SURE}\.0 \* 60 \* 60 - elapsed\s*if remaining > {S_MIN} \{{", i_a, "s-kalan-sure")
ios_say(r"\} else \{\s*LFAStreakReminderScheduler\.cancel\(\)", i_a, "s-kapatinca-iptal")
ios_say(r"LFAStreakReminderScheduler\.cancel\(\)\s*DailyReturnReminderScheduler\.cancel\(\)", i_o, "s-cikis-iptal")
ios_say(r"guard leadBeforeDeadline > 0, leadBeforeDeadline <= 24 \* 60 \* 60 else \{ return nil \}", i_or, "s-conv-24sa")
ios_say(r"let strikingFraction = 0\.15", i_or, "s-conv-esik")
# iOS 163: halk adı dördü de tablodan; tanınmayan Order → `purchase.orders.people.none`, EN değeri bayt bayt "your Order"
for _o in ("bushido", "tempest", "tetsu"):
    ios_say(rf'case \.{_o}: return AppLocale\.t\("purchase\.orders\.people\.{_o}"\)', i_or, f"s-conv-halk-{_o}")
ios_say(r'case \.none: return AppLocale\.t\("purchase\.orders\.people\.none"\)', i_or, "s-conv-halk-yok")
if ios_strings("en").get("purchase.orders.people.none") != "your Order":
    bitir(OLCULEMEDI, f"{AD}: iOS {IOS_REF} çapası kayboldu (s-conv-halk-yok-en) — yeniden ölç")
HALK_ANAHTARLARI = [f"purchase.orders.people.{o}" for o in ("bushido", "tempest", "tetsu", "none")]
ios_say(r'title: AppLocale\.t\("orders\.closingSoon\.title"\),\s*body: String\(format: AppLocale\.t\("orders\.closingSoon\.body"\), people\)', i_or, "s-conv-metin")
ios_say(rf'userInfo\["deeplink"\] as\? String == "{S_BAG}" \{{[\s\S]{{0,200}}?PushDeepLinkRouter\.shared\.handle\("/lfa"\)', i_de, "s-dokunus-lfa")

# ── RN ───────────────────────────────────────────────────────────────────
dosyalar = {y: oku(y) for y in (PAKET, HAT, DURUM, KOKU, AYAR, CIKIS, GIRIS, MANIFEST, URET)}
for y, m in dosyalar.items():
    kural(m is not None, "dosya-yok", y)
hat, dr, ko, ay, ck, gr = (kod(dosyalar[y]) for y in (HAT, DURUM, KOKU, AYAR, CIKIS, GIRIS))
mf = dosyalar[MANIFEST] or ""

# H1 — bağımlılık
paket = json.loads(dosyalar[PAKET] or "{}")
bag = {**paket.get("dependencies", {}), **paket.get("devDependencies", {})}
kural(re.fullmatch(r"\d+\.\d+\.\d+", bag.get(KUTUPHANE, "")), "H1-kutuphane-sabit-surum", PAKET)
for o in OTEKI:
    kural(o not in bag, f"H1-oteki-{o}", PAKET)

# H2 — tek kapı
ice_alan = []
for y in izlenen_dosyalar("src", "App.tsx", "index.js"):
    if not re.search(r"\.(t|j)sx?$", y) or "__tests__" in y:
        continue
    m = oku(y) or ""
    if re.search(rf"from '{re.escape(KUTUPHANE)}'|require\('{re.escape(KUTUPHANE)}'\)", m):
        ice_alan.append(y)
kural(ice_alan == [HAT], f"H2-tek-kapi ({', '.join(ice_alan) or 'yok'})", HAT)

# H3 — iOS sabitleri (değerler iOS'tan)
for desen, ad in (
    (rf"export const HATIRLATICI_KIMLIK = '{re.escape(I_KIMLIK)}';", "kimlik"),
    (rf"export const KANAL_KIMLIK = '{re.escape(I_KANAL)}';", "kanal"),
    (rf"export const AYAR_ANAHTARI = '{I_AYAR}';", "ayar-anahtari"),
    (rf"export const AYAR_VARSAYILAN = {I_VARSAYILAN};", "ayar-varsayilan"),
    (rf"export const RED_KOPRUSU_ANAHTARI = '{re.escape(I_KOPRU)}';", "kopru-anahtari"),
    (rf"export const PENCERE_BAS = {I_BAS};", "pencere-bas"),
    (rf"export const PENCERE_SON = {I_SON};", "pencere-son"),
    (rf"export const TAVAN_MS = {I_TAVAN} \* 3600 \* 1000;", "tavan"),
    (rf"export const ESIK_MS = {I_ESIK} \* 1000;", "esik"),
    (rf"export const DERIN_BAG = '{I_BAG}';", "derin-bag"),
):
    kural(re.search(desen, hat), f"H3-{ad}", HAT)

# H4 — insani pencere
ins = govde(hat, "export const insaniTeslim", 700)
kural(re.search(r"if \(saat >= PENCERE_BAS && saat < PENCERE_SON\) return reset;", ins), "H4-pencere-ici-aynen", HAT)
kural(re.search(r"\.setHours\(PENCERE_BAS, 0, 0, 0\)", ins), "H4-sonraki-10", HAT)
kural(re.search(r"if \(on\.getTime\(\) <= reset\) on\.setDate\(on\.getDate\(\) \+ 1\);", ins), "H4-sonraki-gun", HAT)
kural(re.search(r"return Math\.min\(on\.getTime\(\), reset \+ TAVAN_MS\);", ins), "H4-tavan-min", HAT)

# H5 — tek atış
pl = govde(hat, "export const hatirlaticiPlanla", 2200)
kural(re.search(r"if \(teslim - simdi <= ESIK_MS\) return false;", pl), "H5-esik", HAT)
kural(re.search(r"cancelTriggerNotification\(HATIRLATICI_KIMLIK\)[\s\S]*createTriggerNotification\(", pl), "H5-eskiyi-sil-sonra-kur", HAT)
kural(re.search(r"id: HATIRLATICI_KIMLIK,", pl), "H5-ayni-kimlik", HAT)
kural(re.search(r"type: TriggerType\.TIMESTAMP,\s*timestamp: teslim,", pl), "H5-tetik-teslim", HAT)
kural(re.search(r"alarmManager: \{ type: AlarmType\.SET_AND_ALLOW_WHILE_IDLE \}", pl), "H5-kesin-olmayan-alarm", HAT)
kural(not re.search(r"repeatFrequency|SET_EXACT|SET_ALARM_CLOCK", hat), "H5-tekrar-yok-kesin-yok", HAT)
kural(re.search(r"data: \{ deeplink: DERIN_BAG \}", pl), "H5-derin-bag", HAT)

# H6 — izin
kural(re.search(r"const izin = await izinDurumu\(\)", pl), "H6-izin-okunur", HAT)
kural(not re.search(r"\bizinIste\b|requestPermission|PermissionsAndroid", hat), "H6-zamanlayici-istemez", HAT)
kural(re.search(r"if \(izin !== 'izinli'\) \{\s*if \(izin === 'reddedildi'\) await redKoprusu\(\);\s*return false;", pl), "H6-izinsiz-sessiz-kopru", HAT)
kp = govde(hat, "const redKoprusu", 600)
kural(re.search(r"if \(\(await AsyncStorage\.getItem\(RED_KOPRUSU_ANAHTARI\)[^\n]{0,30}?\) === 'true'\) return;\s*await AsyncStorage\.setItem\(RED_KOPRUSU_ANAHTARI, 'true'\)", kp), "H6-kopru-omurde-bir", HAT)
for y in ACILIS:
    m = kod(oku(y) or "")
    kural(not re.search(r"izinIste\(|requestPermission\(|PermissionsAndroid\.request\(", m), "H6-acilista-istek-0", y)
istekler = [y for y in izlenen_dosyalar("src") if re.search(r"\.tsx?$", y) and "__tests__" not in y
            and re.search(r"\bizinIste\(\)", kod(oku(y) or "")) and not y.endswith("bildirimIzni.ts")]
kural(istekler == [AYAR], f"H6-istek-yalniz-ayarlar ({', '.join(istekler) or 'yok'})", AYAR)
kural(len(re.findall(r"\bizinIste\(\)", ay)) == 2, "H6-ayarlarda-iki-istek (primer + anahtar)", AYAR)
ad_ = govde(ay, "const gunlukHatirlatmaDegisti", 1100)
kural(re.search(r"if \(!v\) \{\s*hatirlaticiIptal\(\);\s*return;\s*\}\s*if \(\(await hatirlaticiIzni\(\)\) ===", ad_)
      and re.search(r"if \(d === 'sorulmadi'\) d = await izinIste\(\)", govde(ay, "const hatirlaticiIzni", 700)), "H6-istek-yalniz-acinca", AYAR)

# H7 — ayar satırı
sat = re.search(r'testID="ayar-bildirim-gunluk"[\s\S]{0,400}?/>', ay)
sat = sat.group(0) if sat else ""
kural(sat and "kilitli" not in sat and "durum=" not in sat, "H7-kilit-yok", AYAR)
kural(re.search(r"acik=\{gunlukHatirlatma\}", sat), "H7-acik-durumdan", AYAR)
kural(re.search(r"degisti=\{gunlukHatirlatmaDegisti\}", sat), "H7-degisti", AYAR)
kural(re.search(r"hatirlaticiAyariYaz\(v\)", ad_), "H7-kalici-yaz", AYAR)
kural(re.search(r"if \(d === 'reddedildi'\) setAyarUyarisi\(true\);", govde(ay, "const hatirlaticiIzni", 700)), "H7-red-ayarlar-yolu", AYAR)
kural(re.search(r"if \(\(await hatirlaticiIzni\(\)\) === 'izinli'\) useGunlukDonus\.getState\(\)\.hatirlaticiYenidenPlanla\(\);", ad_), "H7-acinca-yeniden-planla", AYAR)
kural(re.search(r"hatirlaticiAyariOku\(\)\.then\(", ay), "H7-ilk-deger-kayittan", AYAR)
kural(re.search(r"const hatirlaticiAyariOku = async[\s\S]{0,200}?return v === null \? varsayilanAyar\(AYAR_VARSAYILAN\) : v === 'true';", hat), "H7-varsayilan-okuma", HAT)

# H12 — KARAR 86: Android ≤ 12'de varsayılan KAPALI
izn = kod(oku(IZIN) or "")
_e = re.search(r"const yeniAndroid = \(\) => Platform\.OS === 'android' && Number\(Platform\.Version\) >= (\d+);", izn)
kural(_e, "H12-izin-esigi-okunamadi", IZIN)
E_API = _e.group(1) if _e else "?"
kural(re.search(rf"export const IZIN_PENCERESI_API = {E_API};", hat), "H12-esik-izin-penceresiyle-ayni", HAT)
kural(re.search(r"import \{[^}]*\bPlatform\b[^}]*\} from 'react-native';", hat), "H12-platform", HAT)
kural(re.search(r"export const izinKurulumla = \(\): boolean => Platform\.OS === 'android' && Number\(Platform\.Version\) < IZIN_PENCERESI_API;", hat), "H12-kurulum-izni-tanimi", HAT)
kural(re.search(r"export const varsayilanAyar = \(ios: boolean\): boolean => \(izinKurulumla\(\) \? false : ios\);", hat), "H12-varsayilan-kapali", HAT)
ok_ = govde(hat, "export const hatirlaticiAyariOku", 300).split("\n\n")[0]
kural(ok_ and "setItem" not in ok_, "H12-okuma-yazmaz", HAT)
kural(len(re.findall(r"v === null \? varsayilanAyar\(", hat)) == len(re.findall(r"AsyncStorage\.getItem\((AYAR_ANAHTARI|STREAK_AYAR_ANAHTARI)\)", hat)) >= 1, "H12-her-ayar-okumasi-varsayilandan", HAT)
kural(not re.search(r"v === null \? (AYAR_VARSAYILAN|STREAK_AYAR_VARSAYILAN|true)\b", hat), "H12-ham-varsayilan-0", HAT)
kural(re.search(r"const \[gunlukHatirlatma, setGunlukHatirlatma\] = useState\(\(\) => varsayilanAyar\(AYAR_VARSAYILAN\)\);", ay), "H12-ekran-ilk-cizim", AYAR)

# H8 — akış
cl = govde(dr, "claim: async", 2600)
cl = cl[: cl.find("\n  },\n") + 1] if "\n  },\n" in cl else cl
blok = re.search(r"if \(r\.veri\.claimed\) \{([\s\S]*?)\n    \} else \{", cl)
blok = blok.group(1) if blok else ""
kural(re.search(r"hatirlaticiKur\(\{\s*nextClaimAt: r\.veri\.nextClaimAt,\s*streakCurrent: r\.veri\.streak\.current,\s*nextCycleDay: r\.veri\.nextCycleDay,\s*rewardHint: odulIpucu\(get\(\)\.home, r\.veri\.nextCycleDay\),?\s*\}\)", blok), "H8-claim-kur", DURUM)
kural(len(re.findall(r"hatirlaticiKur\(", cl)) == 1, "H8-claim-tek-yer", DURUM)
gi = govde(hat, "export const hatirlaticiGirdisi", 700)
kural(re.search(r"if \(!home\?\.today\?\.claimed \|\| !home\.today\.nextClaimAt \|\| !home\.streak\) return undefined;", gi), "H8-yeniden-kosul", HAT)
kural(re.search(r"const sonraki = \(home\.today\.cycleDay % \(home\.track\?\.length \?\? 28\)\) \+ 1;", gi), "H8-sonraki-gun", HAT)
kural(re.search(r"const e = home\?\.track\?\.find\(t => t\.day === gun\);\s*return e && e\.gold > 0 \? dTf\('daily\.waiting', e\.gold\) : undefined;", hat), "H8-odul-ipucu", HAT)
kural(re.search(r"hatirlaticiYenidenPlanla: \(\) => \{\s*const g = hatirlaticiGirdisi\(get\(\)\.home\);\s*if \(g\) hatirlaticiKur\(g\)", dr), "H8-yeniden-planla", DURUM)
fe = govde(dr, "fetch: async", 1500)
kural(re.search(r"if \(!acilisPlani\) \{\s*acilisPlani = true;\s*get\(\)\.hatirlaticiYenidenPlanla\(\);\s*\}", fe), "H8-acilista-yeniden", DURUM)
kural(re.search(r"const hatirlaticiKur = async[\s\S]{0,160}?\(await hatirlaticiAyariOku\(\)\) \? hatirlaticiPlanla\(g\) : false", hat), "H8-kur-ayar-kapili", HAT)
kural(re.search(r"hatirlaticiIptal\(\);\s*await signOut\(getAuth\(\)\);\s*setAuthenticated\(false\);", ck), "H8-cikista-iptal", CIKIS)
kural(re.search(r"await deleteAccount\(\);[\s\S]*?hatirlaticiIptal\(\);\s*setAuthenticated\(false\);", ck), "H8-hesap-silmede-iptal", CIKIS)
kural(re.search(r"hatirlaticiDokunusu\(\(\) => useGunlukDonus\.getState\(\)\.sunumIste\('notif'\)\)", ko), "H8-dokunus-sahne", KOKU)
kural(re.search(r"if \(type === EventType\.PRESS && derinBag\(detail\.notification\) === bag\) ac\(\);", hat)
      and re.search(r"if \(type === EventType\.PRESS && b\) dinleyiciler\.get\(b\)\?\.\(\);", hat), "H8-dokunus-press-on-plan-ve-arka-plan", HAT)
kural(re.search(r"^hatirlaticiArkaPlan\(\);", gr, re.M), "H8-arka-plan-kaydi", GIRIS)

# H9 — manifest
kural('xmlns:tools="http://schemas.android.com/tools"' in mf, "H9-tools-ad-alani", MANIFEST)
kural(re.search(r'<uses-permission android:name="android\.permission\.POST_NOTIFICATIONS"\s*/>', mf), "H9-post-notifications", MANIFEST)
kural(re.search(r'<uses-permission android:name="android\.permission\.SCHEDULE_EXACT_ALARM" tools:node="remove"\s*/>', mf), "H9-kesin-alarm-kaldirildi", MANIFEST)
kural(re.search(r'<uses-permission android:name="android\.permission\.ACCESS_NOTIFICATION_POLICY" tools:node="remove"\s*/>', mf), "H9-rahatsiz-etmeyin-kaldirildi", MANIFEST)

# H10 — dil
uret = dosyalar[URET] or ""
m_an = re.search(r"export const ANAHTARLAR = \[([\s\S]*?)\];", uret)
anahtarlar = set(re.findall(r"'([\w.]+)'", m_an.group(1))) if m_an else set()
for dil in ("en", "tr"):
    j = json.loads(oku(f"src/sk/ekranlar/gunlukDonus/dil/{dil}.json") or "{}")
    ist = ios_strings(dil)
    for k in DIL_ANAHTARLARI:
        kural(k in anahtarlar, f"H10-uretici-{k}", URET)
        kural(k in ist and j.get(k) == ist[k], f"H10-{dil}-{k}-iOS", f"src/sk/ekranlar/gunlukDonus/dil/{dil}.json")
kural(re.search(r"title: dT\('push\.daily\.title'\),", pl), "H10-baslik", HAT)
kural(re.search(r"body: dTf\('push\.daily\.body', String\(g\.nextCycleDay\), ipucu\),", pl), "H10-govde", HAT)
kural(re.search(r"const ipucu = g\.rewardHint \? ` \$\{g\.rewardHint\}\.` : '';", pl), "H10-ipucu-eki", HAT)
kural(re.search(r"name: aT\('settings\.notif\.dailyReturn'\),\s*description: aT\('settings\.notif\.dailyReturn\.sub'\),", pl), "H10-kanal", HAT)
kural(re.search(r"title: dT\('notif\.denied\.title'\), message: dT\('notif\.denied\.body'\)", kp), "H10-kopru-metni", HAT)
kural(not re.search(r"(title|body|name|description|message):\s*['\"`]", hat), "H10-elle-metin-0", HAT)

# H11 — uzak push ikamesi 0
for y, m in ((HAT, hat), (DURUM, dr)):
    kural(not re.search(r"@react-native-firebase/messaging|daily-return/remind|sendMessage|subscribeToTopic", m), "H11-uzak-push-0", y)

# ── S — 22 sa STREAK hatırlatıcısı (Blok 123) ──────────────────────────────
st = kod(oku(STREAK) or "")
lk = kod(oku(LFA_KOPRU) or "")
hs = kod(oku(HESAP) or "")
kn = kod(oku(KOK_NAV) or "")
for y, m in ((STREAK, st), (LFA_KOPRU, lk), (HESAP, hs), (KOK_NAV, kn)):
    kural(m, "dosya-yok", y)
# S1 sabitler iOS'tan; Daily Return'den ayrı kimlik
for desen, ad in (
    (rf"export const STREAK_KIMLIK = '{re.escape(S_KIMLIK)}';", "kimlik"),
    (rf"export const STREAK_D3_KIMLIK = '{re.escape(S_D3)}';", "d3-kimlik"),
    (rf"export const STREAK_KANAL_KIMLIK = '{re.escape(S_KANAL)}';", "kanal"),
    (rf"export const STREAK_AYAR_ANAHTARI = '{S_AYAR}';", "ayar-anahtari"),
    (rf"export const STREAK_AYAR_VARSAYILAN = {S_VARSAYILAN};", "ayar-varsayilan"),
    (rf"export const STREAK_SURE_MS = {S_SURE} \* 3600 \* 1000;", "sure"),
    (rf"export const STREAK_D3_MS = {S_D3_SURE} \* 3600 \* 1000;", "d3-sure"),
    (rf"export const STREAK_DERIN_BAG = '{S_BAG}';", "derin-bag"),
    (rf"export const SON_ZINCIR_ANAHTARI = '{S_TS}';", "son-zincir"),
    (rf"export const SON_SERI_ANAHTARI = '{S_SERI}';", "son-seri"),
):
    kural(re.search(desen, hat), f"S1-{ad}", HAT)
kural(len({I_KIMLIK, S_KIMLIK, S_D3}) == 3 and I_KANAL != S_KANAL and I_BAG != S_BAG, "S1-kimlikler-ayri", HAT)
kural(int(S_MIN) * 1000 == int(I_ESIK) * 1000, "S1-alt-sinir-esikle-ayni", HAT)
# S2 iki slot: birlikte sil → kur; 22 sa en az 60 sn; D3 yalnız kanonik sözde, derin bağsız
sp = govde(hat, "export const streakPlanla", 2400)
kural(re.search(r"cancelTriggerNotifications\(\[STREAK_KIMLIK, STREAK_D3_KIMLIK\]\)[\s\S]*createTriggerNotification\(", sp), "S2-iki-slot-sil-sonra-kur", HAT)
kural(re.search(r"id: STREAK_KIMLIK,", sp) and re.search(r"id: STREAK_D3_KIMLIK,", sp), "S2-sabit-kimlikler", HAT)
kural(re.search(r"type: TriggerType\.TIMESTAMP, timestamp: simdi \+ Math\.max\(sureMs, ESIK_MS\), alarmManager: alarm", sp), "S2-tetik-en-az-60sn", HAT)
kural(re.search(r"type: TriggerType\.TIMESTAMP, timestamp: simdi \+ STREAK_D3_MS, alarmManager: alarm", sp), "S2-d3-72sa", HAT)
kural(re.search(r"const alarm = \{ type: AlarmType\.SET_AND_ALLOW_WHILE_IDLE \};", sp), "S2-kesin-olmayan-alarm", HAT)
d3 = re.search(r"if \(!ozel\) \{([\s\S]*?)\n    \}", sp)
kural(d3 and "STREAK_D3_KIMLIK" in d3.group(1) and "deeplink" not in d3.group(1), "S2-d3-yalniz-kanonik-derin-bagsiz", HAT)
kural(re.search(r"data: \{ deeplink: STREAK_DERIN_BAG \},", sp), "S2-derin-bag", HAT)
kural(re.search(r"export const streakIptal = \(\) => notifee\.cancelTriggerNotifications\(\[STREAK_KIMLIK, STREAK_D3_KIMLIK\]\)", hat), "S2-iptal-iki-slot", HAT)
kural(not re.search(r"cancelTriggerNotifications\(\s*\)|cancelAllNotifications|cancelNotification\(", hat), "S2-toptan-iptal-0", HAT)
# S3 izin: zamanlayıcı yalnız okur, izinsiz sessiz, reddedildiyse aynı ömürde-bir köprü
kural(re.search(r"const izin = await izinDurumu\(\)[^\n]*\n\s*if \(izin !== 'izinli'\) \{\s*if \(izin === 'reddedildi'\) await redKoprusu\(\);\s*return false;", sp), "S3-izin-okunur-sessiz-kopru", HAT)
kural(len(re.findall(r"const redKoprusu = ", hat)) == 1, "S3-tek-kopru", HAT)
# S4 tetik: zinciri ilerleten Omegatsu sonucu; ayar kapılı; son zincir ayardan bağımsız yazılır
kural(re.search(r"omegatsuBitti: sonuc => \{\s*omegatsuBildirimi\(sonuc\);\s*streakZinciri\(sonuc\.currentStreak\);", lk), "S4-omegatsu-sonucu-tetikler", LFA_KOPRU)
zn = govde(st, "export const streakZinciri", 600)
kural(re.search(r"if \(!seri \|\| seri <= 0\) return;", zn), "S4-yalniz-seri-pozitif", STREAK)
kural(re.search(r"if \(await streakAyariOku\(\)\) await streakPlanla\(STREAK_SURE_MS, convergence\(STREAK_SURE_MS, simdi\), simdi\);", zn), "S4-ayar-kapili-22sa", STREAK)
kural(re.search(r"\[SON_ZINCIR_ANAHTARI, String\(simdi / 1000\)\],\s*\[SON_SERI_ANAHTARI, String\(seri\)\],", zn), "S4-son-zincir-yazilir", STREAK)
kural(re.search(r"convergence\(STREAK_SURE_MS, simdi\), simdi\);\n  await AsyncStorage\.multiSet\(\[", zn), "S4-son-zincir-ayardan-bagimsiz", STREAK)
kural(re.search(r"const streakAyariOku = async[\s\S]{0,200}?return v === null \? varsayilanAyar\(STREAK_AYAR_VARSAYILAN\) : v === 'true';", hat), "S4-ayar-okuma-KARAR86", HAT)
# S5 ayar satırı gerçek anahtar; S6 tek izin yolu
ss = re.search(r'testID="ayar-bildirim-streak"[\s\S]{0,400}?/>', ay)
ss = ss.group(0) if ss else ""
kural(ss and "kilitli" not in ss and "durum=" not in ss, "S5-kilit-yok", AYAR)
kural(re.search(r"acik=\{streakHatirlatma\}", ss) and re.search(r"degisti=\{streakHatirlatmaDegisti\}", ss), "S5-gercek-anahtar", AYAR)
kural(re.search(r"const \[streakHatirlatma, setStreakHatirlatma\] = useState\(\(\) => varsayilanAyar\(STREAK_AYAR_VARSAYILAN\)\);", ay), "S5-ilk-cizim-KARAR86", AYAR)
kural(re.search(r"streakAyariOku\(\)\.then\(v => canli\.current && setStreakHatirlatma\(v\)\)", ay), "S5-ilk-deger-kayittan", AYAR)
sd = govde(ay, "const streakHatirlatmaDegisti", 500)
kural(re.search(r"await streakAyariYaz\(v\);\s*if \(!v\) \{\s*streakIptal\(\);\s*return;\s*\}\s*if \(\(await hatirlaticiIzni\(\)\) === 'izinli'\) streakKalanSureyleKur\(\);", sd), "S5-kapat-iptal-ac-izin-kalan", AYAR)
gd = govde(ay, "const gunlukHatirlatmaDegisti", 500)
kural(re.search(r"if \(\(await hatirlaticiIzni\(\)\) === 'izinli'\) useGunlukDonus\.getState\(\)\.hatirlaticiYenidenPlanla\(\);", gd), "S6-gunluk-ayni-izin-yolu", AYAR)
hz = govde(ay, "const hatirlaticiIzni", 700)
kural(re.search(r"if \(d === 'sorulmadi'\) d = await izinIste\(\)", hz) and re.search(r"if \(d === 'reddedildi'\) setAyarUyarisi\(true\);", hz), "S6-tek-izin-yolu", AYAR)
kural(len(re.findall(r"\bizinDurumu\(\)", ay)) == 2, "S6-izin-okuma-iki-yer (tazele + tek yol)", AYAR)
kural("sk.caravan.official.eksik" not in ay, "S5-NOT-AVAILABLE-0", AYAR)
# S7 kalan süre (anahtar açılışı + Android açılış geri kurma)
kk = govde(st, "export const streakKalanSureyleKur", 700)
kural(re.search(r"if \(!\(ts > 0 && seri > 0\)\) return false;", kk), "S7-son-zincir-sart", STREAK)
kural(re.search(r"const kalan = STREAK_SURE_MS - \(simdi - ts \* 1000\);\s*if \(kalan <= ESIK_MS\) return false;", kk), "S7-kalan-60sn", STREAK)
kural(re.search(r"return streakPlanla\(kalan, convergence\(kalan, simdi\), simdi\);", kk), "S7-kalanla-kur", STREAK)
ag = govde(st, "export const streakAcilistaGeriKur", 400)
kural(re.search(r"if \(!\(await streakAyariOku\(\)\) \|\| \(await streakBekliyor\(\)\)\) return false;\s*return streakKalanSureyleKur\(simdi\);", ag), "S7-acilis-yalniz-bekleyen-yoksa", STREAK)
kural(re.search(r"\(await notifee\.getTriggerNotificationIds\(\)[^\n]*\)\.includes\(STREAK_KIMLIK\)", hat), "S7-bekleyen-okuma", HAT)
# S8 Convergence sözü yalnız sunucu gerçeğinden
kh = govde(hs, "export const kapanisHatirlatmasi", 900)
kural(re.search(r"if \(!s\?\.available \|\| !s\.me \|\| !s\.orders \|\| !s\.settlementAt\) return null;", kh), "S8-veri-sart", HESAP)
kural(re.search(r"const onde = kesim - \(simdi \+ sureMs\);\s*if \(onde <= 0 \|\| onde > 24 \* 3600 \* 1000\) return null;", kh), "S8-kesimden-once-24sa", HESAP)
kural(re.search(r"if \(!yakinYaris\(s\.orders, s\.me\.order\)\) return null;", kh), "S8-yakin-yaris", HESAP)
kural(re.search(r"const esik = 0\.15;", govde(hs, "export const yakinYaris", 900)), "S8-esik-15", HESAP)
kural(re.search(r"const halkAdi = kapanisHalki\(s\.me\.order\);", kh), "S8-halk-adi", HESAP)
# Blok 209 ← iOS 163: halk adı dördü de lonca tablosundan (TR'de "the" yok, tanınmayan "Order'ın"); elle EN ad 0
kha = govde(hs, "const kapanisHalki", 500)
for _o in ("bushido", "tempest", "tetsu"):
    kural(re.search(rf"case '{_o}':\s*return lonca\('purchase\.orders\.people\.{_o}'\);", kha), f"S8-halk-{_o}-tablodan", HESAP)
kural(re.search(r"default:\s*return lonca\('purchase\.orders\.people\.none'\);", kha), "S8-halk-yok-tablodan", HESAP)
kural(not re.search(r"'your Order'|'the (Still Hand|Stormborn|Unbroken)'", kh + kha), "S8-elle-halk-adi-yok", HESAP)
for _dil in ("en", "tr"):
    _lt = json.loads(oku(f"src/sk/ekranlar/lonca/dil/{_dil}.json") or "{}")
    _it = ios_strings(_dil)
    for _a in HALK_ANAHTARLARI:
        kural(_a in _it and _lt.get(_a) == _it[_a], f"S8-halk-tablo-{_dil}-{_a}", f"src/sk/ekranlar/lonca/dil/{_dil}.json")
kural(re.search(r"title: lonca\('orders\.closingSoon\.title'\), body: lonca\('orders\.closingSoon\.body', halkAdi\)", kh), "S8-metin", HESAP)
kural(re.search(r"kapanisHatirlatmasi\(queryClient\.getQueryData<OrderStandings>\(ORDERS_ANAHTAR\.standings\), sureMs, simdi\)", st), "S8-onbellekten-gozlemsiz", STREAK)
kural(re.search(r"title: ozel\?\.title \?\? dT\('push\.streakRisk\.title'\),\s*body: ozel\?\.body \?\? dT\('push\.streakRisk\.body'\),", sp), "S8-ozel-yoksa-kanonik", HAT)
# S9 çıkış / hesap silme: iki hatırlatıcı da söner (iOS sırası: streak, sonra Daily Return)
kural(re.search(r"streakIptal\(\);\s*hatirlaticiIptal\(\);\s*await signOut\(getAuth\(\)\);", ck), "S9-cikista-iptal", CIKIS)
kural(re.search(r"await deleteAccount\(\);[\s\S]*?streakIptal\(\);\s*hatirlaticiIptal\(\);\s*setAuthenticated\(false\);", ck), "S9-silmede-iptal", CIKIS)
# S10 dokunuş: derin bağ haritası; soğuk açılış tek söz (Android ilk çağrıda tüketir); LFA'ya iner
kural(re.search(r"streakDokunusu\(\(\) => \(navigation\.navigate as \(ad: string\) => void\)\('LFA'\)\)", st), "S10-dokunus-LFA", STREAK)
kural(re.search(r"\{isAuthenticated && !isAdminMode && <StreakHatirlaticiKoku />\}", kn), "S10-kok-iki-kabukta", KOK_NAV)
kural(len(re.findall(r"notifee\s*\.getInitialNotification\(\)", hat)) == 1 and re.search(r"if \(!ilkBildirim\) ilkBildirim = notifee", hat), "S10-ilk-bildirim-tek-soz", HAT)
kural(re.search(r"if \(b === bag && !teslimEdilen\.has\(bag\)\) \{\s*teslimEdilen\.add\(bag\);\s*ac\(\);", hat), "S10-ilk-bildirim-bir-kez", HAT)
kural(re.search(r"export const streakDokunusu = \(ac: \(\) => void\): \(\(\) => void\) => dokunusAbone\(STREAK_DERIN_BAG, ac\);", hat), "S10-streak-abone", HAT)
kural(re.search(r"export const hatirlaticiDokunusu = \(ac: \(\) => void\): \(\(\) => void\) => dokunusAbone\(DERIN_BAG, ac\);", hat), "S10-gunluk-abone", HAT)
# S11 dil: kanal adı ayar satırının sözü; Convergence metni iOS ile bayt bayt
kural(re.search(r"name: aT\('settings\.notif\.streakReminder'\),\s*description: aT\('settings\.notif\.streakReminderHint'\),", sp), "S11-kanal", HAT)
kural(re.search(r"\{ id: STREAK_D3_KIMLIK, title: dT\('push\.d3\.title'\), body: dT\('push\.d3\.body'\), android \}", sp), "S11-d3-metni", HAT)
for dil in ("en", "tr"):
    j = json.loads(oku(LONCA_DIL.format(dil)) or "{}")
    ist = ios_strings(dil)
    for k in ("orders.closingSoon.title", "orders.closingSoon.body"):
        kural(k in ist and j.get(k) == ist[k], f"S11-{dil}-{k}-iOS", LONCA_DIL.format(dil))
# S12 uzak push ikamesi 0 · açılışta izin isteği 0 (ACILIS listesinde)
kural(not re.search(r"@react-native-firebase/messaging|sendMessage|subscribeToTopic|apiClient", st), "S12-uzak-push-0", STREAK)

if kirmizi:
    print("\n".join(f"   {k}" for k in kirmizi))
    bitir(KIRMIZI, f"{AD}: {len(kirmizi)} kural kırmızı (iOS {IOS_REF})")
bitir(YESIL, f"{AD}: Daily Return hatırlatıcı iOS {IOS_REF} birebir (tek atış · pencere {I_BAS}–{I_SON} · tavan +{I_TAVAN} sa · "
             f"ayar varsayılanı {I_VARSAYILAN}, Android API < {E_API} kapalı (KARAR 86) · izin yalnız anahtar açılınca · {KUTUPHANE} tek kapı) · "
             f"streak {S_SURE} sa + D3 {S_D3_SURE} sa ({S_KIMLIK}, ayrı kimlik; Convergence sözü yalnız sunucudan)")
