#!/usr/bin/env python3
"""X197 (Onay 279) lisans sayfası köken etiketleri — mutasyon koşusu (elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir; denetçisi (`nobet` = `lisans_etiket_x197.py`, `jest` =
`__tests__/acik-kaynak`) KIRMIZI vermeli. Dosya her durumda geri yazılır; sonda `git status` temiz
olmalı. Çıktı: n/n öldü. Koşarken başka düzenleme yapma; RN tam jest kilidiyle koşulur.
"""
import json
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
HTML = "android/app/src/main/assets/lisanslar/lisanslar.html"
EKRAN = "src/screens/Legal/OpenSourceLicensesScreen.tsx"
URETEC = "tools/lisans/uret.mjs"
EN = "src/localization/locales/en.json"
TR = "src/localization/locales/tr.json"

DENETCI = {
    "nobet": [sys.executable, "tools/nobet/lisans_etiket_x197.py"],
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "__tests__/acik-kaynak"],
}

M = [
    # (ad, dosya, eski, yeni, denetçiler)
    ("M1 TR bundled onaylı bayttan sapar", TR, '"bundled": "GÖMÜLÜ"', '"bundled": "GÖMÜLÜ "', ["nobet", "jest"]),
    ("M2 TR notice çıplak BİLDİRİM'e döner (okuma DÜZELT geri)", TR, '"notice": "TELİF BİLDİRİMİ"', '"notice": "BİLDİRİM"', ["nobet", "jest"]),
    ("M3 TR notice noktasız I ile yazılır", TR, '"notice": "TELİF BİLDİRİMİ"', '"notice": "TELIF BILDIRIMI"', ["nobet", "jest"]),
    ("M4 EN etiket kaynak bayttan sapar (EN sayfa değişir)", EN, '"bundled": "bundled"', '"bundled": "BUNDLED"', ["nobet", "jest"]),
    ("M5 yeni köken türü sözlüksüz gelir", URETEC, "bildirim: 'notice' };", "bildirim: 'notice', sabit: 'pinned' };", ["nobet"]),
    ("M6 sayfaya elle etiket yazılır", HTML, '<span class="ad">Inter</span> <span class="s">OFL-1.1</span> <span class="t">bundled</span>', '<span class="ad">Inter</span> <span class="s">OFL-1.1</span> <span class="t">embedded</span>', ["nobet", "jest"]),
    ("M7 ekran notice'ı çevirmez", EKRAN, "export const KOKEN_ETIKETLERI = ['bundled', 'notice'] as const;", "export const KOKEN_ETIKETLERI = ['bundled'] as const;", ["nobet", "jest"]),
    ("M8 betik çevrilen etikete lang yazmaz", EKRAN, "e[i].setAttribute(\\'lang\\',d);", "", ["nobet", "jest"]),
    ("M9 betik lang'ı sabit en yazar", EKRAN, "e[i].setAttribute(\\'lang\\',d);", "e[i].setAttribute(\\'lang\\',\\'en\\');", ["nobet", "jest"]),
    ("M10 betik kaynağa eşit değere de dokunur (EN sayfa değişir)", EKRAN, "&&m[k]!==k)", ")", ["jest"]),
    ("M11 betik sözlükte olmayan etiketi bozar", EKRAN, "if(Object.prototype.hasOwnProperty.call(m,k)&&", "if(", ["jest"]),
    ("M12 betik gövdeyi beklemez (BeforeContentLoaded'da boş sorgu)", EKRAN, "if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',f);else f();", "f();", ["jest"]),
    ("M13 ekran etiket betiğini enjekte etmez", EKRAN, "      }) +\n      etiketBetigi(dil, Object.fromEntries(KOKEN_ETIKETLERI.map(k => [k, t(`openSourceLicenses.kind.${k}`)]))),", "      }),", ["jest"]),
    ("M15 çevrilen etiket bölünebilir (nowrap düşer)", EKRAN, "e[i].style.whiteSpace=\\'nowrap\\';", "", ["nobet", "jest"]),
    ("M14 dil kodu bölünmez (tr-TR sözlüğü bulunamaz)", EKRAN, "(i18n?.language || 'en').split('-')[0]", "(i18n?.language || 'en')", ["jest"]),
]


def kos(ad):
    return subprocess.run(DENETCI[ad], cwd=KOK, capture_output=True, text=True).returncode


def main():
    oldu = 0
    for ad, dosya, eski, yeni, denetciler in M:
        yol = os.path.join(KOK, dosya)
        with open(yol, encoding="utf-8") as f:
            asil = f.read()
        if asil.count(eski) != 1:
            print(f"ÇAPA YOK  {ad} ({dosya}: {asil.count(eski)} isabet)")
            continue
        try:
            with open(yol, "w", encoding="utf-8") as f:
                f.write(asil.replace(eski, yeni))
            sonuc = {d: kos(d) for d in denetciler}
        finally:
            with open(yol, "w", encoding="utf-8") as f:
                f.write(asil)
        kirmizi = [d for d, k in sonuc.items() if k == 1]
        if kirmizi:
            oldu += 1
            print(f"ÖLDÜ     {ad} · 🔴 {', '.join(kirmizi)}")
        else:
            print(f"YAŞADI   {ad} · {json.dumps(sonuc)}")
    print(f"\n{oldu}/{len(M)} öldü")
    durum = subprocess.run(["git", "status", "--short", "--", *{m[1] for m in M}], cwd=KOK, capture_output=True, text=True).stdout
    print("git status (mutasyon dosyaları):", "temiz" if not durum.strip() else "\n" + durum)
    return 0 if oldu == len(M) else 1


if __name__ == "__main__":
    sys.exit(main())
