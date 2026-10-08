#!/usr/bin/env python3
"""Çekmece sunucu kapıları mutasyon koşusu (RN-cekmece-kapi, 2026-10-08; elle koşulur, nöbet değil).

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
