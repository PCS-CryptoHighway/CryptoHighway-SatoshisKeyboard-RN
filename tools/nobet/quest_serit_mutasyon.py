#!/usr/bin/env python3
"""DAILY QUESTS şeridi mutasyon koşusu (kuyruk a8, 2026-10-08; elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir; denetçisi (`nobet` = `quest_serit.py`, `jest` =
`__tests__/quest-serit` + kabuk testi) KIRMIZI vermeli. Dosya her durumda geri yazılır;
sonda `git status` temiz olmalı. Çıktı: n/n öldü.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
AC = "src/screens/ActivityScreen/index.tsx"
SE = "src/screens/ActivityScreen/components/QuestStrip/index.tsx"
SV = "src/services/quest/quest.service.ts"
DU = "src/store/questStore.ts"
KA = "src/sk/ekranlar/kayit.ts"
RO = "src/sk/ekranlar/gorev/rotalar.ts"
BK = "src/sk/kabuk/SkBosKok.tsx"
TR = "src/localization/locales/tr.json"

NOBET = [sys.executable, "tools/nobet/quest_serit.py"]
JEST = ["node_modules/.bin/jest", "--ci", "--silent", "__tests__/quest-serit"]
KABUK = ["node_modules/.bin/jest", "--ci", "--silent", "__tests__/sk-kabuk/kabuk.test.tsx"]

M = [
    # (ad, dosya, eski, yeni, denetçiler)
    ("M1 Activity şeridi çizmez", AC, "          <QuestStrip />\n", "", ["nobet", "jest"]),
    ("M2 yanlış uç /quests/today", SV, "apiClient.get('/quests/home')", "apiClient.get('/quests/today')", ["nobet", "jest"]),
    ("M3 sıfır iz dalı gevşer (okunmamış = boş pano)", SE, "if (!gorevlerAcik(home)) return null;", "if (!home) return null;", ["nobet", "jest"]),
    ("M4 kapı: okunmamış açık sayılır", DU, "home?.available === true;", "home?.available !== false;", ["nobet", "jest"]),
    ("M5 ZERO LAW: hiç alınmamışken 0/N", SE, ": SifirYasasi.notYet}\n          </Text>", ": `${claimedCount}/${quests.length}`}\n          </Text>", ["nobet", "jest"]),
    ("M6 TR GO değeri iOS'tan sapar", TR, '"go": "GİT"', '"go": "GIT"', ["nobet", "jest"]),
    ("M7 gorev grubu kayıttan düşer", KA, "  gorev,      // A-26", "  // gorev,   // A-26", ["nobet", "jest", "kabuk"]),
    ("M8 GO: TRADE_COMPLETE yanlış varış", SE, "TRADE_COMPLETE: 'trade',", "TRADE_COMPLETE: 'lfaPlay',", ["nobet", "jest"]),
    ("M9 yedek sahte görev listesi", SE, "const quests = h.quests ?? [];", "const quests = h.quests ?? [{ code: 'Q0', title: 'Close a trade' } as never];", ["nobet"]),
    ("J1 claim sonrası yeniden okuma yok", DU, "    get().fetch().catch(() => undefined);\n    cuzdaniBayatlat();", "    cuzdaniBayatlat();", ["jest"]),
    ("J2 kutlama 1,6 sn'de sönmez", DU, "QUEST_KUTLAMA_MS = 1_600;", "QUEST_KUTLAMA_MS = 160_000;", ["jest"]),
    ("J3 bağlama gerekirken CLAIM çizilir", SE, "if (q.completed && baglamaGerekli(home)) {", "if (q.completed && baglamaGerekli(undefined)) {", ["jest"]),
    ("J4 hepsi alınmışken de ödül duvarı", SE, "{baglamaGerekli(h) && !hepsiAlindi ?", "{baglamaGerekli(h) ?", ["jest"]),
    ("J5 çift claim koruması yok", DU, "    if (get().claimingCode !== undefined) return;\n", "", ["jest"]),
    ("J6 kapalı yol offline der", RO, "durum: 'kapali'", "durum: 'offline'", ["nobet", "jest", "kabuk"]),
    ("J7 çıpa tüketilmez", AC, "    (navigation as unknown as { setParams: (p: object) => void }).setParams({ cipa: undefined });\n", "", ["jest"]),
    ("J8 60 sn bayatlık yok", DU, "Date.now() - son < QUEST_BAYATLIK_MS", "Date.now() - son < 0", ["jest"]),
    ("J9 403 bağlama dalı kaybolur", DU, "r.hata.kod === 'ACCOUNT_LINK_REQUIRED'", "r.hata.kod === 'LINK'", ["jest"]),
    ("J10 çözümleyici target tipini sormaz", SV, "if (!sayi(target) || !sayi(progress)", "if (!sayi(progress)", ["jest"]),
    ("J11 SkBosKok kapalıyı çizmez", BK, "if ((!tanim && durum !== 'kapali') || !ad) return null;", "if (!tanim || !ad) return null;", ["kabuk"]),
    ("J12 bilinmeyen metric'e GO", SE, "const hedef = GO_HEDEFI[q.metric];", "const hedef = GO_HEDEFI[q.metric] ?? 'trade';", ["jest"]),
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
