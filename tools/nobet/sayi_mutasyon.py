#!/usr/bin/env python3
"""Sayı biçimi mutasyon koşusu (R-K6 2026-10-07 · R-K6b 2026-10-08; elle koşulur, nöbet değil).

Nöbet: `src/sk/sayi/__tests__/sayi.test.ts` (Server vektör aynası, Intl ölçümü,
eksen JS, iki grafik sayfasının davranışı) + bicim kopyalarının testleri.
Her mutasyon kararın bir maddesini bozar (KARAR 52 i · KARAR 62 · K6); hedef
jest KIRMIZI olmalı. Dosya her durumda geri yazılır; sonda git status temiz.
`sanal_dolar_mutasyon.py` deseni.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
SY = "src/sk/sayi/sayi.ts"
HTML = "android/app/src/main/assets/charts/grafik.html"
GS = "src/sk/terminal/grafik/grafikSayfasi.ts"
T_SAYI = ["src/sk/sayi"]
M = [
    ("M1 TR ayraçları en-US", SY, "tr: { binlik: '.', ondalik: ',' },", "tr: { binlik: ',', ondalik: '.' },", T_SAYI),
    ("M2 TR yüzdede % sonda", SY, "return dil === 'tr' ? `${isaret}%${g}` : `${isaret}${g}%`;", "return `${isaret}${g}%`;", T_SAYI),
    ("M3 sıfıra yuvarlanan negatif '-' taşır", SY, "const isaret = sifir ? '' : n < 0 ? '-' : isaretli ? '+' : '';", "const isaret = n < 0 ? '-' : isaretli && !sifir ? '+' : '';", T_SAYI),
    ("M4 fiyat hanesi eski 4 bandı", SY, "  if (p >= 0.01) return 5;\n  return 8;\n};", "  if (p >= 0.01) return 4;\n  return 8;\n};", T_SAYI),
    ("M5 fiyat eksisi $'dan sonra", SY, "return g.startsWith('-') ? `-$${g.slice(1)}` : `$${g}`;\n};\n\n/** Yüzde", "return `$${g}`;\n};\n\n/** Yüzde", T_SAYI),
    ("M6 kaldıraç ×", SY, "  return sayiMetni(x, dil, { min: hane, max: hane }) + 'x';", "  return sayiMetni(x, dil, { min: hane, max: hane }) + '×';", T_SAYI + ["src/sk/piyasa", "src/sk/terminal/__tests__/kural.test.ts"]),
    ("M7 eksen JS ondalık hep nokta", SY, "+(k?o+k:'');}`;", "+(k?'.'+k:'');}`;", T_SAYI),
    ("M38 KARAR 154 (a): 1–1000 bandı 3 haneye döner", SY, "  if (p >= 1) return 2;\n", "  if (p >= 1) return 3;\n", T_SAYI),
    ("M39 KARAR 154 (a): BASAMAK_JS bandı 3 hane", SY, "return p>=1000?2:p>=1?2:p>=0.01?5:8;}`;", "return p>=1000?2:p>=1?3:p>=0.01?5:8;}`;", T_SAYI),
    ("M40 KARAR 154 (a): grafik.html BASAMAK bandı 3 hane", HTML, "return p>=1000?2:p>=1?2:p>=0.01?5:8;};", "return p>=1000?2:p>=1?3:p>=0.01?5:8;};", T_SAYI),
    ("M8 grafik.html kopyası kaydı", HTML, "return p>=1000?2:p>=1?2:p>=0.01?5:8;}", "return p>=1000?2:p>=1?2:p>=0.01?4:8;}", T_SAYI),
    ("M9 terminal sayfası dili yok sayar", GS, "ayr=a.yerel==='tr-TR'?['.',',']:[',','.'];", "ayr=[',','.'];", T_SAYI),
    ("M10 A-2 sayfası hane güncellemez", HTML, "        if (typeof f === 'number' && isFinite(f) && BASAMAK(f) !== hane) {", "        if (false) {", T_SAYI),
    ("M11 terminal kaldıraç dilsiz", "src/sk/terminal/bicim.ts", "kaldiracMetni(x, dil, 1);", "kaldiracMetni(x, 'en', 1);", ["src/sk/terminal/__tests__/kural.test.ts"]),
    ("M12 canlı fiyat TR'de en-US", "src/sk/terminal/SkPazarListesi.tsx", "metin={hal === 'canli' && fiyat !== null ? fiyatIkiHane(fiyat, seciliParaDili()) : '—'}", "metin={hal === 'canli' && fiyat !== null ? fiyatIkiHane(fiyat, 'en') : '—'}", ["src/sk/terminal/__tests__/kok.test.tsx"]),
    ("M13 uyanış yüzdesi U+2212", "src/sk/uyanis/cekirdek/bicim.ts", "export const yuzde = (n: number, dil: SayiDili, basamak = 2): string => yuzdeMetni(n, dil, basamak);", "export const yuzde = (n: number, dil: SayiDili, basamak = 2): string => yuzdeMetni(n, dil, basamak).replace('-', '\\u2212');", ["__tests__/sk-uyanis/cekirdek.test.ts"]),
    ("M14 CH 1.3 tam kaldıraca ondalık", SY, "kaldiracMetni(x, dil, Number.isInteger(x) ? 0 : 1);", "kaldiracMetni(x, dil, 1);", T_SAYI),
    # ── R-K6b (2026-10-08): kalan en-US modüller ──
    ("M15 kısa sayı TR harfi EN", SY, "return { en, tr: ['', '\\u00A0B', '\\u00A0Mn', '\\u00A0Mr', '\\u00A0Tn', ...en.slice(5)] };", "return { en, tr: en };", T_SAYI),
    ("M16 dize sayı TR binliği virgül", SY, "+ grupla(tam.replace(/^0+(?=\\d)/, ''), binlik) + (kesir ? ondalik + kesir : '');\n};\n\n// ── RN", "+ grupla(tam.replace(/^0+(?=\\d)/, ''), ',') + (kesir ? ondalik + kesir : '');\n};\n\n// ── RN", T_SAYI),
    ("M17 lonca kısa sayı dilsiz", "src/sk/ekranlar/lonca/bicim.ts", "kisaSayiMetni(sayi, dil);", "kisaSayiMetni(sayi, 'en');", ["src/sk/ekranlar/lonca/__tests__/hesap.test.ts"]),
    ("M18 Order Hub puanı TR'de en-US", "src/sk/ekranlar/lonca/orders/OrderHubEkrani.tsx", "kisaSayi(me.points, seciliParaDili())", "kisaSayi(me.points, 'en')", ["src/sk/ekranlar/lonca/__tests__/orders.test.tsx"]),
    ("M19 sezon tam sayı en-US", "src/sk/ekranlar/sezon/bicim.ts", "tamSayiMetni(n, dil);", "tamSayiMetni(n, 'en');", ["src/sk/ekranlar/sezon/__tests__/saf.test.ts"]),
    ("M20 HXP çubuğu dilsiz", "src/sk/ekranlar/sezon/gecis.ts", "kesin(p.xpForNextTier, sezonDili())", "kesin(p.xpForNextTier, 'en')", ["src/sk/ekranlar/sezon/__tests__/ekranlar.test.tsx"]),
    ("M21 mağaza Gold adedi en-US", "src/sk/ekranlar/magaza/kurallar.ts", "sayiMetni(Math.trunc(Number(miktar) || 0), dil, { max: 0 });", "sayiMetni(Math.trunc(Number(miktar) || 0), 'en', { max: 0 });", ["__tests__/sk-magaza/kurallar.test.ts"]),
    ("M22 Gold sekmesi dilsiz", "src/sk/ekranlar/magaza/GoldSekmesi.tsx", "miktar={`${miktarBicimi(s.amount, magazaDili())} GOLD`}", "miktar={`${miktarBicimi(s.amount, 'en')} GOLD`}", ["__tests__/sk-magaza/ekran.test.tsx"]),
    ("M23 kariyer skoru TR'de en-US", "src/sk/ekranlar/ayarlar/Istatistik.tsx", "tumZamanSkoru(skor, seciliParaDili())", "tumZamanSkoru(skor, 'en')", ["src/sk/ekranlar/ayarlar/__tests__/ekranlar.test.tsx"]),
    ("M24 drop oranı TR'de % sonda", "src/sk/ekranlar/ilerleme/kurallar.ts", "const yuzde = (govde: string) => yuzdeEki(govde, dil);", "const yuzde = (govde: string) => `${govde}%`;", ["src/sk/ekranlar/ilerleme/__tests__/kurallar.test.ts"]),
    ("M25 Daily çarpanı önde ×", "src/sk/ekranlar/ilerleme/GunlukGorevEkrani.tsx", "{carpanMetni(m.bonusMultiplier, dilKodu())}", "{`×${carpanMetni(m.bonusMultiplier, dilKodu()).slice(0, -1)}`}", ["src/sk/ekranlar/ilerleme/__tests__/ekranlar.test.tsx"]),
    ("M26 Proving fiyatı TR ayraç kaybı", "src/sk/ekranlar/defterler/ortak/bicim.ts", "${grupla(tam || '0', dil)}${ondalik}${kesir2}", "${grupla(tam || '0', 'en')}.${kesir2}", ["__tests__/sk-defterler/proving.test.tsx"]),
    ("M27 Proving oranı EN'de % önde", "src/sk/ekranlar/defterler/proving/ProvingEkrani.tsx", "  const g = sayiDizesiMetni(s, dil);\n  return yuzdeEki(g, dil);", "  const g = sayiDizesiMetni(s, dil);\n  return `%${g}`;", ["__tests__/sk-defterler/proving.test.tsx"]),
    ("M28 Kayıt Salonu gücü ×", "src/sk/ekranlar/defterler/kayitSalonu/KayitSalonuEkrani.tsx", "${kaldiracTamMetni(d.power, seciliParaDili())}", "×${d.power}", ["__tests__/sk-defterler/kayitSalonu.test.tsx"]),
    ("M29 salon Gold en-US", "src/sk/ekranlar/salon/dil.ts", "tamSayiMetni(n, dil);", "tamSayiMetni(n, 'en');", ["__tests__/sk-salon/mantik.test.ts"]),
    ("M30 Sefer çarpanı önde ×", "src/sk/ekranlar/sefer/cekirdek.ts", "return `${tamKisim}${AYRAC[dil].ondalik}${kalan < 10 ? '0' + kalan : kalan}x`;", "return `×${tamKisim}.${kalan < 10 ? '0' + kalan : kalan}`;", ["src/sk/ekranlar/sefer/__tests__/cekirdek.test.ts"]),
    ("M31 teminat girdisi TR'de nokta", "src/sk/terminal/makine.ts", ".toFixed(2).replace('.', AYRAC[dil].ondalik);", ".toFixed(2);", ["src/sk/terminal/__tests__/kural.test.ts"]),
    ("M32 teminat çipi TR'de 10%", "src/sk/terminal/SkEmirPaneli.tsx", "oranMetni(Math.round(oran * 100), seciliParaDili())", "`${Math.round(oran * 100)}%`", ["src/sk/terminal/__tests__/kok.test.tsx"]),
    ("M33 üst bar Gold en-US", "src/sk/kabuk/ustBarOzeti.ts", "sayiMetni(n, dil, { min: 0, max: 2 });", "sayiMetni(n, 'en', { min: 0, max: 2 });", ["__tests__/sk-kabuk/ustBarPara.test.ts"]),
    ("M34 dövüş kombosu önde ×", "src/sk/ekranlar/salon/dovus.ts", "return `ZANSHIN ${kombo}x`;", "return `ZANSHIN ×${kombo}`;", ["__tests__/sk-salon/mantik.test.ts"]),
    # Testsiz kod satırı: statik nöbet öldürür (hedef NOBET).
    ("M35 Strike kombosu önde ×", "src/sk/uyanis/ekran/Strike.tsx", "${ut('uyanis.strike.kombo')} ${kombo}x", "${ut('uyanis.strike.kombo')} ×${kombo}", "NOBET"),
    ("M36 üst bar en-US toLocaleString", "src/sk/kabuk/ustBarOzeti.ts", "return sayiMetni(n, dil, { min: 0, max: 2 });", "return n.toLocaleString('en-US', { maximumFractionDigits: 2 });", "NOBET"),
    ("M37 paket KEYS elle gruplama", "src/sk/paket/sozlesme.ts", "${grupla(String(tam), binlik)}", "${String(tam).replace(/\\B(?=(\\d{3})+(?!\\d))/g, binlik)}", "NOBET"),
]


def jest(hedef):
    if hedef == "NOBET":
        r = subprocess.run(["python3", "tools/nobet/sayi_bicim.py"], cwd=KOK, capture_output=True, text=True)
        return r.returncode, (r.stdout.strip().splitlines() or ["(çıktı yok)"])[-1][:90]
    komut = ["perl", "-e", "alarm 600; exec @ARGV", "npx", "jest", "--silent", *hedef]
    r = subprocess.run(komut, cwd=KOK, capture_output=True, text=True)
    son = [s for s in (r.stdout + r.stderr).splitlines() if s.startswith("Tests:")]
    return r.returncode, (son[-1] if son else "(Tests satırı yok)")


def main():
    sonuc = []
    for ad, yol, eski, yeni, hedef in M:
        p = os.path.join(KOK, yol)
        with open(p, encoding="utf-8") as f:
            asil = f.read()
        if asil.count(eski) != 1:
            sonuc.append((ad, "ÇAPA YOK", f"{asil.count(eski)} eşleşme"))
            print(f"{ad}: ÇAPA YOK ({asil.count(eski)} eşleşme)", flush=True)
            continue
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil.replace(eski, yeni, 1))
            kod, ozet = jest(hedef)
        finally:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil)
        sonuc.append((ad, "ÖLDÜ ✓" if kod != 0 else "YAŞADI ✗", ozet))
        print(f"{ad}: {sonuc[-1][1]} · {ozet}", flush=True)
    durum = subprocess.run(["git", "status", "--short"], cwd=KOK, capture_output=True, text=True).stdout
    olen = sum(1 for _a, s, _o in sonuc if s.startswith("ÖLDÜ"))
    print(f"\nMUTASYON {olen}/{len(M)} öldü · git status: {'temiz' if not durum.strip() else durum}")
    sys.exit(0 if olen == len(M) and not durum.strip() else 1)


if __name__ == "__main__":
    main()
