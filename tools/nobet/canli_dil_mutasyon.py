#!/usr/bin/env python3
"""Canlı dil mutasyon koşusu (2026-10-07; elle koşulur, nöbet değil): her mutasyon tek
oyuncu dizesine eski sözü geri koyar, `canli_dil.py` koşar, KIRMIZI beklenir. Dosya her
durumda geri yazılır; sonda git status temiz olmalı. Kapsam: JSON dize (EN/TR, TR büyük
İ), feragat yedeği, TS dize sabiti, JSX metni, ⓘ oyuncu alanı, çip biçimi, slogan, · sim eki,
rol sözlüğü (KARAR 59 CPS/CPC · 60/64/65 · 69 kombo + merdiven unvanı istisnası), sanal $ satılmaz,
kur adı, gerçek bakiye."""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
EN = "src/localization/locales/en.json"
TR = "src/localization/locales/tr.json"
M = [
    ("M1 EN Şartlar başlığı SIMULATION", EN, "4. IN-GAME EXCHANGE AND FINANCIAL DISCLAIMERS", "4. EXCHANGE SIMULATION AND FINANCIAL DISCLAIMERS"),
    ("M2 TR Şartlar simülasyon", TR, "oyun verilerini değiştirmeye", "simülasyon verilerini değiştirmeye"),
    ("M3 TR büyük İ SİMÜLASYONU", TR, "4. OYUN İÇİ BORSA VE FİNANSAL UYARILAR", "4. BORSA SİMÜLASYONU VE FİNANSAL UYARILAR"),
    ("M4 feragat yedeği priceTag Simulated", "src/sk/uyanis/yasal/disclaimer.ayna.json", '"priceTag": "Live Data · Virtual $"', '"priceTag": "Simulated"'),
    ("M5 TR feragat bayat fiyat", "src/sk/uyanis/yasal/disclaimer.ayna.json", "Canlı fiyatlar, sanal para — yalnızca oynanış için.", "Bayat fiyatlar, sanal para — yalnızca oynanış için."),
    ("M6 TSX dize sabiti SIM rozeti", "src/sk/ekran/ekranlar/SkProGovde.tsx", "ekT('pro.sim.watermark', 'LIVE DATA · VIRTUAL $')", "ekT('pro.sim.watermark', 'SIM')"),
    ("M7 JSX metni STALE", "src/components/LFAGame/HUD.tsx", ">COMBO</Text>", ">STALE</Text>"),
    ("M8 ⓘ oyuncu alanı replayed price", "src/sk/bilgi/icerik/landing.icerik.json", "the strip says OFFLINE and the keys wait; nothing is invented.", "the strip shows a replayed price."),
    ("M9 çip biçimi karışık harf", EN, "Live Data · Virtual $ — gameplay only.", "Live data · virtual $ — gameplay only."),
    ("M10 slogan eski biçim", "src/sk/ekranlar/rehber/dil/en.json", '"Live Data · Virtual Money · Real Discipline"', '"Real prices. Virtual money. Real discipline."'),
    ("M11 · sim eki", "src/sk/ekran/dil/en.json", '"pro.sim.watermark": "LIVE DATA · VIRTUAL $"', '"pro.sim.watermark": "LIVE DATA · sim"'),
    ("M12 demo", TR, "Canlı veri · Sanal $ — yalnızca oyun.", "Canlı veri · Sanal $ — demo."),
    # Rol kuralları (KARAR 60 · 64 · 65)
    ("M13 K60 TR Günlük Seri", "src/sk/uyanis/dil/tr.json", "Daily Streak başladı", "Günlük Seri başladı"),
    ("M14 K64 TR En uzun seri", "src/sk/ekranlar/defterler/dil/tr.json", '"En uzun Streak"', '"En uzun seri"'),
    ("M15 K64 TR SERİ çipi", "src/sk/ekranlar/sefer/dil/tr.json", '"sefer.breakdown.streak": "STREAK"', '"sefer.breakdown.streak": "SERİ"'),
    ("M16 K64 Signal tablosu Seri", TR, '"streak": "Streak",\n      "executions"', '"streak": "Seri",\n      "executions"'),
    ("M17 K65 EN Daily Challenge", "src/sk/ekranlar/ilerleme/dil/en.json", '"page.dailyChallenge": "Daily Operation"', '"page.dailyChallenge": "Daily Challenge"'),
    ("M18 K65 TR Günlük Görev (operasyon)", "src/sk/ekranlar/ilerleme/dil/tr.json", '"daily.claim.title": "Günlük Operasyon Tamam"', '"daily.claim.title": "Günlük Görev Tamam"'),
    ("M19 K65 TR quest = operasyon", "src/sk/kabuk/dil/tr.json", '"sk.cekmece.daily.challenge": "GÜNLÜK OPERASYON"', '"sk.cekmece.daily.challenge": "GÜNLÜK OPERASYONLAR"'),
    # Sanal $ satılmaz (Server tur 8 madde 5 ikizi)
    ("M21 Şartlar §2 IAP ile edinilir", EN, "you receive it only free of charge:", "it can be acquired via in-app purchase or:"),
    ("M22 TR Şartlar satın alınabilir", TR, "Asla satılmaz ve hiçbir satın alma", "Sanal $ satın alınabilir ve hiçbir satın alma"),
    ("M23 EN buy more USD", EN, "Virtual $ is never sold; it comes free:", "Please buy more USD; it comes free:"),
    ("M24 TR daha fazla USD alın", TR, "yeterli sanal $ bakiyen yok. Sanal $ asla satılmaz, ücretsiz edinilir:", "yeterli sanal $ bakiyen yok. Lütfen daha fazla USD alın:"),
    ("M25 USD Packages", EN, '"usdLabel": "Virtual $ · free sources"', '"usdLabel": "USD Packages"'),
    ("M26 yalnız oynayarak", "src/sk/ekranlar/magaza/dil/en.json", '"Virtual $ is earned in play and cannot be bought.', '"Virtual $ is earned only in play.'),
    # Kur adı (h.34): oyun parası ekranda VIRTUAL $ / SANAL $
    ("M27 JSX metni USD", "src/screens/Profiles/ProfileScreen/index.tsx", "                  {sanalKurEtiketi()}\n                </Text>", "                  USD\n                </Text>"),
    ("M28 şablon USD Market", "src/screens/TerminalScreen/Contents/CaravanContent/components/MarketItemCard.tsx", "• ${sanalKurEtiketi()} Market`", "• USD Market`"),
    ("M29 JSON reklam USD", EN, '"subtitle": "Earn virtual $ by watching a short video."', '"subtitle": "Earn USD by watching a short video."'),
    ("M30 TR LFA sanal USD", TR, "Ultimate yap; sanal $'ı sunucu öder.\",", "Ultimate yap; USD'yi sunucu öder.\","),
    ("M31 görüntü prop ek=USD", "src/sk/terminal/SkEmirPaneli.tsx", 'ek={sanalKurEtiketi()} />', 'ek="USD" />'),
    ("M32 sekme etiketi", TR, '"usd": "SANAL $"', '"usd": "USD"'),
    # Rol sözlüğü KARAR 59 (CPS/CPC iki dilde aynı) + oyuncu parası sanal $ (2026-10-08 sk-rn-tr-rol)
    ("M33 K59 TR istatistik SBT", TR, '"cps": "CPS",', '"cps": "SBT",'),
    ("M34 K59 TR CPC çevrildi (kısaltmasız)", TR, '"cpc": "CPT",', '"cpc": "Tık başı",'),
    ("M35 K59 TR ⓘ başlığı SBT/TBT", TR, "Stats Card — KOMBO / CPS / CPT", "Stats Card — KOMBO / SBT / TBT"),
    ("M36 K59 JSX metni SBT", "src/components/LFAGame/HUD.tsx", ">CPS</Text>", ">SBT</Text>"),
    ("M37 TR gerçek bakiyeyle", TR, "canlı piyasa koşullarında, sanal $ bakiyenle", "gerçek piyasa koşullarında, gerçek bakiyeyle"),
    ("M38 EN real balance", EN, "with your Virtual $ balance and under controlled risk", "with your real balance and under controlled risk"),
    ("M39 TR büyük İ GERÇEK BAKİYE", TR, "sanal $ bakiyen yetersiz.", "GERÇEK BAKİYEN yetersiz."),
    # KARAR 69 c (RN-kombo 2026-10-08): TR mekanik söz kombo; merdiven unvanı istisnası adıyla
    ("M40 K69 CH tr.json combo", TR, '"Dokun, kombo biriktir,', '"Dokun, combo biriktir,'),
    ("M41 K69 üretilen rehber Combo Merdiveni", "src/sk/ekranlar/rehber/dil/tr.json", '"Combo Ladder": "Kombo Merdiveni"', '"Combo Ladder": "Combo Merdiveni"'),
    ("M42 K69 lonca etiketi COMBO", "src/sk/ekranlar/lonca/dil/tr.json", '"clash.card.combo": "KOMBO"', '"clash.card.combo": "COMBO"'),
    ("M43 K69 kesmeli Combo'yu", "src/sk/ekranlar/rehber/dil/tr.json", '"Komboyu olabildiğince', '"Combo\'yu olabildiğince'),
    ("M44 K69 ⓘ icerik-tr combo", "src/sk/bilgi/icerik-tr/landing.icerik.tr.json", "Bu oyunda gerçek para hareket etmez.", "Bu oyunda combo hareket etmez."),
    ("M45 K69 a istisna ◇ silindi", "src/sk/ekranlar/rehber/icerik.ts", "etiket: '◇  COMBO  ◇'", "etiket: 'COMBO'"),
    ("M46 K69 a istisna unvanı çevrildi", "src/sk/ekranlar/rehber/icerik.ts", "etiket: '◇  HIGH COMBO  ◇'", "etiket: '◇  HIGH KOMBO  ◇'"),
    ("M47 K69 TR tabloda ◇'siz unvan", "src/sk/ekranlar/salon/dil/tr.json", "Parçalar tablodan gelir.", "HIGH COMBO tablodan gelir."),
    ("M20 K65 EN DAILY OPS", "src/sk/kabuk/dil/en.json", '"sk.cip.daily.challenge": "DAILY OP"', '"sk.cip.daily.challenge": "DAILY OPS"'),
]


