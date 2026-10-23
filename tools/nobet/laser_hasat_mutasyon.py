#!/usr/bin/env python3
"""LFA Laser hasat katmanı — mutasyon koşusu (RN Blok 340 · KARAR 112; elle koşulur, nöbet değil).
Her mutasyon bir ya da birkaç çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant GEÇERSİZ sayılır.
Derlenenlerde listelenen HER denetçi KIRMIZI vermeli — biri yeşil kalırsa mutasyon YAŞADI. C* kontrolleri
eşdeğerdir: hepsi YEŞİL kalmalı. Dosyalar her durumda geri yazılır; koşu sürerken bu dosyalar düzenlenmez.
  `nobet` = `tools/nobet/laser_hasat.py` (iOS kökü filo env'i) · `jest` = `src/services/tycoon/__tests__`
Ölçüm dışı: Server `v3-tycoon` (Server deposu, dokunulmaz).
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
SRV = "src/services/tycoon/tycoon.service.ts"
HOK = "src/hook/tycoon/tycoon.hook.ts"
KRT = "src/components/LFAGame/LaserYieldCard.tsx"
EKR = "src/screens/LFALaserScreen/index.tsx"
LE = "src/localization/locales/en.json"
LT = "src/localization/locales/tr.json"
DEF = "tools/i18n/onaysiz_tr.txt"
NOB = "tools/nobet/laser_hasat.py"
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "nobet": ["python3", "tools/nobet/laser_hasat.py"],
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "src/services/tycoon/__tests__"],
}
NJ = ("nobet", "jest")
N = ("nobet",)
J = ("jest",)
M = [
    ("M1 tavan satırı sabit 12 saat", [(KRT, "saatMetni(t, veri.maxHours, dil, 0)", "saatMetni(t, 12, dil, 0)")], N),
    ("M2 oran sabit 1500000 P1X", [(KRT, "p1xMetni(veri.ratePerHour, dil)", "p1xMetni(1500000, dil)")], N),
    ("M3 okunamadı = boş (bozuk gövde tamam sayılır)", [
        (SRV, "  return veri === undefined ? { tur: 'hata', hata: { mesaj: 'decode' } } : { tur: 'tamam', veri };",
         "  return { tur: 'tamam', veri: (veri ?? yanit.data) as T };")], J),
    ("M4 OFFLINE rozeti başlığa döner", [(KRT, "{tT('sk.rozet.cevrimdisi')}", "{t('lfa.laser.yield.title')}")], NJ),
    ("M5 kart yerel oyunu (LFA3Store) okur", [
        (KRT, "import { tT } from '../../sk/terminal/dil';\n",
         "import { tT } from '../../sk/terminal/dil';\nimport { useLFAGameStore } from '../../store/LFA/LFA3Store';\n"),
        (KRT, "  const dil = seciliParaDili();\n", "  const dil = seciliParaDili();\n  const yerel = useLFAGameStore(st => st.combo);\n"),
        (KRT, "{onizleme.isLoading ? <ActivityIndicator", "{cevrimdisi ? <Text style={s.tutar}>{yerel}</Text> : null}\n      {onizleme.isLoading ? <ActivityIndicator")], N),
    ("M6 hasat sesi claimed dalının dışına çıkar", [
        (HOK, "      if (sonuc.tur === 'tamam' && sonuc.veri.claimed) {\n        fx.eylem('harvest', 'success');\n",
         "      fx.eylem('harvest', 'success');\n      if (sonuc.tur === 'tamam' && sonuc.veri.claimed) {\n")], NJ),
    ("M7 claim sonrası cüzdan tazelenmez", [(HOK, "        queryClient.invalidateQueries({ queryKey: ['wallet'] });\n", "")], NJ),
    ("M8 canClaim false iken Topla çizilir (duvar düşer)", [(KRT, "{veri && !veri.canClaim ? (", "{veri && veri.pendingAmount.length < 0 ? (")], J),
    ("M9 403 hasat cevabı bağlama sayfasını açmaz", [
        (KRT, "        if (hesapBaglamaGerekli(r.hata)) {\n          setBaglaAcik(true);",
         "        if (hesapBaglamaGerekli(r.hata)) {\n          setHataSatiri(null);")], NJ),
    ("M10 kart oyun alanından sonra", [
        (EKR, "          <LaserYieldCard />\n", ""),
        (EKR, "          {/* Control Deck */}", "          <LaserYieldCard />\n          {/* Control Deck */}")], N),
    ("M11 EN düğme sözü iOS'tan sapar", [(LE, "\"claim\": \"CLAIM LASER YIELD\"", "\"claim\": \"COLLECT LASER YIELD\"")], NJ),
    ("M12 EN goalBody 'yalnız LFA Ultimate' iddiasına döner", [
        (LE, "virtual $ comes only from the server: LFA Ultimate and the Laser Yield card above.",
         "virtual $ comes only from LFA Ultimate, paid by the server.")], N),
    # Onay 51: başlık defterden çıktı → M13 artık yalnız ONAY_340 çivisi yakalar.
    ("M13 TR başlık onaylı metinden sapar (ONAY_340)", [(LT, "\"title\": \"Laser Verimi\"", "\"title\": \"Lazer Verimi\"")], N),
    ("M14 TR tavan satırına rakam yazılır", [(LT, "{{hours}} saatte dolmayı bırakır.", "12 saatte dolmayı bırakır.")], N),
    ("M15 önizleme ucu yolu kayar", [(SRV, "apiClient.get('/v3/tycoon/overload/preview')", "apiClient.get('/v3/tycoon/overload/previews')")], NJ),
    # Onay 53 (DENETIM-TR-ONAY-53-2026-10-15): defter boş → M16–M18 tablo + ONAY_340 çivisi birlikte değişir → yalnız N6 yakalar.
    ("M16 TR offlineBody «offline»a döner (tablo + çivi)", [
        (LT, "En fazla 8 saat çevrimdışı kazanç birikir.", "En fazla 8 saat offline kazanç birikir."),
        (NOB, "En fazla 8 saat çevrimdışı kazanç birikir.", "En fazla 8 saat offline kazanç birikir.")], N),
    ("M17 TR offlineTitle «Offline Kazanç»a döner (tablo + çivi)", [
        (LT, "\"offlineTitle\": \"💾 Çevrimdışı Kazanç\"", "\"offlineTitle\": \"💾 Offline Kazanç\""),
        (NOB, "\"💾 Çevrimdışı Kazanç\"", "\"💾 Offline Kazanç\"")], N),
    ("M18 TR storeBody «eşyalar korunur» döner (tablo + çivi)", [
        (LT, "kombo ve lazerler korunur. Eşyaların sunucudaki LFA yuvalarındadır. Oyun",
         "kombo, lazerler ve eşyalar korunur. Oyun"),
        (NOB, "kombo ve lazerler korunur. Eşyaların sunucudaki LFA yuvalarındadır. Oyun",
         "kombo, lazerler ve eşyalar korunur. Oyun")], N),
    ("M19 EN storeBody 'items are kept' döner", [
        (LE, "your combo and lasers are kept even if the app is closed. Your items live in your LFA slots on the server. The game",
         "your combo, lasers and items are kept even if the app is closed. The game")], N),
    ("M20 TR onaylı statusReady sapar (yalnız ONAY_340 çivisi)", [
        (LT, "Sen yokken lazerin biriktirdiğini toplamak için dokun.", "Sen yokken lazerin biriktirdiğini toplamak için bas.")], N),
    # RN 402 DEVIR_402: loadoutBody ONAY_340'tan soz_402'ye geçti → M21 aynı yasayı başka onaylı satırda dener.
    ("M21 TR onaylı statusNone sapar (ONAY_340 çivisi)", [
        (LT, "Bekleyen bir şey yok. Lazer sen yokken dolar.", "Bekleyen bir şey yok. Lazer sen yokken birikir.")], N),
    ("M22 onaylı offlineTitle satırı deftere geri yazılır (onay 53 ters kural)", [
        (DEF, "# Defter 338 + 340 0 satır. Onay 53 sonrası defter boş: 0 veri satırı.\n",
         "# Defter 338 + 340 0 satır. Onay 53 sonrası defter boş: 0 veri satırı.\nlfa.laser.info.offlineTitle\t\"💾 Çevrimdışı Kazanç\"\n")], N),
    ("C1 kontrol: kart yorum satırı değişir (eşdeğer)", [(KRT, " * oran satırı + hasat kartı", " *  oran satırı + hasat kartı")], None),
]


def oku(p):
    with open(os.path.join(KOK, p), encoding="utf-8") as f:
        return f.read()


def yaz(p, s):
    with open(os.path.join(KOK, p), "w", encoding="utf-8") as f:
        f.write(s)


def kos(cmd):
    return subprocess.run(cmd, cwd=KOK, capture_output=True, text=True).returncode


def main():
    print("taban:", {k: kos(v) for k, v in DENETCI.items()}, "tsc", kos(TSC))
    oldu = yasadi = gecersiz = kontrol_kirmizi = 0
    for ad, degisiklikler, denetciler in M:
        dosyalar = sorted({d for d, _, _ in degisiklikler})
        orijinal = {d: oku(d) for d in dosyalar}
        yeni = dict(orijinal)
        capa_yok = False
        for d, eski, ye in degisiklikler:
            if eski not in yeni[d]:
                print(f"?? {ad}: çapa bulunamadı ({d})")
                capa_yok = True
                break
            yeni[d] = yeni[d].replace(eski, ye, 1)
        if capa_yok:
            gecersiz += 1
            continue
        for d in dosyalar:
            yaz(d, yeni[d])
        try:
            if kos(TSC) != 0:
                print(f"-- {ad}: derlenmedi → GEÇERSİZ")
                gecersiz += 1
                continue
            sonuc = {k: kos(DENETCI[k]) for k in (denetciler or DENETCI.keys())}
            if not denetciler:
                if all(v == 0 for v in sonuc.values()):
                    print(f"ok {ad}: yeşil kaldı {sonuc}")
                else:
                    print(f"!! {ad}: KONTROL KIRMIZI {sonuc}")
                    kontrol_kirmizi += 1
                continue
            if all(v != 0 for v in sonuc.values()):
                print(f"++ {ad}: öldü {sonuc}")
                oldu += 1
            else:
                print(f"!! {ad}: YAŞADI {sonuc}")
                yasadi += 1
        finally:
            for d in dosyalar:
                yaz(d, orijinal[d])
    print("geri alma tabanı:", {k: kos(v) for k, v in DENETCI.items()})
    print(f"SONUÇ: öldü {oldu} · yaşadı {yasadi} · geçersiz {gecersiz} · kontrol kırmızı {kontrol_kirmizi}")
    sys.exit(0 if yasadi == 0 and gecersiz == 0 and kontrol_kirmizi == 0 else 1)


if __name__ == "__main__":
    main()
