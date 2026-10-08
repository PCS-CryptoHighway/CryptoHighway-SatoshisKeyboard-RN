#!/usr/bin/env python3
"""Sunucu kapıları mutasyon koşusu (RN-cekmece-kapi + RN-kapi-2, 2026-10-08; elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir; listelenen HER denetçi (`nobet` = `cekmece_kapi.py`,
`jest` = `__tests__/cekmece-kapi`) KIRMIZI vermeli — biri yeşil kalırsa mutasyon YAŞADI sayılır.
Dosya her durumda geri yazılır; sonda `git status` temiz olmalı. Çıktı: n/n öldü.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
KA = "src/sk/kabuk/kapi.ts"
CE = "src/sk/kabuk/SkCekmece.tsx"
ME = "src/sk/kabuk/kabukMetin.ts"
TR = "src/localization/locales/tr.json"
SV = "src/sk/ekranlar/sezon/servis.ts"
RA = "src/sk/kabuk/SkRaySatiri.tsx"
KB = "src/sk/kabuk/SkKabuk.tsx"
HI = "src/sk/kabuk/his.ts"
FXA = "src/sk/fx/fx.ts"
SD = "src/sk/ekranlar/salon/durum.ts"
SS = "src/sk/ekranlar/salon/servis.ts"

NOBET = [sys.executable, "tools/nobet/cekmece_kapi.py"]
JEST = ["node_modules/.bin/jest", "--ci", "--silent", "__tests__/cekmece-kapi"]

M = [
    # (ad, dosya, eski, yeni, denetçiler)
    ("M1 okunmamış ORDERS açık sayılır", KA, "if (k.orders?.available !== true) s.add('orders');",
     "if (k.orders?.available === false) s.add('orders');", ["nobet", "jest"]),
    ("M2 VIP kapısı tablodan düşer", KA, "  vip: 'vip',\n", "", ["nobet", "jest"]),
    ("M3 DAILY QUESTS kapısı sabit açık", KA, "if (!gorevlerAcik(k.quest)) s.add('gunlukGorevler');",
     "if (false) s.add('gunlukGorevler');", ["nobet", "jest"]),
    ("M4 iOS'ta kapısız yola kapı uydurulur", KA, "  orders: 'orders',\n", "  orders: 'orders',\n  streakHub: 'vip',\n", ["nobet", "jest"]),
    ("M5 açılışta VIP tazelenmez", KA, "  useVipDeposu.getState().tazeyseGetir();\n", "", ["nobet", "jest"]),
    ("M6 kapalı satır basılır", CE, "disabled={!satirAcik}", "disabled={false}", ["nobet", "jest"]),
    ("M7 kapalı satır soluk değil", CE, "renk={satirAcik ? r.metin : r.soluk}", "renk={r.metin}", ["nobet", "jest"]),
    ("M8 CLOSED rozeti yerine ›", CE, "<SkYazi rol=\"rozet\" renk={r.soluk} tekSatir>{kabukMetin('kabuk.kapi.kapali')}</SkYazi>",
     "<SkYazi rol=\"satirMetni\" renk={r.soluk}>›</SkYazi>", ["nobet", "jest"]),
    ("M9 erişilebilirlik ipucu düşer", CE, "accessibilityHint={kapali ? kabukMetin('kabuk.kapi.ipucu') : undefined}",
     "accessibilityHint={undefined}", ["nobet", "jest"]),
    ("M10 çekmece açılınca kapılar okunmaz", CE, "if (acik) kapilariTazele();", "if (acik) undefined;", ["nobet", "jest"]),
    ("M11 ORDERS freni yok", KA, "ORDERS_BAYATLIK_MS = 45_000;", "ORDERS_BAYATLIK_MS = 0;", ["nobet", "jest"]),
    ("M12 TR rozeti iOS'tan sapar", TR, '"kapali": "KAPALI"', '"kapali": "KAPATILDI"', ["nobet", "jest"]),
    ("M13 VIP yanlış uçtan okunur", SV, "apiClient.get<unknown>('/vip/status')", "apiClient.get<unknown>('/vip/state')", ["nobet", "jest"]),
    ("J1 hata son okunanı siler", KA, "    .catch(() => undefined);\n};",
     "    .catch(() => queryClient.removeQueries({ queryKey: ORDERS_ANAHTAR.standings }));\n};", ["jest"]),
    ("J2 kapısız satırlar da kapanır", KA, "return k !== undefined && kapali.has(k);", "return kapali.size > 0;", ["jest"]),
    ("N1 EN yedeği iOS'tan sapar", ME, "'kabuk.kapi.kapali': 'CLOSED',", "'kabuk.kapi.kapali': 'SHUT',", ["nobet"]),
    # ── RN-kapi-2: kalan beş kapı + ray çipi kapalı rolü ──
    ("K1 CLASH kapısı tablodan düşer", KA, "  clash: 'clash',\n", "", ["nobet", "jest"]),
    ("K2 TRAIN bayrağı iOS adından sapar", KA, "train: 'SK_TRAIN_ENABLED',", "train: 'TRAIN_ENABLED',", ["nobet", "jest"]),
    ("K3 okunmamış bayrak seti açık sayılır", KA, "b !== undefined && bayrakAcikMi(b, ad)", "b === undefined || bayrakAcikMi(b, ad)", ["nobet", "jest"]),
    ("K4 okunmamış ARENA açık sayılır", KA, "if (k.arena?.available !== true) s.add('fightArena');",
     "if (k.arena?.available === false) s.add('fightArena');", ["nobet", "jest"]),
    ("K5 HIGHWAY PASS kapısı sabit açık", KA, "if (k.sezon?.available !== true) s.add('highwayPass');",
     "if (false) s.add('highwayPass');", ["nobet", "jest"]),
    ("K6 MINERIFT CLASH bayrağını okur", KA, "if (!bayrakAcik(k.bayraklar, KAPI_BAYRAGI.rift)) s.add('rift');",
     "if (!bayrakAcik(k.bayraklar, KAPI_BAYRAGI.clash)) s.add('rift');", ["nobet", "jest"]),
    ("K7 açılışta sezon tazelenmez", KA, "  useSezonDeposu.getState().tazeyseGetir();\n", "", ["nobet", "jest"]),
    ("K8 ARENA freni yok", SD, "const TAZELIK_MS = 60_000;", "const TAZELIK_MS = 0;", ["nobet", "jest"]),
    ("K9 kanca ARENA'yı gözlemez", KA, "  const arena = useArena(s => s.ev);\n", "  const arena = undefined;\n", ["nobet", "jest"]),
    ("K10 ARENA yanlış uçtan okunur", SS, "apiClient.get<ArenaEvi>('/fight-arena/home')", "apiClient.get<ArenaEvi>('/fight-arena/state')", ["nobet", "jest"]),
    ("K11 kapalı çip gider", RA, "onPress={() => { if (kapali) kapaliSoyle(cip); else { his('light'); cipGit(cip); } }}",
     "onPress={() => { his('light'); cipGit(cip); }}", ["nobet", "jest"]),
    ("K12 kapalı çip soluk (ikincil değil)", RA, "renk={etkin ? r.vurgu : kapali ? r.solukIkincil : r.soluk}",
     "renk={etkin ? r.vurgu : r.soluk}", ["nobet", "jest"]),
    ("K13 çip erişilebilirlik değeri düşer", RA, "accessibilityValue={{ text: kapali ? kabukMetin('kabuk.kapi.ipucu') : undefined }}",
     "accessibilityValue={{ text: undefined }}", ["nobet", "jest"]),
    ("K14 uyarı yerine hafif haptik", RA, "    his('uyari');\n", "    his('light');\n", ["nobet", "jest"]),
    ("K15 tost iletisi düşer", RA, "message: kabukMetin('kabuk.kapi.ipucu'), autoDismissMs", "message: '', autoDismissMs", ["nobet", "jest"]),
    ("K16 kapalı çip basılmaz (iOS söyler)", RA, "testID={`sk-cip-${cip.ad}`}\n",
     "testID={`sk-cip-${cip.ad}`}\n              disabled={kapali}\n", ["nobet", "jest"]),
    ("N2 kök belirişinde kapılar okunmaz", KB, "React.useEffect(() => { kapilariTazele(); }, []);", "React.useEffect(() => {}, []);", ["nobet"]),
    # A-5 (RN-toren-ses): eşleme adaptöre taşındı (`his.ts` → `fx.his`); çapa adaptörde.
    ("N3 uyarı haptiği darbe olur", FXA, "uyari: 'notificationWarning',", "uyari: 'impactMedium',", ["nobet"]),
]

DENETCI = {"nobet": NOBET, "jest": JEST}


def kos(ad):
    return subprocess.run(DENETCI[ad], cwd=KOK, capture_output=True, text=True).returncode


def main():
    # İsteğe bağlı: `python3 … M12 J1` yalnız bu önekli mutasyonları koşar (kesilen koşuyu sürdürmek için).
    secim = sys.argv[1:]
    liste = [m for m in M if not secim or any(m[0].split()[0] == s for s in secim)]
    olen = 0
    for ad, yol, eski, yeni, denetciler in liste:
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
        if all(k != 0 for k in sonuc.values()):
            olen += 1
            durum = "ÖLDÜ"
        else:
            durum = "YAŞADI"
        print(f"{ad}: {durum} ({', '.join(f'{d}={k}' for d, k in sonuc.items())})", flush=True)
    print(f"\nmutasyon {olen}/{len(liste)} öldü")
    temiz = subprocess.run(["git", "status", "--porcelain"], cwd=KOK, capture_output=True, text=True).stdout.strip()
    print("git status: temiz" if not temiz else f"git status: KİRLİ\n{temiz}")
    sys.exit(0 if olen == len(liste) and not temiz else 1)


if __name__ == "__main__":
    main()
