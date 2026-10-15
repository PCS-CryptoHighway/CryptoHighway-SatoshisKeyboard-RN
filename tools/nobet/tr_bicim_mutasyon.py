#!/usr/bin/env python3
"""TR biçim mutasyon koşusu (RN-tr-bicim 2026-10-08 · Blok 320 KARAR 110 e; elle koşulur, nöbet değil).

Nöbet: `tools/nobet/tr_bicim.py` (yapışık yüzde · cihaz yerelli büyük harf · ham seri sesi)
+ jest: `src/sk/sayi` · `src/sk/harf` · `__tests__/tr-bicim` · `__tests__/sk-kabuk/kabuk.test.tsx`.
Her mutasyon tek bir düzeltmeyi eski hâline döndürür; hedef KIRMIZI olmalı.
Dosya her durumda geri yazılır; sonda git status temiz. `sifir_mutasyon.py` deseni.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
T_SAYI = ["src/sk/sayi"]
T_HARF = ["src/sk/harf"]
T_YUZDE = ["__tests__/tr-bicim"]
T_KABUK = ["__tests__/sk-kabuk/kabuk.test.tsx"]
M = [
    # (a) yüzde
    ("M1 yuzdeEki TR'de % sonda", "src/sk/sayi/sayi.ts",
     "return dil === 'tr' ? `${isaret}%${g}` : `${isaret}${g}%`;", "return `${isaret}${g}%`;", T_SAYI),
    ("M2 PnL rozeti toFixed + %", "src/components/PnLTag.tsx",
     "${suffix === undefined ? yuzdeEki(govde, dil) : govde + suffix}", "${value.toFixed(2)}${suffix ?? '%'}", "NOBET"),
    ("M3 PnL rozeti (jest)", "src/components/PnLTag.tsx",
     "suffix === undefined ? yuzdeEki(govde, dil) : govde + suffix", "govde + (suffix ?? '%')", T_YUZDE),
    ("M4 işlem kartı dilsiz %önde", "src/components/TradeCard/TradeCard.tsx",
     "formattedPercent: `${sign}${yuzdeSabit(Math.abs(percentVal), dil)}`,", "formattedPercent: `${sign}%${Math.abs(percentVal).toFixed(2)}`,", "NOBET"),
    ("M5 Launch vest literal %", "src/sk/piyasa/LaunchKartlari.tsx",
     "metin={oranMetni(v, seciliParaDili())}", "metin={`${v}%`}", "NOBET"),
    ("M6 mağaza düşme oranı literal", "src/sk/ekranlar/magaza/AbonelikSekmesi.tsx",
     "'purchase.drop.none.sub', '98.9',", "'purchase.drop.none.sub', '98.9%',", "NOBET"),
    ("M7 lonca fark dilsiz %önde", "src/sk/ekranlar/lonca/orders/parcalar.tsx",
     "lonca('orderhub.gap.behind', oranMetni(farkYuzde, seciliParaDili()))", "lonca('orderhub.gap.behind', `%${farkYuzde}`)", "NOBET"),
    ("M8 limit emir tuşu dilsiz", "src/screens/LimitOrderScreen/Action/types.ts",
     "`${isBuy ? '-' : '+'}${oranMetni(n, dil)}`", "`${isBuy ? '-' : '+'}${n}%`", T_YUZDE),
    ("M9 Pnl24h toFixed + %", "src/screens/ActivityScreen/components/PnlStats/Pnl24h.tsx",
     "const pnlText = `${isPositive ? '+' : '-'}${formattedValue}`;", "const pnlText = `${isPositive ? '+' : '-'}${Math.abs(percentage).toFixed(2)}%`;", "NOBET"),
    ("M10 grafik ölçek çipi literal", "src/sk/ekranlar/ayarlar/GrafikAyarlari.tsx",
     "secenekler={[100, 75, 50].map(v => [v, oranMetni(v, seciliParaDili(), 0)] as [number, string])}", "secenekler={[[100, '100%'], [75, '75%'], [50, '50%']]}", "NOBET"),
    ("M11 ilerleme yerel % kopyası", "src/sk/ekranlar/ilerleme/kurallar.ts",
     "const yuzde = (govde: string) => yuzdeEki(govde, dil);", "const yuzde = (govde: string) => (dil === 'tr' ? `%${govde}` : `${govde}%`);", "NOBET"),
    # (b) büyük harf
    ("M12 Text yerel dönüşümü kapatmaz", "src/sk/harf/Metin.tsx",
     "style: kasa === 'uppercase' ? [style, KAPALI] : style", "style", T_HARF),
    ("M13 Text dili yok sayar (hep EN)", "src/sk/harf/Metin.tsx",
     "(dil ? buyukHarfDilde(c, dil) : buyukHarf(c, 'dil'))", "buyukHarfDilde(c, 'en')", T_HARF),
    ("M14 iç içe yazı mirası yok", "src/sk/harf/Metin.tsx",
     "kasa === undefined ? ust.buyuk : kasa === 'uppercase'", "kasa === 'uppercase'", T_HARF),
    ("M15 İngilizce kalan satır TR sayılır", "src/sk/harf/harf.ts",
     "return k.ayni.has(metin) || (k.en.has(metin) && !k.tr.has(metin)) ? 'en' : 'tr';", "return k.ayni.size < 0 ? 'en' : 'tr';", T_HARF),
    ("M16 katalog düşer (kabuk)", "src/sk/harf/harf.ts",
     "import kabukEn from '../kabuk/dil/en.json';", "const kabukEn = {};", "NOBET"),
    ("M17 SkYazi yerel Text", "src/sk/kabuk/SkYazi.tsx",
     "import { Text } from '../harf/Metin';", "import { Text } from 'react-native';", "NOBET"),
    # M18 (Blok 320): SectionTitle artık stilde büyütmez (KARAR 110 e) → yerel `Text` mutantı anlamsız; çapa stile döndü.
    ("M18 CH bölüm başlığı stilde büyütür", "src/components/Sidebar/SectionTitle.tsx",
     "    // büyük harf çağrı yerinde: buyukHarf(…, 'dil' | 'kod') (KARAR 110 e)\n", "    textTransform: 'uppercase',\n", "NOBET"),
    ("M19 Daily tören satırı tr-TR", "src/sk/ekranlar/ilerleme/durum.ts",
     "${buyukHarf(t('daily.claim.title'), 'dil')}", "${t('daily.claim.title').toLocaleUpperCase('tr-TR')}", "NOBET"),
    ("M20 rehber elle İ (jest)", "src/sk/ekranlar/rehber/dil.ts",
     "export const buyuk = (s: string): string => buyukHarf(s, 'dil');",
     "export const buyuk = (s: string): string => (skDil() === 'tr' ? s.replace(/i/g, 'İ') : s).toUpperCase();", T_HARF),
    # (c) seri sesi
    # M21/M22 çapası (Blok 320): ed6c7e53 seri sesini `ozet.seri === null ? … : ZeroLaw.daysVoice(…)` yaptı → eski çapa 0 eşleşme; yeni ifadeye.
    ("M21 üst çubuk ham seri sesi", "src/sk/kabuk/SkUstBar.tsx",
     ": ZeroLaw.daysVoice(ozet.seri)}", ": ozet.seri > 0 ? `${ozet.seri}` : SifirYasasi.dayOne}", "NOBET"),
    ("M22 üst çubuk seri sesi (jest)", "src/sk/kabuk/SkUstBar.tsx",
     ": ZeroLaw.daysVoice(ozet.seri)}", ": SifirYasasi.dayOne}", T_KABUK),
    # (d) KARAR 110 e (Blok 320): stilde büyütme 0 — kip çağrı yerinde
    ("M23 MR tablosu başlığı stilde büyütür", "src/components/LFA/MRLeaderboard.tsx",
     "    // büyük harf çağrı yerinde: buyukHarf(…, 'dil' | 'kod') (KARAR 110 e)\n", "    textTransform: 'uppercase',\n", "NOBET"),
    ("M24 emir defteri başlığı stilde büyütür (as const)", "src/screens/TerminalProScreen/components/OrderBook.tsx",
     "    // büyük harf çağrı yerinde: buyukHarf(…, 'dil' | 'kod') (KARAR 110 e)\n", "    textTransform: 'uppercase' as const,\n", "NOBET"),
    ("M25 MR kutusu koşullu stilde büyütür", "src/components/LFA/MRBox.tsx",
     "    // büyük harf çağrı yerinde: buyukHarf(…, 'dil' | 'kod') (KARAR 110 e)\n", "    textTransform: aktif ? 'uppercase' : 'none',\n", "NOBET"),
    ("M26 SK izni aşılır (ikinci ham stil)", "src/sk/ekranlar/ilerleme/StreakHubEkrani.tsx",
     "letterSpacing2TextTransformUppercase: { letterSpacing: 2, textTransform: 'uppercase' },",
     "letterSpacing2TextTransformUppercase: { letterSpacing: 2, textTransform: 'uppercase' },\n  ek: { textTransform: 'uppercase' },", "NOBET"),
    ("M27 LFA Combo etiketi büyütülmez (jest)", "src/screens/LFAScreen/index.tsx",
     "{buyukHarf(t('lfa.screen.combo'), 'dil')}", "{t('lfa.screen.combo')}", ["src/store/LFA/__tests__/ekran.test.tsx"]),
    ("M28 Admin etiketi stilde büyütür", "src/screens/Admin/Signals/SignalHistoryScreen.tsx",
     "    // büyük harf çağrı yerinde: buyukHarf(…, 'dil' | 'kod') (KARAR 110 e)\n", "    textTransform: 'uppercase',\n", "NOBET"),
]


def kos(hedef):
    if hedef == "NOBET":
        r = subprocess.run(["python3", "tools/nobet/tr_bicim.py"], cwd=KOK, capture_output=True, text=True)
        return r.returncode, (r.stdout.strip().splitlines() or ["(çıktı yok)"])[-1][:90]
    komut = ["perl", "-e", "alarm 900; exec @ARGV", "node", "./node_modules/jest/bin/jest.js", "--silent", *hedef]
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
            kod, ozet = kos(hedef)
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
