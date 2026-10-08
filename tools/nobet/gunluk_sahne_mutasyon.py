#!/usr/bin/env python3
"""Daily Return (b) mutasyon koşusu (RN-gunluk-sahne, Blok 115; elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI
vermeli — biri yeşil kalırsa mutasyon YAŞADI:
  `nobet` = `tools/nobet/gunluk_sahne.py` (iOS ebcd7751 kaynağı + RN)
  `jest`  = `__tests__/gunluk-donus`
Dosya her durumda geri yazılır. Gruplar: K kurallar · T takvim · H sahne · D durum ·
R kök (adım 2 = K/T/H/D, adım 3 = R).
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()

D = "src/sk/ekranlar/gunlukDonus/"
KR = D + "kurallar.ts"
TK = D + "GunlukDonusTakvimi.tsx"
SH = D + "GunlukDonusSahnesi.tsx"
KO = D + "GunlukDonusKoku.tsx"
DR = "src/store/gunlukDonusStore.ts"
RT = "src/navigations/RootNavigator.tsx"

TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "nobet": ["python3", "tools/nobet/gunluk_sahne.py"],
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "__tests__/gunluk-donus"],
}
NJ = ["nobet", "jest"]
N = ["nobet"]
J = ["jest"]

M = [
    # (ad, dosya, eski, yeni, denetçiler)
    # ── K: saf kurallar ──
    ("K1 gün 28 şiddeti 3", KR, "gun === 28 ? 4", "gun === 28 ? 3", NJ),
    ("K2 parçacık sayısı kayar", KR, "24 + siddet * 14", "24 + siddet * 12", NJ),
    ("K3 taç 30 düşer", KR, "[30, 60, 100, 200, 365] as const", "[60, 100, 200, 365] as const", NJ),
    ("K4 taç her toplamada", KR, "includes(s) && s > taclanan", "includes(s)", J),
    ("K5 rank 100 eşiği kayar", KR, "s >= 100 ? 2 : 1", "s >= 200 ? 2 : 1", NJ),
    ("K6 döngü tacı milestone'suz", KR, "gun === 28 && milestone", "gun === 28", NJ),
    ("K7 parkur best şartı düşer", KR, "cur === 0 && best > 0 && gun !== undefined", "cur === 0 && gun !== undefined", NJ),
    ("K8 defter eşiği 1", KR, "if (n < 2) return", "if (n < 1) return", NJ),
    ("K9 kırılma cümlesi düşer", KR, "return cur === 0 && best > 0 ? `${temel} ${dT('daily.return.memory.breakKept')}` : temel;", "return temel;", J),
    ("K10 Order sırası me.rank'tan", KR, "const sira = idx + 1;", "const sira = me.rank ?? idx + 1;", J),
    ("K11 kapanış penceresi 72 sa", KR, "sn <= 48 * 3600", "sn <= 72 * 3600", NJ),
    ("K12 satılamayan premium dürtülür", KR, "season.premiumPurchasable === true && !p.premium", "season.hasPremium && !p.premium", NJ),
    ("K13 otomatik eligible şartı düşer", KR, "  home.today.rewardEligible !== false &&\n", "", NJ),
    ("K14 otomatik gün kaydı yok sayılır", KR, "  home.today.dateKey !== gosterilen &&\n", "", NJ),
    # ── T: takvim ──
    ("T1 4 sütun", TK, "const SUTUN = 7;", "const SUTUN = 4;", N),
    ("T2 paragon yalnız gün 7", TK, "girdi.day <= 14 ? 'PARAGON'", "girdi.day <= 7 ? 'PARAGON'", NJ),
    ("T3 alınmış gün soluklaşmaz", TK, "alindi ? 0.4 : 1", "alindi ? 1 : 1", NJ),
    ("T4 eşya günü altın yazar", TK, "girdi.items.length > 0 ? (", "false ? (", J),
    # ── H: sahne ──
    ("H1 yıldız zemini düşer", SH, "<YildizZemin sayi={70} yukseklik={200} vurgu={r('kimlik', K.lfaGold)} />", "", N),
    ("H2 seri 0 sayı basar", SH, "dTf('daily.returnStreak.zero', SifirYasasi.dayOne)", "dTf('daily.returnStreak.day', cur)", J),
    ("H3 BEST 0 basar", SH, "best > 0 ? String(best) : SifirYasasi.unmarked", "String(best)", J),
    ("H4 dürtme Classic'te de", SH, "{skKabugu ? (\n        <PassDurtmesi", "{true ? (\n        <PassDurtmesi", J),
    ("H5 dönüş tuşu LFA'ya gitmez", SH, "if (!durtmeVar) git('LFA');", "", J),
    ("H6 patlama şiddeti sabit", SH, "siddet={patlamaSiddeti(justClaimedDay)}", "siddet={1}", J),
    ("H7 odak etiketi yanlış sayı", SH, "etiket={dTf('dailyReturn.chip.day', bugun.cycleDay)}", "etiket={dTf('dailyReturn.chip.day', yuva.gold)}", J),
    # ── D: durum ──
    ("D1 defter işlenmez", DR, "      donusuKaydet(r.veri.streak.current);\n", "", NJ),
    ("D2 sayaç sunucu farkını yok sayar", DR, "(hedef - (simdi + get().sunucuFarki))", "(hedef - simdi)", J),
    ("D3 tohum yalnız current", DR, "Math.max(seri.current, seri.longest)", "seri.current", J),
    ("D4 taç kapanmadan hemen", DR, "    }, 400);", "    }, 0);", J),
    ("D5 otomatik sessizlik kapısı düşer", DR, "if (!elle && !otomatikSessiz()) return;", "", J),
    ("D6 bayat bekleyen sunum açılır", DR, "Date.now() - b.an <= BEKLEYEN_SUNUM_MS", "true", J),
    ("D7 patlama referansı temizlenmez", DR, "if (get().claimedAt === an) set({ claimedAt: undefined });", "", J),
    # ── R: kök (adım 3) ──
    ("R1 deneme hakkı 5", KO, "YENIDEN_DENEME = 15", "YENIDEN_DENEME = 5", N),
    ("R2 LFA kapısı düşer", KO, "lfaRotasinda(rota) || ", "", J),
    ("R3 gösterim kaydı yazılmaz", KO, "    d.gosterimiYaz(dateKey);\n", "", NJ),
    ("R4 ilk deneme 3 sn", KO, "    kur(800);", "    kur(3000);", N),
    ("R5 ön plan yeniden denemez", KO, "      kur(1000);\n", "", NJ),
    ("R6 devrilme 120 sn", KO, "const DEVRILME_MS = 60_000;", "const DEVRILME_MS = 120_000;", NJ),
    ("R7 kayıt okunmadan karar", KO, "!d.kayitlarOkundu || ", "", J),
    ("R8 kök takılmaz", RT, "      {isAuthenticated && !isAdminMode && <GunlukDonusKoku />}\n", "", N),
]

def kos(komut):
    return subprocess.run(komut, cwd=KOK, capture_output=True, text=True).returncode


def main():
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
            derlendi = kos(TSC) == 0
            if derlendi:
                for d in denetciler:
                    sonuc[d] = kos(DENETCI[d])
        finally:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil)
        if not derlendi:
            print(f"{ad}: GEÇERSİZ (tsc derlemedi)", flush=True)
            gecersiz += 1
            continue
        yasayan = [d for d, k in sonuc.items() if k == 0]
        if yasayan:
            print(f"{ad}: YAŞADI ({', '.join(yasayan)} yeşil)", flush=True)
        else:
            olen += 1
            print(f"{ad}: öldü ({', '.join(f'{d}={k}' for d, k in sonuc.items())})", flush=True)
    print(f"\nTUTTU {olen}/{len(liste)} · geçersiz {gecersiz}")
    temiz = subprocess.run(["git", "status", "--porcelain", "--", "src"], cwd=KOK, capture_output=True, text=True).stdout.strip()
    print("ağaç: temiz" if not temiz else f"ağaç KİRLİ:\n{temiz}")
    sys.exit(0 if olen == len(liste) and not temiz else 1)


if __name__ == "__main__":
    main()
