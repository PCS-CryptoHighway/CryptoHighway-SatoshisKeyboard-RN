#!/usr/bin/env python3
"""X151 + X177 açık kaynak lisansları — mutasyon koşusu (elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir; denetçisi (`nobet` = `acik_kaynak.py` → `uret.mjs --dogrula`,
`jest` = `__tests__/acik-kaynak`, `sen` = `hata_sen.py`) KIRMIZI vermeli. Dosya her durumda geri
yazılır; sonda `git status` temiz olmalı. Çıktı: n/n öldü. Koşarken başka düzenleme yapma.
"""
import json
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
HTML = "android/app/src/main/assets/lisanslar/lisanslar.html"
PJ = "package.json"
SABIT = "tools/lisans/sabit/metin/fresco.txt"
GRADLE = "android/app/build.gradle"
EKRAN = "src/screens/Legal/OpenSourceLicensesScreen.tsx"
AYAR = "src/screens/Profiles/SettingsScreen/index.tsx"
SOZ = "src/sk/kabuk/sozlesme/skDunya.json"
URETEC = "tools/lisans/uret.mjs"
DEFTER = "tools/i18n/onaysiz_tr.txt"
TR = "src/localization/locales/tr.json"
KURULU = "node_modules/abort-controller/package.json"

DENETCI = {
    "nobet": [sys.executable, "tools/nobet/acik_kaynak.py"],
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "__tests__/acik-kaynak"],
    "sen": [sys.executable, "tools/nobet/hata_sen.py"],
}

