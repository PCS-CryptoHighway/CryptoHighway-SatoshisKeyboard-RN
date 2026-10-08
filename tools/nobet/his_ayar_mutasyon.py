#!/usr/bin/env python3
"""Ayarlar › Feedback + haptik rolü mutasyon koşusu (RN-his-ayar, Blok 79, 2026-10-08; elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde listelenen HER denetçi
(`nobet` = `his_ayar.py`, `jest` = `__tests__/his-ayar`) KIRMIZI vermeli — biri
yeşil kalırsa mutasyon YAŞADI. Beklenen değerler testte literal (iOS metni,
haptik türü). Dosya her durumda geri yazılır; sonda `git status` temiz olmalı.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
EK = "src/screens/Profiles/SettingsScreen/index.tsx"
BO = "src/screens/Profiles/SettingsScreen/components/FeedbackSection.tsx"
FX = "src/sk/fx/fx.ts"
HI = "src/sk/kabuk/his.ts"
AL = "src/sk/kabuk/SkAltNavigator.tsx"
UB = "src/components/Sheet/UpgradeBody.tsx"
EN = "src/localization/locales/en.json"
TR = "src/localization/locales/tr.json"

NOBET = [sys.executable, "tools/nobet/his_ayar.py"]
JEST = ["node_modules/.bin/jest", "--ci", "--silent", "__tests__/his-ayar"]
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]

M = [
    # (ad, dosya, eski, yeni, denetçiler)
    # ── Feedback bölümü ──
    ("F1 bölüm ekrandan düşer", EK, "        <FeedbackSection />\n", "", ["nobet"]),
    ("F2 ses düğmesi yazmaz", BO, "                  ayarla('ses', v);\n", "", ["nobet", "jest"]),
    ("F3 ses teyidi medium", BO, "fx.sistem('success', 'light')", "fx.sistem('success', 'medium')", ["nobet", "jest"]),
    ("F4 haptik teyidi yok", BO, "                  if (v) fx.his('success');\n", "", ["nobet", "jest"]),
    ("F5 kapatınca da ses teyidi", BO, "if (v) fx.sistem('success', 'light');", "fx.sistem('success', 'light');", ["jest"]),
    ("F6 ayar yüklenmez", BO, "if (!yuklendi) useGeriBildirimAyari", "if (yuklendi) useGeriBildirimAyari", ["jest"]),
    ("F7 haptik düğmesi sabit açık", BO, "value={his}", "value={true}", ["jest"]),
    ("F8 TR metni iOS'tan sapar", TR, '"haptics": "Titreşim"', '"haptics": "Dokunsal Geri Bildirim"', ["nobet", "jest"]),
    ("F9 EN metni iOS'tan sapar", EN, '"soundEffects": "Sound Effects"', '"soundEffects": "Sound FX"', ["nobet", "jest"]),
    # ── rol ──
    ("R1 his() varsayılanı medium'a döner", HI, "= 'light') => fx.his(tur)", "= 'medium') => fx.his(tur)", ["nobet", "jest"]),
    ("R2 geçiş yönü ters", AL, "? 'medium' : 'light')", "? 'light' : 'medium')", ["nobet"]),
    ("R3 yenileme haptiği yok", AL, "      his();\n      tazele();", "      tazele();", ["nobet"]),
    ("R4 coin eski light", AL, "fx.eylem('tab', 'secim')", "his('light')", ["nobet"]),
    # ── tek kapı ──
    ("G1 titreşim ayarı yok sayar", FX, "if (geriBildirimAyari().his) Vibration.vibrate(desen);", "Vibration.vibrate(desen);", ["nobet", "jest"]),
    ("G2 Classic doğrudan kütüphaneye döner", UB, "fx.his('uyari');", "require('react-native-haptic-feedback').default.trigger('notificationWarning');", ["nobet"]),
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