def main():
    sonuc = []
    for ad, yol, eski, yeni in M:
        p = os.path.join(KOK, yol)
        with open(p, encoding="utf-8") as f:
            asil = f.read()
        if asil.count(eski) != 1:
            sonuc.append((ad, "ÇAPA YOK"))
            print(f"{ad}: ÇAPA YOK ({asil.count(eski)} eşleşme)", flush=True)
            continue
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil.replace(eski, yeni, 1))
            r = subprocess.run([sys.executable, "tools/nobet/canli_dil.py"], cwd=KOK, capture_output=True, text=True)
        finally:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil)
        sonuc.append((ad, "ÖLDÜ ✓" if r.returncode == 1 else "YAŞADI ✗"))
        ilk = (r.stdout.strip().splitlines() or ["(çıktı yok)"])[0].strip()
        print(f"{ad}: {sonuc[-1][1]} · {ilk}", flush=True)
    durum = subprocess.run(["git", "status", "--short"], cwd=KOK, capture_output=True, text=True).stdout
    olen = sum(1 for _a, s in sonuc if s.startswith("ÖLDÜ"))
    print(f"\nMUTASYON {olen}/{len(M)} öldü · git status: {'temiz' if not durum.strip() else durum}")
    sys.exit(0 if olen == len(M) and not durum.strip() else 1)


if __name__ == "__main__":
    main()
