#!/usr/bin/env python3
"""Daily Return hatırlatıcı mutasyon koşusu (RN-hatirlatici, Blok 121; elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI
vermeli — biri yeşil kalırsa mutasyon YAŞADI:
  `nobet` = `tools/nobet/gunluk_hatirlatici.py` (iOS ebcd7751 kaynağı + RN)
  `jest`  = `__tests__/gunluk-donus` + `ayarlar/__tests__/ekranlar.test.tsx`
Dosya her durumda geri yazılır. Gruplar: P pencere/tek atış · I izin · A ayar anahtarı ·
F akış · M manifest · L dil · K KARAR 86 (Blok 123) · S 22 sa streak hatırlatıcısı (Blok 123;
S37–S39 Blok 209: Convergence halk adı tablodan, iOS 163).
Blok 123'te 121 çapalarından beşi yeni biçime çevrildi (P10 I3 A5 A6 F11; davranış aynı).
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()

HT = "src/sk/ekranlar/gunlukDonus/hatirlatici.ts"
DR = "src/store/gunlukDonusStore.ts"
AY = "src/sk/ekranlar/ayarlar/BildirimAyarlari.tsx"
CK = "src/components/Sheet/LogoutSheet.tsx"
KO = "src/sk/ekranlar/gunlukDonus/GunlukDonusKoku.tsx"
GR = "index.js"
MF = "android/app/src/main/AndroidManifest.xml"
ST = "src/components/LFA/streakHatirlatici.tsx"
LK = "src/components/LFA/LfaSoketKoprusu.tsx"
HS = "src/sk/ekranlar/lonca/orders/hesap.ts"
KN = "src/navigations/RootNavigator.tsx"
DT = "src/sk/ekranlar/gunlukDonus/dil/tr.json"
LT = "src/sk/ekranlar/lonca/dil/tr.json"

TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "nobet": ["python3", "tools/nobet/gunluk_hatirlatici.py"],
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "__tests__/gunluk-donus", "src/sk/ekranlar/ayarlar/__tests__/ekranlar.test.tsx"],
}
NJ = ["nobet", "jest"]
N = ["nobet"]
J = ["jest"]

M = [
    # (ad, dosya, eski, yeni, denetçiler)
    # ── P: pencere + tek atış ──
    ("P1 pencere 09:00'da açılır", HT, "export const PENCERE_BAS = 10;", "export const PENCERE_BAS = 9;", NJ),
    ("P2 pencere 22:00'ye uzar", HT, "export const PENCERE_SON = 21;", "export const PENCERE_SON = 22;", NJ),
    ("P3 pencere sınırı 21:00 dahil", HT, "saat < PENCERE_SON) return reset;", "saat <= PENCERE_SON) return reset;", NJ),
    ("P4 sonraki gün kayması düşer", HT, "  if (on.getTime() <= reset) on.setDate(on.getDate() + 1);\n", "", NJ),
    ("P5 tavan 24 sa", HT, "export const TAVAN_MS = 20 * 3600 * 1000;", "export const TAVAN_MS = 24 * 3600 * 1000;", NJ),
    ("P6 tavan düşer", HT, "return Math.min(on.getTime(), reset + TAVAN_MS);", "return on.getTime();", N),
    ("P7 eşik 0", HT, "if (teslim - simdi <= ESIK_MS) return false;", "if (teslim - simdi <= 0) return false;", NJ),
    ("P8 eskisi silinmez", HT, "    await notifee.cancelTriggerNotification(HATIRLATICI_KIMLIK);\n    const kanal", "    const kanal", NJ),
    ("P9 her kurulum yeni kimlik", HT, "        id: HATIRLATICI_KIMLIK,\n", "        id: `${HATIRLATICI_KIMLIK}.${teslim}`,\n", NJ),
    ("P10 kesin alarm", HT, "alarmManager: { type: AlarmType.SET_AND_ALLOW_WHILE_IDLE }", "alarmManager: { type: AlarmType.SET_EXACT_AND_ALLOW_WHILE_IDLE }", NJ),
    ("P11 tetik ham reset (gece)", HT, "        timestamp: teslim,", "        timestamp: hedef,", NJ),
    # ── I: izin ──
    ("I1 zamanlayıcı izin İSTER", HT, "import { izinDurumu } from '../ayarlar/bildirimIzni';", "import { izinIste as izinDurumu } from '../ayarlar/bildirimIzni';", NJ),
    ("I2 ekran açılışında izin istenir", AY, "    hatirlaticiAyariOku().then(v => canli.current && setGunlukHatirlatma(v));\n", "    hatirlaticiAyariOku().then(v => canli.current && setGunlukHatirlatma(v));\n    izinIste();\n", NJ),
    ("I3 izinsizken de kurulur", HT, "  if (teslim - simdi <= ESIK_MS) return false;\n  const izin = await izinDurumu().catch(() => 'sorulmadi' as const);\n  if (izin !== 'izinli') {", "  if (teslim - simdi <= ESIK_MS) return false;\n  const izin = await izinDurumu().catch(() => 'sorulmadi' as const);\n  if (izin === 'reddedildi') {", NJ),
    ("I4 köprü her seferinde", HT, "  if ((await AsyncStorage.getItem(RED_KOPRUSU_ANAHTARI).catch(() => null)) === 'true') return;\n", "", NJ),
    ("I5 anahtar açınca izin sorulmaz", AY, "    if (d === 'sorulmadi') d = await izinIste().catch(() => 'sorulmadi' as IzinDurumu);\n", "", NJ),
    # ── A: ayar anahtarı ──
    ("A1 kapatınca iptal yok", AY, "    if (!v) {\n      hatirlaticiIptal();\n      return;\n    }", "    if (!v) {\n      return;\n    }", NJ),
    ("A2 kapatma kaydedilmez", AY, "    await hatirlaticiAyariYaz(v);\n", "", NJ),
    ("A3 varsayılan kapalı", HT, "export const AYAR_VARSAYILAN = true;", "export const AYAR_VARSAYILAN = false;", NJ),
    ("A4 kur anahtarı yok sayar", HT, "(await hatirlaticiAyariOku()) ? hatirlaticiPlanla(g) : false", "hatirlaticiPlanla(g)", NJ),
    ("A5 açınca yeniden planlamaz", AY, "    if ((await hatirlaticiIzni()) === 'izinli') useGunlukDonus.getState().hatirlaticiYenidenPlanla();\n", "    await hatirlaticiIzni();\n", NJ),
    ("A6 red → Ayarlar kartı yok", AY, "    if (d === 'reddedildi') setAyarUyarisi(true);\n", "", NJ),
    ("A7 satır yeniden kilitli", AY, "            degisti={gunlukHatirlatmaDegisti}\n", "            degisti={gunlukHatirlatmaDegisti}\n            kilitli\n", NJ),
    # ── F: akış ──
    ("F1 claim kurmaz", DR, "      hatirlaticiKur({\n        nextClaimAt: r.veri.nextClaimAt,", "      void ({\n        nextClaimAt: r.veri.nextClaimAt,", NJ),
    ("F2 alreadyClaimed de kurar", DR, "      fx.eylem('step', 'light');\n", "      fx.eylem('step', 'light');\n      hatirlaticiKur({ nextClaimAt: r.veri.nextClaimAt, streakCurrent: 0, nextCycleDay: r.veri.nextCycleDay });\n", NJ),
    ("F3 açılışta yeniden planlamaz", DR, "      get().hatirlaticiYenidenPlanla();\n    }\n    // BİRİKİM", "    }\n    // BİRİKİM", NJ),
    ("F4 her okumada yeniden planlar", DR, "      acilisPlani = true;\n", "", NJ),
    ("F5 alınmamış günde kurar", HT, "if (!home?.today?.claimed || !home.today.nextClaimAt", "if (!home?.today || !home.today.nextClaimAt", NJ),
    ("F6 döngü günü +1 düşer", HT, "% (home.track?.length ?? 28)) + 1;", "% (home.track?.length ?? 28));", NJ),
    ("F7 altın 0 ipucu basar", HT, "return e && e.gold > 0 ? dTf", "return e ? dTf", NJ),
    ("F8 çıkışta iptal yok", CK, "      hatirlaticiIptal();\n      await signOut(getAuth());", "      await signOut(getAuth());", N),
    ("F9 hesap silmede iptal yok", CK, "            hatirlaticiIptal();\n            setAuthenticated(false);", "            setAuthenticated(false);", N),
    ("F10 dokunuş sahne açmaz", KO, "() => useGunlukDonus.getState().sunumIste('notif')", "() => undefined", N),
    ("F11 başkasının bildirimi açar", HT, "    if (type === EventType.PRESS && derinBag(detail.notification) === bag) ac();", "    if (type === EventType.PRESS) ac();", NJ),
    ("F12 arka plan kaydı yok", GR, "\nhatirlaticiArkaPlan();\n", "\n", N),
    # ── M: manifest ──
    ("M1 POST_NOTIFICATIONS yok", MF, '    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />\n', "", N),
    ("M2 kesin alarm kaldırılmaz", MF, 'SCHEDULE_EXACT_ALARM" tools:node="remove"', 'SCHEDULE_EXACT_ALARM"', N),
    ("M3 Rahatsız Etmeyin izni kalır", MF, 'ACCESS_NOTIFICATION_POLICY" tools:node="remove"', 'ACCESS_NOTIFICATION_POLICY"', N),
    # ── L: dil ──
    ("L1 başlık elle", HT, "title: dT('push.daily.title'),", "title: 'Your Daily Return is ready',", NJ),
    ("L2 ipucu noktasız", HT, "` ${g.rewardHint}.`", "` ${g.rewardHint}`", NJ),
    ("L3 kanal adı yanlış söz", HT, "name: aT('settings.notif.dailyReturn'),", "name: aT('settings.notif.dailyReturn.sub'),", NJ),
    # ── K: KARAR 86 (Android ≤ 12 varsayılan kapalı) ──
    ("K1 eşik 31", HT, "export const IZIN_PENCERESI_API = 33;", "export const IZIN_PENCERESI_API = 31;", NJ),
    ("K2 eşik dahil (API 33 de kapalı)", HT, "Number(Platform.Version) < IZIN_PENCERESI_API", "Number(Platform.Version) <= IZIN_PENCERESI_API", NJ),
    ("K3 varsayılan platformu yok sayar", HT, "(izinKurulumla() ? false : ios)", "(ios)", NJ),
    ("K4 okuma varsayılanı yazar", HT, "  return v === null ? varsayilanAyar(AYAR_VARSAYILAN) : v === 'true';", "  if (v === null) await AsyncStorage.setItem(AYAR_ANAHTARI, String(varsayilanAyar(AYAR_VARSAYILAN)));\n  return v === null ? varsayilanAyar(AYAR_VARSAYILAN) : v === 'true';", NJ),
    ("K5 ekran ilk çizim hep açık", AY, "useState(() => varsayilanAyar(AYAR_VARSAYILAN));", "useState(true);", N),
    ("K6 streak okuması KARAR 86'yı atlar", HT, "return v === null ? varsayilanAyar(STREAK_AYAR_VARSAYILAN) : v === 'true';", "return v === null ? STREAK_AYAR_VARSAYILAN : v === 'true';", NJ),
    # ── S: 22 sa streak hatırlatıcısı ──
    ("S1 kimlik Daily Return'le aynı", HT, "export const STREAK_KIMLIK = 'lfa.streak.reminder';", "export const STREAK_KIMLIK = 'dailyreturn.reset.reminder';", NJ),
    ("S2 süre 24 sa", HT, "export const STREAK_SURE_MS = 22 * 3600 * 1000;", "export const STREAK_SURE_MS = 24 * 3600 * 1000;", NJ),
    ("S3 D3 48 sa", HT, "export const STREAK_D3_MS = 72 * 3600 * 1000;", "export const STREAK_D3_MS = 48 * 3600 * 1000;", NJ),
    ("S4 60 sn alt sınırı yok", HT, "simdi + Math.max(sureMs, ESIK_MS)", "simdi + sureMs", NJ),
    ("S5 eski slotlar silinmez", HT, "    await notifee.cancelTriggerNotifications([STREAK_KIMLIK, STREAK_D3_KIMLIK]);\n    const kanal", "    const kanal", NJ),
    ("S6 D3 Convergence'ta da kurulur", HT, "    if (!ozel) {\n      await notifee.createTriggerNotification(", "    if (ozel || !ozel) {\n      await notifee.createTriggerNotification(", NJ),
    ("S7 D3 derin bağ taşır", HT, "{ id: STREAK_D3_KIMLIK, title: dT('push.d3.title'), body: dT('push.d3.body'), android }", "{ id: STREAK_D3_KIMLIK, title: dT('push.d3.title'), body: dT('push.d3.body'), data: { deeplink: STREAK_DERIN_BAG }, android }", NJ),
    ("S8 izinsizken de kurar", HT, "ozel?: StreakMetni, simdi: number = Date.now()): Promise<boolean> => {\n  const izin = await izinDurumu().catch(() => 'sorulmadi' as const);\n  if (izin !== 'izinli') {", "ozel?: StreakMetni, simdi: number = Date.now()): Promise<boolean> => {\n  const izin = await izinDurumu().catch(() => 'sorulmadi' as const);\n  if (izin === 'reddedildi') {", NJ),
    ("S9 iptal Daily Return'ü de siler", HT, "export const streakIptal = () => notifee.cancelTriggerNotifications([STREAK_KIMLIK, STREAK_D3_KIMLIK])", "export const streakIptal = () => notifee.cancelTriggerNotifications([STREAK_KIMLIK, STREAK_D3_KIMLIK, HATIRLATICI_KIMLIK])", NJ),
    ("S10 seri 0'da da tetikler", ST, "if (!seri || seri <= 0) return;", "if (seri === undefined) return;", NJ),
    ("S11 tetik anahtarı yok sayar", ST, "if (await streakAyariOku()) await streakPlanla(STREAK_SURE_MS", "if (seri > 0) await streakPlanla(STREAK_SURE_MS", NJ),
    ("S12 anahtar kapalıyken son zincir yazılmaz", ST, "  await AsyncStorage.multiSet([\n    [SON_ZINCIR_ANAHTARI", "  if (await streakAyariOku()) await AsyncStorage.multiSet([\n    [SON_ZINCIR_ANAHTARI", NJ),
    ("S13 açınca kalan değil 22 sa", ST, "return streakPlanla(kalan, convergence(kalan, simdi), simdi);", "return streakPlanla(STREAK_SURE_MS, convergence(kalan, simdi), simdi);", NJ),
    ("S14 kalan eşiği 0", ST, "if (kalan <= ESIK_MS) return false;", "if (kalan <= 0) return false;", NJ),
    ("S15 açılış bekleyeni yok sayar", ST, " || (await streakBekliyor())", "", NJ),
    ("S16 açılış anahtarı yok sayar", ST, "if (!(await streakAyariOku()) || (await streakBekliyor())) return false;", "if (await streakBekliyor()) return false;", NJ),
    ("S17 Convergence 24 sa tavanı yok", HS, "if (onde <= 0 || onde > 24 * 3600 * 1000) return null;", "if (onde <= 0) return null;", NJ),
    ("S18 Convergence kesimden sonra da", HS, "if (onde <= 0 || onde > 24 * 3600 * 1000) return null;", "if (onde > 24 * 3600 * 1000) return null;", NJ),
    ("S19 yakın yarış şartı yok", HS, "  if (!yakinYaris(s.orders, s.me.order)) return null;\n", "", NJ),
    ("S20 tanınmayan Order 'the Nameless'", HS, "    default:\n      return lonca('purchase.orders.people.none');", "    default:\n      return lonca('orderhub.people.none');", NJ),
    ("S21 Convergence önbelleği okunmaz", ST, "kapanisHatirlatmasi(queryClient.getQueryData<OrderStandings>(ORDERS_ANAHTAR.standings), sureMs, simdi)", "kapanisHatirlatmasi(undefined, sureMs, simdi)", NJ),
    ("S22 Omegatsu sonucu tetiklemez", LK, "            streakZinciri(sonuc.currentStreak);\n", "", N),
    ("S23 ayar satırı yeniden kilitli", AY, "            degisti={streakHatirlatmaDegisti}\n", "            degisti={streakHatirlatmaDegisti}\n            kilitli\n", NJ),
    ("S24 kapatınca iptal yok", AY, "    if (!v) {\n      streakIptal();\n      return;\n    }", "    if (!v) {\n      return;\n    }", NJ),
    ("S25 açınca izin yolu atlanır", AY, "    if ((await hatirlaticiIzni()) === 'izinli') streakKalanSureyleKur();", "    streakKalanSureyleKur();", NJ),
    ("S26 ikinci izin yolu", AY, "    if ((await hatirlaticiIzni()) === 'izinli') streakKalanSureyleKur();", "    if ((await izinIste()) === 'izinli') streakKalanSureyleKur();", NJ),
    ("S27 çıkışta streak iptal yok", CK, "      streakIptal();\n      hatirlaticiIptal();\n      await signOut", "      hatirlaticiIptal();\n      await signOut", N),
    ("S28 silmede streak iptal yok", CK, "            streakIptal();\n            hatirlaticiIptal();\n            setAuthenticated(false);", "            hatirlaticiIptal();\n            setAuthenticated(false);", N),
    ("S29 dokunuş LFA'ya inmez", ST, "('LFA')), [navigation]);", "('Activity')), [navigation]);", N),
    ("S30 kök takılmaz", KN, "      {isAuthenticated && !isAdminMode && <StreakHatirlaticiKoku />}\n", "", N),
    ("S31 soğuk açılış her abonede yeniden okunur", HT, "  if (!ilkBildirim) ilkBildirim = notifee", "  ilkBildirim = notifee", NJ),
    ("S32 soğuk açılış her bağlanışta yeniden teslim", HT, "    if (b === bag && !teslimEdilen.has(bag)) {", "    if (b === bag) {", NJ),
    ("S33 arka plan derin bağ ayırmaz", HT, "if (type === EventType.PRESS && b) dinleyiciler.get(b)?.();", "if (type === EventType.PRESS) dinleyiciler.forEach(f => f());", NJ),
    ("S34 kanal Daily Return'le aynı", HT, "export const STREAK_KANAL_KIMLIK = 'lfa.streak';", "export const STREAK_KANAL_KIMLIK = 'dailyreturn.reset';", NJ),
    ("S35 başlık elle", HT, "title: ozel?.title ?? dT('push.streakRisk.title'),", "title: ozel?.title ?? 'Your streak is at risk',", NJ),
    ("S36 TR D3 metni iOS'tan sapar", DT, '"push.d3.title": "Dōjō yerini tutuyor"', '"push.d3.title": "Dōjō yerini tutar"', NJ),
    # ── Blok 209: halk adı tablodan (iOS 163) ──
    ("S37 halk adı yine kimlik.halk (TR'de EN 'the')", HS, "      return lonca('purchase.orders.people.tempest');", "      return halk(order);", NJ),
    ("S38 halk adı elle EN", HS, "      return lonca('purchase.orders.people.bushido');", "      return 'the Still Hand';", N),
    ("S39 TR tanınmayan Order tablosu iOS'tan sapar", LT, "\"purchase.orders.people.none\": \"Order'ın\"", "\"purchase.orders.people.none\": \"Order'in\"", NJ),
]


def kos(komut):
    return subprocess.run(komut, cwd=KOK, capture_output=True, text=True).returncode


def main():
    secim = sys.argv[1:]
    liste = [m for m in M if not secim or any(m[0].split()[0] == s for s in secim)]
    olen = gecersiz = 0
    for ad, yol, eski, yeni, denetciler in liste:
        p = os.path.join(KOK, yol)
        with open(p, encoding="utf-8") as f:
            asil = f.read()
        if asil.count(eski) != 1:
            print(f"{ad}: ÇAPA YOK ({asil.count(eski)} eşleşme) — sayılmadı", flush=True)
            gecersiz += 1
            continue
        sonuc = {}
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil.replace(eski, yeni, 1))
            derlendi = kos(TSC) == 0
            if derlendi:
                for d in denetciler:
                    sonuc[d] = kos(DENETCI[d])
        finally:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil)
        if not derlendi:
            print(f"{ad}: GEÇERSİZ (tsc derlemedi)", flush=True)
            gecersiz += 1
            continue
        yasayan = [d for d, k in sonuc.items() if k == 0]
        if yasayan:
            print(f"{ad}: YAŞADI ({', '.join(yasayan)} yeşil)", flush=True)
        else:
            olen += 1
            print(f"{ad}: öldü ({', '.join(f'{d}={k}' for d, k in sonuc.items())})", flush=True)
    print(f"\nTUTTU {olen}/{len(liste)} · geçersiz {gecersiz}")
    temiz = subprocess.run(["git", "status", "--porcelain", "--", "src", "index.js", "android"], cwd=KOK, capture_output=True, text=True).stdout.strip()
    print("ağaç: temiz" if not temiz else f"ağaç KİRLİ:\n{temiz}")
    sys.exit(0 if olen == len(liste) and not temiz else 1)


if __name__ == "__main__":
    main()