M = [
    # (ad, dosya, eski, yeni, denetçiler)
    ("M1 sayfa baytı elle değişir", HTML, "<span class=\"ad\">{fmt}</span>", "<span class=\"ad\">{fmt2}</span>", ["nobet", "jest"]),
    ("M2 yeni üretim bağımlılığı (liste bayat)", PJ, '"dependencies": {', '"dependencies": {\n    "left-pad": "^1.3.0",', ["nobet"]),
    ("M3 sabit lisans metni değişir", SABIT, "MIT License", "MIT Licence", ["nobet"]),
    ("M4 Gradle dosyası değişir (Maven kümesi bayat)", GRADLE, 'implementation("com.facebook.react:react-android")', 'implementation("com.facebook.react:react-android")  ', ["nobet"]),
    ("M5 kurulu paket sürümü listeden sapar", KURULU, '"version": "3.0.0"', '"version": "3.0.1"', ["nobet"]),
    ("M6 APPENDIX şablon cümlesi sızar (eski süzgeç)", URETEC, "/^\\s*copyright\\b/i.test(s)", "/copyright/i.test(s)", ["jest", "nobet"]),
    ("M7 akış karışık girintili paragrafı da birleştirir", URETEC, "if (devam.size !== 1 || ", "if (", ["jest"]),
    # X177 akış: üreteç değişince `nobet` iz farkıyla her zaman kızarır; anlamlı denetçi jest (J · K).
    ("M15 madde işareti tanınmaz (numaralı madde akmaz)", URETEC, "const m = y.trimStart().match(MADDE);\n    const son", "const m = null;\n    const son", ["jest"]),
    ("M16 CRLF normalleşmez", URETEC, "t.replace(/\\r\\n?/g, '\\n').split(", "t.split(", ["jest"]),
    ("M17 sözcük sınavı kör", URETEC, "if (k >= 0 || a.length !== b.length) {", "if (false) {", ["jest"]),
    ("M18 tablo kuralı kapalı (hizalı tablo akar)", URETEC, "if (tabloMu(s)) return", "if (false) return", ["jest"]),
    ("M19 çizgi satırı paragrafı ayırmaz", URETEC, "if (CIZGI.test(y) && !y.trimStart().match(MADDE))", "if (false)", ["jest"]),
    ("M20 boş satırsız GPL paragrafı ayrılmaz", URETEC, "&& CUMLE_SONU.test(s[k - 1]) && son.satirlar.length > 1", "&& false", ["jest"]),
    ("M21 iç içe madde üst maddeye yapışır (bölüm sonu yok sayılır)", URETEC, "(k === 0 || BOLUM_SONU.test(s[k - 1]) || ", "(k === 0 || ", ["jest"]),
    ("M22 göreli girinti tabanı düşer", URETEC, "for (const b of akan) b.g -= taban;", "", ["jest"]),
    ("M23 asılı girinti CSS'i sayfadan düşer", HTML, ".m{display:flex}", ".m{}", ["jest", "nobet"]),
    ("M24 sayfa eski akışla kalır (üretilmiş HTML'de akan blok satır sonlu)", HTML, '<h2>Apache-2.0</h2><div class="l"><pre>         Apache License\n   Version 2.0, January 2004\nhttp://www.apache.org/licenses/</pre><p class="d">TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION</p>', '<h2>Apache-2.0</h2><div class="l"><pre>         Apache License\n   Version 2.0, January 2004\nhttp://www.apache.org/licenses/</pre><p class="d">TERMS AND CONDITIONS FOR USE, REPRODUCTION,\nAND DISTRIBUTION</p>', ["jest", "nobet"]),
    ("M25 aynen blok yeniden kırılır (sayfa CSS'i)", HTML, ".l pre{margin:0 0 8px;white-space:pre;word-break:normal;overflow-x:auto}", ".l pre{margin:0 0 8px}", ["jest", "nobet"]),
    ("M26 aynen bloğun ortak girintisi sökülmez", URETEC, "x: s.map((y) => y.slice(g)).join('\\n')", "x: s.join('\\n')", ["jest"]),
    ("M8 http bağlantısı WebView'de açılır", EKRAN, "if (url.startsWith(LISANS_KLASORU)) return true;", "if (url.startsWith(LISANS_KLASORU) || url.startsWith('http')) return true;", ["jest"]),
    ("M9 renk betiği true döndürmez", EKRAN, ".join('')}})();true;`;", ".join('')}})();`;", ["jest"]),
    ("M10 Classic Ayarlar satırı düşer", AYAR, "            {\n              title: t('legal.licenses'),\n              onPress: openLicenses,\n            },\n", "", ["jest"]),
    ("M11 SK çekmece LICENSES satırı düşer", SOZ, '          {\n            "ad": "LICENSES",\n            "hedef": {\n              "tur": "yol",\n              "yol": "openSourceLicenses"\n            }\n          },\n', "", ["jest"]),
    ("M12 sayfa yerel varlık yerine uzak adres", EKRAN, "export const LISANS_SAYFASI = `${LISANS_KLASORU}lisanslar.html`;", "export const LISANS_SAYFASI = 'https://example.com/lisanslar.html';", ["jest"]),
    ("M13 onaylı TR giriş baytı sapar (Onay 278 DÜZELT geri)", TR, "telif hakkı bildirimi", "telif bildirimi", ["jest"]),
    ("M14 onaylanmış satır onaysız deftere geri döner", DEFTER, "# Onay 278 (DENETIM-TR-ONAY-278.md", "settingsScreen.legal.licenses\t\"Açık Kaynak Lisansları\"\n# Onay 278 (DENETIM-TR-ONAY-278.md", ["sen"]),
]


def kos(ad):
    r = subprocess.run(DENETCI[ad], cwd=KOK, capture_output=True, text=True)
    return r.returncode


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
    durum = subprocess.run(["git", "status", "--short", "--", *{m[1] for m in M if not m[1].startswith('node_modules')}],
                           cwd=KOK, capture_output=True, text=True).stdout
    print("git status (mutasyon dosyaları):", "temiz" if not durum.strip() else "\n" + durum)
    return 0 if oldu == len(M) else 1


if __name__ == "__main__":
    sys.exit(main())
