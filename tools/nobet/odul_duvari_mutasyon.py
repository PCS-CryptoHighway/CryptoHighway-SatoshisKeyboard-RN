#!/usr/bin/env python3
"""Ödül duvarı + HighwayPass misafir kartı mutasyon koşusu (RN-hp-misafir, Blok 94; + Daily Challenge Blok 97; elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI
vermeli — biri yeşil kalırsa mutasyon YAŞADI:
  `nobet` = `tools/nobet/odul_duvari.py` (iOS eee94bd6 kaynağı + RN rolü)
  `jest`  = sezon ekranları + görev şeridi + seri ekranı + ilerleme (Daily Challenge) testleri
Dosya her durumda geri yazılır.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()

HP = "src/sk/ekranlar/sezon/HighwayPassEkrani.tsx"
QS = "src/screens/ActivityScreen/components/QuestStrip/index.tsx"
SS = "src/sk/ekranlar/ilerleme/SkStreakEkrani.tsx"
TP = "src/sk/ekranlar/ilerleme/tipler.ts"
GG = "src/sk/ekranlar/ilerleme/GunlukGorevEkrani.tsx"
OD = "src/sk/hesap/SkOdulDuvari.tsx"
DUVAR = '<SkOdulDuvari kaynak="daily_challenge" ac={hesapBaglaAc} />'

TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "nobet": ["python3", "tools/nobet/odul_duvari.py"],
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "src/sk/ekranlar/sezon/__tests__/ekranlar.test.tsx",
             "__tests__/quest-serit", "__tests__/sk-streak", "src/sk/ekranlar/ilerleme/__tests__"],
}

M = [
    # (ad, dosya, eski, yeni, denetçiler)
    # ── HighwayPass misafir kartı (iOS guestRewardNotice) ──
    ("M1 kart düğme rolünü kaybeder", HP, '    testID="pass-misafir"\n    accessibilityRole="button"\n', '    testID="pass-misafir"\n', ["nobet"]),
    ("M2 light his düşer", HP, "      his('light');\n      baglaAc();", "      baglaAc();", ["nobet", "jest"]),
    ("M3 sheet açılmaz", HP, "      his('light');\n      baglaAc();", "      his('light');", ["nobet", "jest"]),
    ("M4 eski gövde metni döner", HP, "        {tT('sk.terminal.hata.hesapBagla')}\n", "        {sT('season.guest.notice.body', '')}\n", ["nobet", "jest"]),
    ("M5 LINK ACCOUNT düşer", HP, "      {sT('season.guest.notice.cta', 'LINK ACCOUNT')}\n", "      {''}\n", ["nobet", "jest"]),
    ("M6 ok düşer", HP, '    <SezonIkon ad="chevron.right" boy={10} renk={saydam(r.amber, 0.7)} />\n', "", ["nobet"]),
    ("M7 basış sönümü düşer", HP, "opacity: pressed ? MISAFIR_BASIS_SAYDAMLIGI : 1", "opacity: 1", ["nobet"]),
    ("M8 çağrı yeri sheet'i bağlamaz", HP, "<MisafirUyarisi r={r} baglaAc={baglaAc} />", "<MisafirUyarisi r={r} baglaAc={() => undefined} />", ["nobet", "jest"]),
    # ── görev şeridi duvarı (iOS SKOdulDuvari "quests") ──
    ("M9 görev basış ölçeği eski 0.97", QS, "transform: [{ scale: pressed ? 0.95 : 1 }]", "transform: [{ scale: pressed ? 0.97 : 1 }]", ["nobet"]),
    ("M10 görev ikonu eski uyarı", QS, '<SezonIkon ad="person.crop.circle.badge.exclamationmark" boy={14} renk={amber} />',
     '<Icon name="warning" size={14} color={amber} />', ["nobet"]),
    ("M11 görev duvarı medium", QS, "fx.his('light');\n        ac();", "fx.his('medium');\n        ac();", ["nobet"]),
    # ── seri duvarı (iOS SKOdulDuvari "streak") ──
    ("M12 seri basış ölçeği yok", SS, "transform: [{ scale: pressed ? 0.95 : 1 }]", "transform: [{ scale: 1 }]", ["nobet"]),
    ("M13 seri ikonu düşer", SS, "          <SezonIkon ad=\"person.crop.circle.badge.exclamationmark\" boy={14} renk={r('amber', '')} />\n", "", ["nobet"]),
    ("M14 seri his düşer", SS, "            his(); // iOS SKOdulDuvari: hapticFeedback()\n            hesapBaglaAc();", "            hesapBaglaAc();", ["nobet"]),
    ("M15 seri ok düşer", SS, "          <IlerlemeIkon ad=\"chevron.right\" boy={10} renk={r('amber', '')} />\n        </Pressable>", "        </Pressable>", ["nobet"]),
    # ── Daily Challenge (iOS DailyChallengeView SKOdulDuvari "daily_challenge", Blok 97) ──
    ("M16 DTO alanı taşınmaz", TP, "    ...(uygun !== undefined ? { rewardEligible: uygun } : {}),\n", "", ["jest"]),
    ("M17 tip yanlışında yanıt düşmez", TP, "const uygun = istege(v.rewardEligible, mantik);", "const uygun = istege(v.rewardEligible, mantik) ?? undefined;", ["jest"]),
    ("M18 toplanabilir kapıyı yok sayar", TP, "d.hasMet && !d.claimed && d.rewardEligible !== false;", "d.hasMet && !d.claimed;", ["nobet", "jest"]),
    ("M19 bağlama gerekli eski sunucuda da", TP, "d.hasMet && !d.claimed && d.rewardEligible === false;", "d.hasMet && !d.claimed && d.rewardEligible !== true;", ["nobet", "jest"]),
    ("M20 CLAIM yerine duvar dalı düşer", GG, "          ) : gunlukBaglamaGerekli(durum) ? (\n            " + DUVAR + "\n", "", ["nobet", "jest"]),
    ("M21 erken duvar düşer", GG, "              {durum.rewardEligible === false ? " + DUVAR + " : null}\n", "", ["nobet", "jest"]),
    ("M22 bağlanınca durum okunmaz", GG, "          hesapBaglaKapat();\n          durumOku();\n", "          hesapBaglaKapat();\n", ["nobet"]),
    ("M23 ortak duvar his düşer", OD, "        his('light'); // iOS SKOdulDuvari: hapticFeedback()\n", "", ["nobet", "jest"]),
    ("M24 ortak duvar sheet açmaz", OD, "        ac();\n", "", ["nobet", "jest"]),
    ("M25 ortak duvar medium", OD, "        his('light'); //", "        his('medium'); //", ["nobet", "jest"]),
    ("M26 ortak duvar elle metin", OD, "{tT('sk.terminal.hata.hesapBagla')}", "{'Link your account to collect.'}", ["nobet", "jest"]),
    ("M27 ortak duvar basış 0.97", OD, "pressed ? 0.95 : 1", "pressed ? 0.97 : 1", ["nobet"]),
    ("M28 ortak duvar ikonu düşer", OD, '      <SezonIkon ad="person.crop.circle.badge.exclamationmark" boy={14} renk={amber} />\n', "", ["nobet"]),
    ("M29 ortak duvar ok düşer", OD, '      <SezonIkon ad="chevron.right" boy={10} renk={amber} />\n', "", ["nobet"]),
    ("M30 ortak duvar çerçeve %30", OD, "saydam(amber, 0.6)", "saydam(amber, 0.3)", ["nobet"]),
    ("M31 ortak duvar rolsüz", OD, '      accessibilityRole="button"\n', "", ["nobet"]),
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
