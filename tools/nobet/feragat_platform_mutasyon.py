#!/usr/bin/env python3
"""FERAGAT PLATFORMA GÖRE mutasyon koşusu (RN Blok 473 · onay 117 Y-2; elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir. TS mutantları ÖNCE `tsc` ile derlenir: derlenmeyen
mutant GEÇERSİZ sayılır (öldü sayılmaz). Denetçi `__tests__/sk-uyanis/feragat-platform{,-ekran}.test.ts(x)`
KIRMIZI vermeli — yeşil kalırsa mutasyon YAŞADI.
Dosya her durumda geri yazılır. Koşu sürerken bu dosyalar düzenlenmez.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
I = "src/sk/uyanis/servis/istemci.ts"
Y = "src/sk/uyanis/yasal/yasal.ts"
A = "src/sk/uyanis/yasal/disclaimer.ayna.json"
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
JEST = ["node_modules/.bin/jest", "--ci", "--silent", "--no-cache", "__tests__/sk-uyanis/feragat-platform.test.ts", "__tests__/sk-uyanis/feragat-platform-ekran.test.tsx"]
D2TR = "Android'de ödeme Google Play hesabına tahsil edilir; istediğin zaman Google Play Store uygulamasında Profil → Ödemeler ve abonelikler → Abonelikler'den iptal edebilirsin."
SORGU = "(Platform.OS === 'android' ? { platform: 'android' } : undefined)"
SECIM = "(Platform.OS === 'android' ? VARYANT.android : VARYANT.apple)"
M = [
    ("F1 Android sorgusu yok", I, SORGU, "(undefined)"),
    ("F2 iOS'a da platform=android", I, SORGU, "({ platform: 'android' })"),
    ("F3 yasalUyariOku sorguyu geçirmez", I, "guvenliGet<YasalUyari>('/app-disclaimer', yasalUyariSorgusu())", "guvenliGet<YasalUyari>('/app-disclaimer')"),
    ("F4 Android yedeği Apple-only", Y, SECIM, "VARYANT.apple"),
    ("F5 iOS yedeğinde Google Play", Y, SECIM, "VARYANT.android"),
    ("F6 TR Android D-2 çift (Y-3)", A, D2TR, D2TR + " " + D2TR),
]

olen = gecersiz = yasayan = 0
satirlar = []
for ad, dosya, eski, yeni in M:
    yol = os.path.join(KOK, dosya)
    orj = open(yol, encoding="utf-8").read()
    if orj.count(eski) != 1:
        satirlar.append(f"⚪ çapa {orj.count(eski)} isabet: {ad}")
        gecersiz += 1
        continue
    open(yol, "w", encoding="utf-8").write(orj.replace(eski, yeni))
    try:
        if dosya.endswith(".ts") and subprocess.run(TSC, cwd=KOK, capture_output=True).returncode != 0:
            satirlar.append(f"⚪ GEÇERSİZ (derlenmedi): {ad}")
            gecersiz += 1
            continue
        kirmizi = subprocess.run(JEST, cwd=KOK, capture_output=True).returncode != 0
    finally:
        open(yol, "w", encoding="utf-8").write(orj)
    if kirmizi:
        olen += 1
        satirlar.append(f"🟢 öldü: {ad}")
    else:
        yasayan += 1
        satirlar.append(f"🔴 YAŞADI: {ad}")

ozet = f"feragat platform mutasyonu: {olen}/{len(M)} öldü · geçersiz {gecersiz} · yaşayan {yasayan}"
metin = "\n".join(satirlar + [ozet]) + "\n"
print(metin, end="")
open(os.path.join(KOK, "tools/nobet/feragat-platform-mutasyon-karnesi.txt"), "w", encoding="utf-8").write(metin)
sys.exit(0 if olen == len(M) else 1)
