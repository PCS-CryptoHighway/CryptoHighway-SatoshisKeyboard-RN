#!/usr/bin/env python3
"""ZERO LAW durum sözü mutasyon koşusu (R-durum 2026-10-08; elle koşulur, nöbet değil).

Nöbet: `tools/nobet/sifir_yasasi.py` (ayna ↔ iOS, literal tarama) + `src/sk/sifir/__tests__`
(bütün tüketiciler EN+TR) + TR render testleri (Streak Hub · Daily · üst çubuk).
Her mutasyon tek bir yeri eski tek dilli hâline döndürür; hedef KIRMIZI olmalı.
Dosya her durumda geri yazılır; sonda git status temiz. `sayi_mutasyon.py` deseni.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
SF = "src/sk/sifir/sifir.ts"
T_SIFIR = ["src/sk/sifir"]
T_ILERLEME = ["src/sk/ekranlar/ilerleme/__tests__/ekranlar.test.tsx"]
M = [
    ("M1 ayna TR sözü EN'e döner (iOS ile uyuşmaz)", "src/sk/sifir/ayna.json", '"tr": "HENÜZ DEĞİL"', '"tr": "NOT YET"', "NOBET"),
    ("M2 ayna TR sözü EN (jest)", "src/sk/sifir/ayna.json", '"tr": "İŞARETSİZ"', '"tr": "UNMARKED"', T_SIFIR),
    ("M3 söz dili yok sayar", SF, "ayna.sozluk[ad][seciliParaDili()]", "ayna.sozluk[ad].en", T_SIFIR),
    ("M4 hedef kalıbı dilsiz", SF, "ayna.toTarget[seciliParaDili()]", "ayna.toTarget.en", T_SIFIR),
    ("M5 ilerleme sözü yüklenirken donar (spread)", "src/sk/ekranlar/ilerleme/kurallar.ts",
     "Object.defineProperties(\n  { ...SESLER },\n  Object.getOwnPropertyDescriptors(SifirYasasi),\n)", "({ ...SESLER, ...SifirYasasi })", T_SIFIR),
    ("M6 ayarlar tek dilli kopya", "src/sk/ekranlar/ayarlar/kurallar.ts", "export const SIFIR = SifirYasasi;",
     "export const SIFIR = { ...SifirYasasi, unmarked: 'UNMARKED' };", T_SIFIR),
    ("M7 lonca rank tek dilli", "src/sk/ekranlar/lonca/bicim.ts", "Object.getOwnPropertyDescriptors(OrtakSifir),",
     "{ ...Object.getOwnPropertyDescriptors(OrtakSifir), rank: { value: (d?: number | null) => (d && d > 0 ? `#${d}` : 'UNSEALED') } },", T_SIFIR),
    ("M8 lonca kişi başı literal", "src/sk/ekranlar/lonca/orders/hesap.ts", ": SifirYasasi.notYet} / member", ": 'NOT YET'} / member", T_SIFIR),
    ("M9 sezon henüz literal", "src/sk/ekranlar/sezon/bicim.ts", "  get henuz(): string {\n    return SifirYasasi.notYet;", "  get henuz(): string {\n    return 'NOT YET';", T_SIFIR),
    ("M10 kanıt hedef TO n", "src/sk/ekranlar/defterler/kanit/kanitKozmetikleri.ts", "toTarget: (hedef: number): string => SifirYasasi.toTarget(hedef),",
     "toTarget: (hedef: number): string => `TO ${hedef}`,", T_SIFIR),
    ("M11 salon hedefe TO n", "src/sk/ekranlar/salon/dil.ts", "hedefe: (n: number): string => SifirYasasi.toTarget(n),", "hedefe: (n: number): string => `TO ${n}`,", T_SIFIR),
    ("M12 üst çubuk DAY ONE literal", "src/sk/kabuk/SkUstBar.tsx", "renk={r.metin}>{SifirYasasi.dayOne}</SkYazi>", "renk={r.metin}>{'DAY ONE'}</SkYazi>", ["__tests__/sk-kabuk/kabuk.test.tsx"]),
    ("M13 Streak Hub kahraman literal", "src/sk/ekranlar/ilerleme/StreakHubEkrani.tsx", "{ZeroLaw.dayOne}", "{'DAY ONE'}", T_ILERLEME),
    ("M14 Daily ilerleme şablonda gömülü", "src/sk/ekranlar/ilerleme/GunlukGorevEkrani.tsx", "`${ZeroLaw.notYet} / ${durum.targetChain}`", "`NOT YET / ${durum.targetChain}`", T_ILERLEME),
    # Render testi olmayan yüzey: statik nöbet öldürür.
    ("M15 mağaza VIP literal", "src/sk/ekranlar/magaza/MagazaEkrani.tsx", "mT('purchase.vip.lifetimeNone', SifirYasasi.notYet)", "mT('purchase.vip.lifetimeNone', 'NOT YET')", "NOBET"),
    ("M16 sezon elle TR kopyası", "src/sk/ekranlar/sezon/bicim.ts", "    return SifirYasasi.unsealed;", "    return SifirYasasi.toTarget(0).startsWith('H') ? 'MÜHÜRSÜZ' : SifirYasasi.unsealed;", "NOBET"),
]


def kos(hedef):
    if hedef == "NOBET":
        r = subprocess.run(["python3", "tools/nobet/sifir_yasasi.py"], cwd=KOK, capture_output=True, text=True)
        return r.returncode, (r.stdout.strip().splitlines() or ["(çıktı yok)"])[-1][:90]
    komut = ["perl", "-e", "alarm 600; exec @ARGV", "node", "./node_modules/jest/bin/jest.js", "--silent", *hedef]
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
