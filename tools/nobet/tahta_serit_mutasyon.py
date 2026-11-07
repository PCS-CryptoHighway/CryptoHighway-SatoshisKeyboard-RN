#!/usr/bin/env python3
"""BOARDS kökü mutasyon koşusu (RN-boards, Blok 110; elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI
vermeli — biri yeşil kalırsa mutasyon YAŞADI:
  `nobet` = `tools/nobet/tahta_serit.py` (iOS 2fc7dabd + Server 02904ccb + RN; RN Blok 214, önce 179 iOS 792aa12e + Server 220571a1 · iOS 93907ef7 + Server 4636f503)
  `jest`  = `src/sk/tahta`
Dosya her durumda geri yazılır.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()

TP = "src/sk/tahta/tipler.ts"
SV = "src/sk/tahta/servis.ts"
KV = "src/sk/tahta/kulvar.ts"
KE = "src/sk/tahta/SkBoardsKoku.tsx"
TE = "src/sk/tahta/SkKulvarTahtasi.tsx"
KA = "src/sk/tahta/SkKesimKayitlari.tsx"
RO = "src/sk/ekranlar/tahta/rotalar.ts"
TR = "src/sk/tahta/dil/tr.json"

TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "nobet": ["python3", "tools/nobet/tahta_serit.py"],
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "src/sk/tahta"],
}
NJ = ("nobet", "jest")

M = [
    # (ad, dosya, eski, yeni, denetçiler)
    # ── servis + DTO ──
    ("S1 LANE_NOT_INSTALLED dalı düştü (kurulmamış → kapalı)", SV,
     "  if (durum === 404 && h?.code === 'LANE_NOT_INSTALLED') return 'kurulmamis';\n", "", NJ),
    ("S2 kayıtlarda 404 → OFFLINE", SV,
     "  if (durum === 404) return 'kapali';\n  if (hesapIster(e)) return 'hesap';", "  if (durum === 404) return 'offline';\n  if (hesapIster(e)) return 'hesap';", NJ),
    # ── X47: iOS hesap / sınırlı / ret + oturumsuz kapı ──
    ("S8 hesap dalı düştü (401 · 409 ACCOUNT_REQUIRED → OFFLINE)", SV,
     "  if (hesapIster(e)) return 'hesap';\n", "", NJ),
    ("S9 429 sınırlı değil", SV,
     "  if (durum === 429) return 'sinirli';\n", "", NJ),
    ("S10 tanınmayan 4xx OFFLINE", SV,
     "  if (typeof durum === 'number' && durum >= 400 && durum <= 499) return 'istekReddi';\n", "", NJ),
    ("S11 oturumsuz kapı OFFLINE", SV,
     "return oturumsuz() ? { tur: 'oturumsuz' } : { tur: 'hata', hata: undefined };", "return { tur: 'hata', hata: undefined };", NJ),
    ("S12 401 hesap sayılmıyor", SV,
     "return h?.status === 401 || (h?.status === 409", "return (h?.status === 409", NJ),
    ("S3 çözülemeyen tablo → OFFLINE", SV,
     "return veri === undefined ? { tur: 'okunamadi' } : { tur: 'tahta', veri };", "return veri === undefined ? { tur: 'offline' } : { tur: 'tahta', veri };", NJ),
    ("S4 seçilen kulvar sorguya gitmiyor", SV,
     "lane ? { params: { lane } } : undefined", "lane ? { params: { lane: 'play' } } : undefined", NJ),
    ("S5 bozuk ödül cevabı düşürmüyor", TP,
     "return reward ? { ...satir, reward } : undefined;", "return reward ? { ...satir, reward } : satir;", ("jest",)),
    ("S6 Int alanı kesir kabul ediyor", TP,
     "const tam = (v: unknown): v is number => sayi(v) && Number.isInteger(v);", "const tam = (v: unknown): v is number => sayi(v);", ("jest",)),
    ("S7 kök kapısı oyuncusuz kulvarı açık sayıyor", TP,
     "sayi(l.players) && l.players > 0)", "sayi(l.players) && l.players >= 0)", NJ),
    # ── kulvar + metin ──
    ("K1 ödül hücresi H2O VE gold ister", KV,
     "if (!(r.h2o > 0 || r.gold > 0)) return null;", "if (!(r.h2o > 0 && r.gold > 0)) return null;", NJ),
    ("K2 KEYS ikinci biçimleyiciden (2 hane)", KV,
     "if (r.key > 0) return keysMetni(r.key, dil);", "if (r.key > 0) return `${(r.key / 1e8).toFixed(2)} KEYS`;", NJ),
    ("K3 Volume sunucuya soruluyor", KV,
     "    case 'volume':\n    case 'winRate':\n      return null;\n    default:\n      return k;", "    case 'winRate':\n      return null;\n    default:\n      return k;", NJ),
    ("K4 ALL TIME sunucuya soruluyor", KV,
     "        case 'tumZamanlar':\n          return null;", "        case 'tumZamanlar':\n          return k;", NJ),
    ("K5 kesim satırı H2O'yu düşürdü", KV,
     "  if (k.h2o > 0) parcalar.push(tahtaTf('sk.kesimKayit.h2oArti', hane(k.h2o, dil, 2)));\n", "", NJ),
    ("K6 bilinmeyen kulvar kimliği sunucu label'ı yerine ham kimlik", KV,
     "    default:\n      return s.label;", "    default:\n      return s.lane;", ("jest",)),
    ("K7 Team dönemli sayıldı", KV,
     "k === 'tradeAvg' || k === 'account';", "k === 'tradeAvg' || k === 'account' || k === 'team';", NJ),
    ("K8 TR dil tablosu Server'dan kaydı", TR,
     '"sk.boards.sirada": "%@ SIRALANDI"', '"sk.boards.sirada": "%@ SIRALAMADA"', NJ),
    # ── ekran ──
    ("E1 WINNER RECORDS Craft koşulsuz", TE,
     "kayitlar={sonKayitVar && donemli}", "kayitlar={sonKayitVar}", NJ),
    ("E2 tablo hata-durur kalktı", TE,
     "      if (yeni.tur !== 'tahta') return;\n", "", NJ),
    ("E3 kayıtlar hata-durur kalktı", KE,
     "      if (yeni.tur !== 'kayitlar') return;\n", "", NJ),
    ("E4 kart tablonun üstünde", KE,
     "          <SkKulvarTahtasi sonKayitVar={sonKayitVar} />\n          <SkKesimKayitlari hal={kesim} />",
     "          <SkKesimKayitlari hal={kesim} />\n          <SkKulvarTahtasi sonKayitVar={sonKayitVar} />", ("nobet",)),
    ("E5 kart 8 kayıt", KA, "kayitlar.slice(0, 6)", "kayitlar.slice(0, 8)", NJ),
    ("E6 ödül hücresi yerelden", TE,
     "const odul = odulMetni(satir.reward, dil);", "const odul = odulMetni({ key: 0, h2o: 1, gold: 1 }, dil);", NJ),
    ("E7 tablo tutulmayan seçimde istek", TE,
     "lane === null ? { tur: 'tahtaYok' } : await tahtaOku(lane)", "await tahtaOku(lane ?? undefined)", NJ),
    ("E8 satır sunucunun EN summary'sini basıyor", KA,
     "{kesimSatiri(k, dil)}", "{(k as unknown as { summary?: string }).summary ?? kesimSatiri(k, dil)}", ("nobet",)),
    ("E9 yol gerçek ekrana açılmıyor", RO,
     "    skBoards: { rota: TAHTA_ROTALARI.skBoards },\n", "", ("nobet",)),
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
