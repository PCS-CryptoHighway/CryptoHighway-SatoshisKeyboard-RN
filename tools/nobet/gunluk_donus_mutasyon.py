#!/usr/bin/env python3
"""Daily Return (a) mutasyon koşusu (RN-gunluk-donus, Blok 100; elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI
vermeli — biri yeşil kalırsa mutasyon YAŞADI:
  `nobet` = `tools/nobet/gunluk_donus.py` (iOS 4189979e kaynağı + RN)
  `duvar` = `tools/nobet/odul_duvari.py` (R6 Daily Return duvarı)
  `jest`  = `__tests__/gunluk-donus`
Dosya her durumda geri yazılır.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()

SV = "src/services/gunlukDonus/gunlukDonus.service.ts"
DR = "src/store/gunlukDonusStore.ts"
KR = "src/screens/ActivityScreen/components/GunlukDonusKarti/index.tsx"
SH = "src/sk/ekranlar/gunlukDonus/GunlukDonusSahnesi.tsx"
AC = "src/screens/ActivityScreen/index.tsx"
TR = "src/sk/ekranlar/gunlukDonus/dil/tr.json"
DUVAR = '<SkOdulDuvari kaynak="daily_return" ac={hesapBaglaAc} />'

TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "nobet": ["python3", "tools/nobet/gunluk_donus.py"],
    "duvar": ["python3", "tools/nobet/odul_duvari.py"],
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "__tests__/gunluk-donus"],
}

M = [
    # (ad, dosya, eski, yeni, denetçiler)
    # ── servis + DTO ──
    ("G1 home ucu kayar", SV, "apiClient.get('/daily-return/home')", "apiClient.get('/daily-return/homes')", ["nobet", "duvar", "jest"]),
    ("G2 claim'e gövde gider", SV, "apiClient.post('/daily-return/claim')", "apiClient.post('/daily-return/claim', {})", ["nobet", "jest"]),
    ("G3 tip yanlışında yanıt düşmez", SV, "const rewardEligible = ops(v.rewardEligible, mantik);", "const rewardEligible = ops(v.rewardEligible, mantik) ?? undefined;", ["jest"]),
    ("G4 bozuk today sessizce atılır", SV, "if (today === null || streak === null || track === null) return undefined;", "if (streak === null || track === null) return undefined;", ["jest"]),
    ("G5 toplanabilir kapıyı yok sayar", SV, "b?.claimable === true && b.rewardEligible !== false;", "b?.claimable === true;", ["nobet", "jest"]),
    ("G6 bağlama eski sunucuda da", SV, "b?.claimable === true && b.rewardEligible === false;", "b?.claimable === true && b.rewardEligible !== true;", ["nobet", "jest"]),
    # ── durum ──
    ("G7 claim kapısı düşer", DR, "if (get().tahsilEdiliyor || !donusToplanabilir(get().home?.today)) return;", "if (get().tahsilEdiliyor) return;", ["nobet", "jest"]),
    ("G8 403 bağlama sheet'i açmaz", DR, "'ACCOUNT_LINK_REQUIRED') set({ hesapBaglaAcik: true });", "'ACCOUNT_LINK_REQUIRED') set({});", ["nobet", "jest"]),
    ("G9 hata hissi düşer", DR, "      fx.eylem('error', 'uyari');\n", "", ["nobet", "jest"]),
    ("G10 alındı hissi düşer", DR, "  fx.eylem('win', 'success');\n  if (!milestone) return;", "  if (!milestone) return;", ["nobet", "jest"]),
    ("G11 28 primal kademesi düşer", DR, "      setTimeout(() => fx.eylem('equipPrimal', 'heavy'), 200);\n", "", ["nobet", "jest"]),
    ("G12 7/14 medium → light", DR, "fx.eylem('equipParagon', 'medium')", "fx.eylem('equipParagon', 'light')", ["nobet", "jest"]),
    ("G13 zaten alındı hata gibi", DR, "      fx.eylem('step', 'light');\n", "      fx.eylem('error', 'uyari');\n", ["nobet", "jest"]),
    ("G14 okuma hatası evi ezer", DR, "if (r.tur === 'tamam') set({ home: r.veri });", "set({ home: r.tur === 'tamam' ? r.veri : undefined });", ["nobet", "jest"]),
    ("G15 tahsil evi güncellemez", DR, "      claimable: false,\n      claimed: true,", "      claimable: true,\n      claimed: false,", ["jest"]),
    ("G16 sunum available'ı yok sayar", DR, "if (!home?.available || get().sahneAcik) return;", "if (get().sahneAcik) return;", ["jest"]),
    ("G17 kapanış cüzdanı tazelemez", DR, "  queryClient.invalidateQueries({ queryKey: ['wallet'] });\n  queryClient.invalidateQueries({ queryKey: ['user-items'] });\n", "", ["jest"]),
    ("G18 açılış hissi düşer", DR, "    fx.eylem('login', 'light');\n", "", ["nobet", "jest"]),
    # ── kart ──
    ("G19 kart kapısı available'ı yok sayar", KR, "const bugun = home?.available === true ? home.today : undefined;", "const bugun = home?.today;", ["nobet", "jest"]),
    ("G20 duvar metni yerine hazır sözü", KR, "donusBaglamaGerekli(bugun)\n                ? tT('sk.terminal.hata.hesapBagla')\n                : ", "", ["nobet", "jest"]),
    ("G21 sağ duvar ikonu düşer", KR, 'donusBaglamaGerekli(bugun) ? (\n            <SezonIkon ad="person.crop.circle.badge.exclamationmark" boy={17} renk={amber} />\n          ) : ', "", ["nobet", "jest"]),
    ("G22 kart dokunuşu hissiz", KR, "            his('light');\n            sunumIste('activity_card');", "            sunumIste('activity_card');", ["nobet", "jest"]),
    ("G23 yarın döngüyü sarmaz", KR, "(bugun.cycleDay % track.length) + 1", "bugun.cycleDay + 1", ["nobet"]),
    ("G24 çerçeve hep 0.4", KR, "donusToplanabilir(bugun) ? 0.4 : 0.15", "0.4", ["nobet"]),
    ("G25 hâlâ senin satırı düşer", KR, "{dTf('activity.dailyReturn.dayYours', bugun.cycleDay)}", "{''}", ["nobet", "jest"]),
    ("G26 Activity kartı çizmez", AC, "        <GunlukDonusKarti />\n", "", ["nobet"]),
    # ── sahne CTA + duvar ──
    ("G27 CLAIM yerine duvar dalı düşer", SH, "            ) : donusBaglamaGerekli(bugun) ? (\n              " + DUVAR + "\n", "", ["nobet", "duvar", "jest"]),
    ("G28 duvar kaynağı yanlış", SH, DUVAR, DUVAR.replace('daily_return', 'daily_challenge'), ["nobet", "duvar", "jest"]),
    ("G29 bağlanınca ev okunmaz", SH, "          fetch().catch(() => undefined);\n", "", ["nobet", "duvar", "jest"]),
    ("G30 Tekrar Dene düşer", SH, "{dT('daily.tryAgain')}", "{hataMesaji}", ["nobet", "jest"]),
    ("G31 CLAIM hissiz", SH, '<Bas testID="gunluk-donus-claim" onPress={claim}', '<Bas testID="gunluk-donus-claim" hisTuru={null} onPress={claim}', ["nobet", "jest"]),
    ("G32 alındı sözü düşer", SH, "{dT('daily.return.claimed')}", "{''}", ["nobet", "jest"]),
    # ── dil ──
    ("G33 TR elle değişir", TR, '"etiket.ready": "HAZIR"', '"etiket.ready": "HAZIR!"', ["nobet", "jest"]),
    ("G34 TR yasak söz (KARAR 57 e)", TR, '"Gün %d seni bekliyor."', '"Gün %d bahis bekliyor."', ["nobet", "jest"]),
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
    temiz = subprocess.run(["git", "status", "--porcelain", "--", "src"], cwd=KOK, capture_output=True, text=True).stdout.strip()
    print("ağaç: temiz" if not temiz else f"ağaç KİRLİ:\n{temiz}")
    sys.exit(0 if olen == len(liste) and not temiz else 1)


if __name__ == "__main__":
    main()
