#!/usr/bin/env python3
"""Pano töreni + A-5 adaptörü mutasyon koşusu (RN-toren-ses, 2026-10-08; elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz — derleyicinin öldürdüğü şey denetçiyi ölçmez).
Derlenenlerde listelenen HER denetçi (`nobet` = `toren_ses.py`, `jest` =
`__tests__/toren-ses`) KIRMIZI vermeli — biri yeşil kalırsa mutasyon YAŞADI.
Eşikler literal (1700 · 350 · 3500): test sabiti içe aktarmaz, sabit kayınca test kaymaz.
Dosya her durumda geri yazılır; sonda `git status` temiz olmalı. Çıktı: n/n öldü.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
AY = "src/sk/fx/ayar.ts"
FX = "src/sk/fx/fx.ts"
HI = "src/sk/kabuk/his.ts"
PA = "src/sk/paket/ortak.tsx"
AN = "src/navigations/AppNavigator.tsx"
HO = "src/sk/toren/SkTorenHost.tsx"
OR = "src/sk/ekranlar/ilerleme/ortak.tsx"
KU = "src/sk/ekranlar/ilerleme/durum.ts"
QS = "src/store/questStore.ts"
SE = "src/screens/ActivityScreen/components/QuestStrip/index.tsx"
TR = "src/localization/locales/tr.json"

NOBET = [sys.executable, "tools/nobet/toren_ses.py"]
JEST = ["node_modules/.bin/jest", "--ci", "--silent", "__tests__/toren-ses"]
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]

M = [
    # (ad, dosya, eski, yeni, denetçiler)
    # ── A-5 adaptörü ──
    ("A1 yazılmamış ayar kapalı sayılır", AY, "v !== 'false';", "v === 'true';", ["jest"]),
    ("A2 haptik ayarı yok sayılır", FX, "if (geriBildirimAyari().his) his.tetikle(tur);", "his.tetikle(tur);", ["jest"]),
    ("A3 ses ayarı yok sayılır", FX, "if (geriBildirimAyari().ses) ses.calEylem(aile, s);", "ses.calEylem(aile, s);", ["jest"]),
    ("A4 uyarı yanlış türe düşer", FX, "uyari: 'notificationWarning',", "uyari: 'impactMedium',", ["jest"]),
    ("A5 seçim yanlış türe düşer", FX, "secim: 'selection',", "secim: 'impactLight',", ["jest"]),
    ("A6 iOS anahtar adı sapar", AY, "his: 'hapticEnabled' } as const", "his: 'hapticOn' } as const", ["nobet", "jest"]),
    ("A7 kabuk his() türü yutar", HI, "=> fx.his(tur);", "=> fx.his(tur === 'uyari' ? 'medium' : tur);", ["jest"]),
    ("A8 paket heavy medium'a düşer", PA, "=> fx.his(tur);", "=> fx.his(tur === 'heavy' ? 'medium' : tur);", ["jest"]),
    ("A9 eylem ailesi sistem kaydedilir", FX, "  eylem: (s: EylemSesi, h?: HisTuru) => sesCal('eylem', s, h),", "  eylem: (s: EylemSesi, h?: HisTuru) => sesCal('sistem', s, h),", ["jest"]),
    # ── tek host ──
    ("T1 host takılmaz", AN, "        <SkTorenHost />\n", "", ["nobet"]),
    ("T2 host kaydolmaz", HO, "useEffect(() => kureselHostTak(), [kureselHostTak]);", "useEffect(() => undefined, [kureselHostTak]);", ["jest"]),
    ("T3 host ayarı okumaz", HO, "useGeriBildirimAyari.getState().yukle().catch(() => undefined);", "Promise.resolve().catch(() => undefined);", ["jest"]),
    ("T4 iç katman host'u görmez (çift tören)", OR, "useTorenKuyrugu(s => s.kureselHost > 0);", "useTorenKuyrugu(s => s.kureselHost > 99);", ["jest"]),
    ("T5 host sökülünce kayıt kalır", KU, "return () => set({ kureselHost: Math.max(0, get().kureselHost - 1) });", "return () => undefined;", ["jest"]),
    # ── tetik ──
    ("Q1 tetik kapanır", QS, "if (panoTemizlendiMi(home?.quests, code)) panoToreni(home)", "if (home === null) panoToreni(home)", ["jest"]),
    ("Q2 tek görev yeter", QS, "quests.every(q => q.code === claimedCode || q.claimed)", "quests.some(q => q.code === claimedCode || q.claimed)", ["jest"]),
    ("Q3 boş pano temiz sayılır", QS, "!!quests && quests.length > 0 && quests.every", "!!quests && quests.every", ["jest"]),
    ("Q4 kutlama beklenmez", QS, "  }, 1700);", "  }, 0);", ["nobet", "jest"]),
    ("Q5 günde bir kalkar", QS, "if ((await AsyncStorage.getItem(anahtar)) === gun) return;", "if ((await AsyncStorage.getItem(anahtar)) === 'x') return;", ["jest"]),
    ("Q6 işaret cihaz kapsamlı olur", QS, "const anahtar = hesapAnahtari(useAuthStore.getState().user?.uid, PANO_GUNU_ANAHTARI);", "const anahtar: string | undefined = PANO_GUNU_ANAHTARI;", ["nobet", "jest"]),
    ("Q7 gün cihaz saatinden uydurulur", QS, "? on : undefined;", "? on : new Date().toISOString().slice(0, 10);", ["jest"]),
    ("Q8 sunucu dayKey yok sayılır", QS, "if (home?.dayKey && gun.test(home.dayKey)) return home.dayKey;", "if (home === null) return home;", ["jest"]),
    ("Q9 TR metni iOS'tan sapar", TR, "Bütün günlük görevler tamam. Zincir tutuyor.", "Bütün günlük görevler bitti. Zincir tutuyor.", ["nobet", "jest"]),
    ("Q10 pano töreni taş sayılır", QS, "      kilometreTasi: false,\n", "      kilometreTasi: true,\n", ["jest"]),
    ("Q11 claimed:false da tetikler", QS, "    if (r.veri.claimed) {\n      // iOS `playEnhanced(.success", "    if (r.veri.claimed || r.veri.alreadyClaimed) {\n      // iOS `playEnhanced(.success", ["jest"]),
    # ── şerit sesi ──
    ("S1 GO yalnız haptik", SE, "fx.eylem('select', 'secim');", "fx.his('light');", ["nobet"]),
    ("S2 CLAIM medium", SE, "fx.his('light');\n          claim(", "fx.his('medium');\n          claim(", ["nobet"]),
    ("S3 başarı sessiz", QS, "fx.sistem('success', 'success');", "fx.his('success');", ["nobet", "jest"]),
    ("S4 hata eski medium", QS, "fx.eylem('error', 'uyari');", "fx.his('medium');", ["nobet", "jest"]),
    # ── host sesi ──
    ("H1 normal tören eski medium", OR, "fx.sistem('rare', 'success');\n    return;", "fx.his('medium');\n    return;", ["nobet", "jest"]),
    ("H2 taş heavy değil", OR, "fx.sistem('rare', 'heavy');", "fx.sistem('rare', 'success');", ["nobet", "jest"]),
    ("H3 win gecikmesiz", OR, "setTimeout(() => fx.eylem('win'), 350);", "setTimeout(() => fx.eylem('win'), 0);", ["nobet", "jest"]),
]

DENETCI = {"nobet": NOBET, "jest": JEST}


def kos(komut):
    return subprocess.run(komut, cwd=KOK, capture_output=True, text=True).returncode


def main():
    # İsteğe bağlı: `python3 … Q4 H3` yalnız bu önekli mutasyonları koşar.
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
            derlendi = yol.endswith(".json") or kos(TSC) == 0
            if derlendi:
                for d in denetciler:
                    sonuc[d] = kos(DENETCI[d])
        finally:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil)
        if not derlendi:
            gecersiz += 1
            print(f"{ad}: GEÇERSİZ (tsc derlemedi)", flush=True)
            continue
        if all(k != 0 for k in sonuc.values()):
            olen += 1
            durum = "ÖLDÜ"
        else:
            durum = "YAŞADI"
        print(f"{ad}: {durum} (tsc=0, {', '.join(f'{d}={k}' for d, k in sonuc.items())})", flush=True)
    print(f"\nmutasyon {olen}/{len(liste)} öldü · geçersiz {gecersiz}")
    temiz = subprocess.run(["git", "status", "--porcelain"], cwd=KOK, capture_output=True, text=True).stdout.strip()
    print("git status: temiz" if not temiz else f"git status: KİRLİ\n{temiz}")
    sys.exit(0 if olen == len(liste) and not temiz else 1)


if __name__ == "__main__":
    main()
