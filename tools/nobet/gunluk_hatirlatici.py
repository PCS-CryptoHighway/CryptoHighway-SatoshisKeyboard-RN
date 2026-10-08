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
  H10 dil: bildirim/köprü/ipucu metinleri iOS ebcd7751 ile bayt bayt; kanal
      adı/açıklaması ayar satırının iOS anahtarları; elle metin 0
  H11 uzak push ikamesi 0: zamanlayıcı ve durum FCM'e / sunucuya gitmez
  H12 KARAR 86 (Blok 123): Android API < 33'te (izin kurulumla gelir, oyuncu
      onaylamadı) hatırlatıcı anahtarlarının "hiç yazılmamış" varsayılanı
      KAPALI; API ≥ 33 ve iOS'ta iOS varsayılanı. Eşik `bildirimIzni.ts`in
      izin penceresi eşiğinden okunur; okuma varsayılanı YAZMAZ (kayıtlı değer
      korunur); ayar ekranının ilk çizimi aynı varsayılandan

iOS kaynağı `git -C <SK_DONUS_IOS_KOK|../IOS> show <SK_SAHNE_IOS_REF|ebcd7751>:…`;
okunamazsa ⚪ ölçülemedi.
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, izlenen_dosyalar  # noqa: E402

AD = "gunluk_hatirlatici"
IOS_KOK = os.environ.get("SK_DONUS_IOS_KOK") or os.path.join(os.path.dirname(KOK), "IOS")
IOS_REF = os.environ.get("SK_SAHNE_IOS_REF") or "ebcd7751"
IOS_ZAMANLAYICI = "CryptoHighway/Service/DailyReturnReminderScheduler.swift"
IOS_AYAR = "CryptoHighway/Components/Settings/NotificationsSettingsView.swift"
IOS_KOPRU = "CryptoHighway/Service/LFAStreakReminderScheduler.swift"
IOS_VM = "CryptoHighway/ViewModel/DailyReturnViewModel.swift"
IOS_OTURUM = "CryptoHighway/Service/SessionManager.swift"

PAKET = "package.json"
HAT = "src/sk/ekranlar/gunlukDonus/hatirlatici.ts"
DURUM = "src/store/gunlukDonusStore.ts"
KOKU = "src/sk/ekranlar/gunlukDonus/GunlukDonusKoku.tsx"
AYAR = "src/sk/ekranlar/ayarlar/BildirimAyarlari.tsx"
CIKIS = "src/components/Sheet/LogoutSheet.tsx"
GIRIS = "index.js"
MANIFEST = "android/app/src/main/AndroidManifest.xml"
IZIN = "src/sk/ekranlar/ayarlar/bildirimIzni.ts"
URET = "src/sk/ekranlar/gunlukDonus/dil/uret.mjs"
ACILIS = ["App.tsx", GIRIS, "src/navigations/RootNavigator.tsx", KOKU, DURUM, HAT]

KUTUPHANE = "react-native-notify-kit"
OTEKI = ["@notifee/react-native", "expo-notifications", "react-native-push-notification",
         "@react-native-community/push-notification-ios", "react-native-notifications",
         "@callstack/react-native-local-notifications"]
DIL_ANAHTARLARI = ["push.daily.title", "push.daily.body", "notif.denied.title", "notif.denied.body", "daily.waiting"]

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


def ios_strings(dil):
    m = ios(f"CryptoHighway/Localization/{dil}.lproj/Localizable.strings")
    out = {}
    for a in re.finditer(r'^"((?:[^"\\]|\\.)+)"\s*=\s*"((?:[^"\\]|\\.)*)";', m, re.M):
        out[a.group(1).replace('\\"', '"')] = a.group(2).replace('\\"', '"').replace("\\n", "\n")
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
kural(re.search(r"if \(!v\) \{\s*hatirlaticiIptal\(\);\s*return;\s*\}[\s\S]*?if \(d === 'sorulmadi'\) d = await izinIste\(\)", ad_), "H6-istek-yalniz-acinca", AYAR)

# H7 — ayar satırı
sat = re.search(r'testID="ayar-bildirim-gunluk"[\s\S]{0,400}?/>', ay)
sat = sat.group(0) if sat else ""
kural(sat and "kilitli" not in sat and "durum=" not in sat, "H7-kilit-yok", AYAR)
kural(re.search(r"acik=\{gunlukHatirlatma\}", sat), "H7-acik-durumdan", AYAR)
kural(re.search(r"degisti=\{gunlukHatirlatmaDegisti\}", sat), "H7-degisti", AYAR)
kural(re.search(r"hatirlaticiAyariYaz\(v\)", ad_), "H7-kalici-yaz", AYAR)
kural(re.search(r"if \(d === 'reddedildi'\) \{\s*setAyarUyarisi\(true\);\s*return;\s*\}", ad_), "H7-red-ayarlar-yolu", AYAR)
kural(re.search(r"if \(d === 'izinli'\) useGunlukDonus\.getState\(\)\.hatirlaticiYenidenPlanla\(\);", ad_), "H7-acinca-yeniden-planla", AYAR)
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
kural(len(re.findall(r"if \(type === EventType\.PRESS && bizim\(detail\.notification\)\)", hat)) == 2, "H8-dokunus-press-on-plan-ve-arka-plan", HAT)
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

if kirmizi:
    print("\n".join(f"   {k}" for k in kirmizi))
    bitir(KIRMIZI, f"{AD}: {len(kirmizi)} kural kırmızı (iOS {IOS_REF})")
bitir(YESIL, f"{AD}: Daily Return hatırlatıcı iOS {IOS_REF} birebir (tek atış · pencere {I_BAS}–{I_SON} · tavan +{I_TAVAN} sa · "
             f"ayar varsayılanı {I_VARSAYILAN}, Android API < {E_API} kapalı (KARAR 86) · izin yalnız anahtar açılınca · {KUTUPHANE} tek kapı)")
