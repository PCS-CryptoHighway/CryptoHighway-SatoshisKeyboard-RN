#!/usr/bin/env python3
"""Daily Return hatırlatıcı mutasyon koşusu (RN-hatirlatici, Blok 121; elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI
vermeli — biri yeşil kalırsa mutasyon YAŞADI:
  `nobet` = `tools/nobet/gunluk_hatirlatici.py` (iOS ebcd7751 kaynağı + RN)
  `jest`  = `__tests__/gunluk-donus` + `ayarlar/__tests__/ekranlar.test.tsx`
Dosya her durumda geri yazılır. Gruplar: P pencere/tek atış · I izin · A ayar anahtarı ·
F akış · M manifest · L dil.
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
    ("P10 kesin alarm", HT, "AlarmType.SET_AND_ALLOW_WHILE_IDLE", "AlarmType.SET_EXACT_AND_ALLOW_WHILE_IDLE", NJ),
    ("P11 tetik ham reset (gece)", HT, "        timestamp: teslim,", "        timestamp: hedef,", NJ),
    # ── I: izin ──
    ("I1 zamanlayıcı izin İSTER", HT, "import { izinDurumu } from '../ayarlar/bildirimIzni';", "import { izinIste as izinDurumu } from '../ayarlar/bildirimIzni';", NJ),
    ("I2 ekran açılışında izin istenir", AY, "    hatirlaticiAyariOku().then(v => canli.current && setGunlukHatirlatma(v));\n", "    hatirlaticiAyariOku().then(v => canli.current && setGunlukHatirlatma(v));\n    izinIste();\n", NJ),
    ("I3 izinsizken de kurulur", HT, "  if (izin !== 'izinli') {", "  if (izin === 'reddedildi') {", NJ),
    ("I4 köprü her seferinde", HT, "  if ((await AsyncStorage.getItem(RED_KOPRUSU_ANAHTARI).catch(() => null)) === 'true') return;\n", "", NJ),
    ("I5 anahtar açınca izin sorulmaz", AY, "    if (d === 'sorulmadi') d = await izinIste().catch(() => 'sorulmadi' as IzinDurumu);\n", "", NJ),
    # ── A: ayar anahtarı ──
    ("A1 kapatınca iptal yok", AY, "    if (!v) {\n      hatirlaticiIptal();\n      return;\n    }", "    if (!v) {\n      return;\n    }", NJ),
    ("A2 kapatma kaydedilmez", AY, "    await hatirlaticiAyariYaz(v);\n", "", NJ),
    ("A3 varsayılan kapalı", HT, "export const AYAR_VARSAYILAN = true;", "export const AYAR_VARSAYILAN = false;", NJ),
    ("A4 kur anahtarı yok sayar", HT, "(await hatirlaticiAyariOku()) ? hatirlaticiPlanla(g) : false", "hatirlaticiPlanla(g)", NJ),
    ("A5 açınca yeniden planlamaz", AY, "    if (d === 'izinli') useGunlukDonus.getState().hatirlaticiYenidenPlanla();\n", "", NJ),
    ("A6 red → Ayarlar kartı yok", AY, "    if (d === 'reddedildi') {\n      setAyarUyarisi(true);\n      return;\n    }\n", "", NJ),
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
    ("F11 başkasının bildirimi açar", HT, "    if (type === EventType.PRESS && bizim(detail.notification)) ac();", "    if (type === EventType.PRESS) ac();", NJ),
    ("F12 arka plan kaydı yok", GR, "\nhatirlaticiArkaPlan();\n", "\n", N),
    # ── M: manifest ──
    ("M1 POST_NOTIFICATIONS yok", MF, '    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />\n', "", N),
    ("M2 kesin alarm kaldırılmaz", MF, 'SCHEDULE_EXACT_ALARM" tools:node="remove"', 'SCHEDULE_EXACT_ALARM"', N),
    ("M3 Rahatsız Etmeyin izni kalır", MF, 'ACCESS_NOTIFICATION_POLICY" tools:node="remove"', 'ACCESS_NOTIFICATION_POLICY"', N),
    # ── L: dil ──
    ("L1 başlık elle", HT, "title: dT('push.daily.title'),", "title: 'Your Daily Return is ready',", NJ),
    ("L2 ipucu noktasız", HT, "` ${g.rewardHint}.`", "` ${g.rewardHint}`", NJ),
    ("L3 kanal adı yanlış söz", HT, "name: aT('settings.notif.dailyReturn'),", "name: aT('settings.notif.dailyReturn.sub'),", NJ),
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
