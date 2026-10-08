#!/usr/bin/env python3
"""SK Streak sayfası mutasyon koşusu (sk-rn-sk-streak + sk-rn-streak-2, 2026-10-08; elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir; denetçisi (`nobet` = `sk_streak.py`, `jest` =
`__tests__/sk-streak`, `kabuk` = kabuk testi) KIRMIZI vermeli. Dosya her durumda geri
yazılır; sonda `git status` temiz olmalı. Çıktı: n/n öldü.
2. dilim mutasyonları (`N*`) önce `tsc --noEmit` ile DERLENİR: derlenmeyen mutasyon
"DERLENMEDİ" yazılır ve ölmüş sayılmaz (tip hatasıyla ölen mutasyon kanıt değildir).
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
EK = "src/sk/ekranlar/ilerleme/SkStreakEkrani.tsx"
CE = "src/sk/ekranlar/ilerleme/seriCumlesi.ts"
SV = "src/services/skIlerleme/skIlerleme.service.ts"
DU = "src/store/skIlerlemeStore.ts"
UB = "src/sk/kabuk/SkUstBar.tsx"
RO = "src/sk/ekranlar/ilerleme/rotalar.ts"
SZ = "src/sk/kabuk/sozlesme/skDunya.json"
TR = "src/localization/locales/tr.json"
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]

NOBET = [sys.executable, "tools/nobet/sk_streak.py"]
JEST = ["node_modules/.bin/jest", "--ci", "--silent", "__tests__/sk-streak"]
KABUK = ["node_modules/.bin/jest", "--ci", "--silent", "__tests__/sk-kabuk/kabuk.test.tsx", "-t", "iki kapı|Pro rayı STREAK"]

M = [
    # (ad, dosya, eski, yeni, denetçiler)
    ("M1 🔥 CH Streak Hub'a döner", UB, "git('skStreak'); }}", "git('streakHub'); }}", ["nobet", "kabuk"]),
    ("M2 ilerleme grubu skStreak kaydı düşer", RO, "    skStreak: { rota: ILERLEME_ROTALARI.skStreak },\n", "", ["nobet", "jest"]),
    ("M3 çekmece STREAK CH ekranına", SZ, '"ad": "STREAK",\n        "hedef": {\n          "tur": "yol",\n          "yol": "skStreak"',
     '"ad": "STREAK",\n        "hedef": {\n          "tur": "yol",\n          "yol": "streakHub"', ["nobet", "jest", "kabuk"]),
    ("M4 okunmayan seri 'başla'ya döner", CE, "if (currentStreak === undefined || todayCounted === undefined) return { tur: 'okunmadi' };",
     "if (todayCounted === undefined) return { tur: 'okunmadi' };", ["nobet", "jest"]),
    ("M5 yarının gold'u yerine bugünkü", CE, "yarinGold: seriGold(currentStreak + 1)", "yarinGold: seriGold(currentStreak)", ["jest"]),
    ("M6 gold tavanı 60 → 50", CE, "TAVAN_GOLD = 60;", "TAVAN_GOLD = 50;", ["nobet", "jest"]),
    ("M7 pencere bir gün geriden başlamaz", CE, "Math.max(1, currentStreak) - (todayCounted ? 0 : 1)", "Math.max(1, currentStreak)", ["jest"]),
    ("M8 404 offline sayılır (kapalı hâl kaybolur)", SV, "y.error.status === 404 ? { tur: 'kapali' } : { tur: 'offline' }", "{ tur: 'offline' }", ["nobet", "jest"]),
    ("M9 ACCOUNT_REQUIRED sınıflaması düşer", SV, "    if (e.code === 'ACCOUNT_REQUIRED') return 'hesapGerekli';\n", "", ["nobet", "jest"]),
    ("M10 yanlış uç /sk/guide", SV, "apiClient.get('/sk/path')", "apiClient.get('/sk/guide')", ["nobet", "jest"]),
    ("M11 CLAIM tutarı sunucudan değil", EK, "iT('ilerleme.gold.al', s.goldToday)", "iT('ilerleme.gold.al', 99)", ["nobet", "jest"]),
    ("M12 alevde okunmayan seri 0", EK, "<Alev r={r} gun={seri?.currentStreak} />", "<Alev r={r} gun={seri?.currentStreak ?? 0} />", ["nobet"]),
    ("M13 M0 sırası bozulur (gold adımlardan önce)", EK, "        <IlkAdimlar r={r} git={git} />\n        <GunlukGold r={r} seriHal={seriHal} />\n",
     "        <GunlukGold r={r} seriHal={seriHal} />\n        <IlkAdimlar r={r} git={git} />\n", ["nobet", "jest"]),
    ("M14 TR değeri iOS'tan sapar", TR, '"ilerleme.streak.gun": "Gün %d"', '"ilerleme.streak.gun": "Gun %d"', ["nobet", "jest"]),
    ("M15 ⓘ trial.path düşer", EK, ' bilgi="trial.path"', "", ["nobet", "jest"]),
    ("J1 claim sonrası yeniden okuma yok", DU, "    yuzeyleriTazele();\n    await get().yenile();\n", "    yuzeyleriTazele();\n", ["jest"]),
    ("J2 claim sonrası cüzdan bayatlamaz", DU, "    yuzeyleriTazele();\n    await get().yenile();\n", "    await get().yenile();\n", ["jest"]),
    ("J3 409 hesap → ödül duvarı yerine düz satır", EK, "{talepHatasi === 'hesapGerekli' ? (", "{false ? (", ["jest"]),
    ("J4 replay gövdesi tier taşımaz", SV, "'/sk/trial/replay', { tier })", "'/sk/trial/replay', { kademe: tier })", ["jest"]),
    ("J5 adım rotası eşleşmez", EK, "['/lfa', 'lfa'],", "['/lfa-x', 'lfa'],", ["jest"]),
    ("J6 çözümleyici currentStreak'i sormaz", SV, "if (!sayi(currentStreak) || !mantik(todayCounted)", "if (!mantik(todayCounted)", ["jest"]),
    ("J7 reddedilmiş izin 'Açık' der", EK, "izin === 'reddedildi'\n        ? iT('ilerleme.bildirim.kapali')", "izin === 'reddedildi'\n        ? iT('ilerleme.bildirim.acik')", ["jest"]),
    ("J8 bugün alındıysa da CLAIM çizilir", EK, "  if (s.claimedToday) {", "  if (false) {", ["jest"]),
    # ── 2. dilim (sk-rn-streak-2): 28 gün · ilk hafta · tam liste ──
    ("N1 servis days'i yanıta koymaz", SV, "  if (days) s.days = days;\n", "", ["jest"]),
    ("N2 çözümleyici null günü false'a çevirir", SV, "mantikYaDaNull(v.kept) ? { day: v.day, kept: v.kept }",
     "mantikYaDaNull(v.kept) ? { day: v.day, kept: v.kept ?? false }", ["nobet", "jest"]),
    ("N3 ölçülmeyen gün 'tutulmadı' çizilir", EK, "    case null:\n      return 'olculmedi';\n  }\n};\n\n/** Kutu",
     "    case null:\n      return 'tutulmadi';\n  }\n};\n\n/** Kutu", ["jest"]),
    ("N4 28 gün kapısı düşer (bozuk cevap çizilir)", EK, "s?.days && s.days.length === GUN_SAYISI ? s.days", "s?.days ? s.days", ["nobet", "jest"]),
    ("N5 tam liste yerine pencere", EK, "y.all ?? y.steps", "y.steps", ["nobet", "jest"]),
    ("N6 sayacı olmayan hafta satırı 'açık' çizilir", EK, "      return 'acik';\n    case null:\n      return 'olculmedi';",
     "      return 'acik';\n    case null:\n      return 'acik';", ["jest"]),
    ("N7 ilk hafta görevlerden önce (M0 sırası)", EK, "        <QuestStrip />\n        <IlkHafta r={r} />\n",
     "        <IlkHafta r={r} />\n        <QuestStrip />\n", ["nobet", "jest"]),
    ("N8 ⓘ week.page düşer", EK, ' bilgi="week.page"', "", ["nobet", "jest"]),
    ("N9 TR 'sayılmıyor' iOS'tan sapar", TR, '"ilerleme.hafta.sayilmiyor": "oyun sunucusunda henüz sayılmıyor"',
     '"ilerleme.hafta.sayilmiyor": "henüz sayılmıyor"', ["nobet", "jest"]),
    ("N10 bozuk gün kabul edilir (kept tipi sorulmaz)", SV, "nesne(v) && metin(v.day) && mantikYaDaNull(v.kept) ? { day: v.day, kept: v.kept }",
     "nesne(v) && metin(v.day) ? { day: v.day, kept: v.kept as boolean | null }", ["jest"]),
    ("N11 istemci 28 günü seriden türetir", EK, "const gunler = s?.days && s.days.length === GUN_SAYISI ? s.days : undefined;",
     "const gunler = s ? Array.from({ length: GUN_SAYISI }, (_, i) => ({ day: String(i), kept: i >= GUN_SAYISI - s.currentStreak })) : undefined;",
     ["nobet", "jest"]),
    ("N12 bugün çerçevesi düşer", EK, "bugun={g.day === son}", "bugun={g.day === son && false}", ["jest"]),
    ("N13 kapsam satırı ölçülmeyen gün yokken de", EK, "sayim.olculmedi > 0 && daysSince ?", "daysSince ?", ["jest"]),
    ("N14 hepsi bitince kapı çizilmez", EK, "{hepsiBitti ? <AdimlarBitti", "{hepsiBitti && false ? <AdimlarBitti", ["jest"]),
    ("N15 adım numarası düşer", EK, "{`${sira}.`}", "{`${sira}`}", ["jest"]),
]

DENETCI = {"nobet": NOBET, "jest": JEST, "kabuk": KABUK}


def kos(ad):
    r = subprocess.run(DENETCI[ad], cwd=KOK, capture_output=True, text=True)
    return r.returncode


def main():
    olen = 0
    for ad, yol, eski, yeni, denetciler in M:
        p = os.path.join(KOK, yol)
        with open(p, encoding="utf-8") as f:
            asil = f.read()
        if asil.count(eski) != 1:
            print(f"{ad}: ÇAPA YOK ({asil.count(eski)} eşleşme) — sayılmadı", flush=True)
            continue
        sonuc = {}
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil.replace(eski, yeni, 1))
            if ad.startswith("N") and subprocess.run(TSC, cwd=KOK, capture_output=True).returncode != 0:
                print(f"{ad}: DERLENMEDİ — sayılmadı", flush=True)
                continue
            for d in denetciler:
                sonuc[d] = kos(d)
        finally:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil)
        kirmizi = [d for d, k in sonuc.items() if k != 0]
        if kirmizi:
            olen += 1
        durum = "ÖLDÜ" if kirmizi else "YAŞADI"
        print(f"{ad}: {durum} ({', '.join(f'{d}={k}' for d, k in sonuc.items())})", flush=True)
    print(f"\nmutasyon {olen}/{len(M)} öldü")
    temiz = subprocess.run(["git", "status", "--porcelain"], cwd=KOK, capture_output=True, text=True).stdout.strip()
    print("git status: temiz" if not temiz else f"git status: KİRLİ\n{temiz}")
    sys.exit(0 if olen == len(M) and not temiz else 1)


if __name__ == "__main__":
    main()
