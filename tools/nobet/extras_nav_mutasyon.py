#!/usr/bin/env python3
"""Activity EXTRAS mutasyon koşusu (RN Blok 158; elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI
vermeli — biri yeşil kalırsa mutasyon YAŞADI. `Y*` satırları sahte pozitif
sınavıdır: davranışı değiştirmeyen düzenlemede HER denetçi YEŞİL kalmalı.
  `nobet` = `tools/nobet/extras_nav.py` (`SK_IOS_KOK`/`SK_IOS_REF` ortamdan; iOS 72a330b9)
  `jest`  = `__tests__/extras-nav/kartlar.test.tsx`
  `sira`  = `__tests__/quest-serit/activity.test.tsx` (Activity sırası)
  `his`   = `tools/nobet/his_rol.py`
Dosya her durumda geri yazılır. Koşu sürerken bu dosyalar düzenlenmez.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
D = "src/screens/ActivityScreen/components/EkstraKartlar/"
ORDER, GUNLUK, OYUN = D + "OrderVarligiKarti.tsx", D + "GunlukGorevKarti.tsx", D + "OyunModulleriKarti.tsx"
EKRAN = "src/screens/ActivityScreen/index.tsx"
HESAP = "src/sk/ekranlar/aktivite/ekstra.ts"
KURAL = "src/sk/ekranlar/ilerleme/kurallar.ts"
TIP = "src/sk/ekranlar/ilerleme/tipler.ts"
GGE = "src/sk/ekranlar/ilerleme/GunlukGorevEkrani.tsx"
TR = "src/sk/ekranlar/ilerleme/dil/tr.json"
AYNA = "tools/sk-kabuk/bilgi-ayna.mjs"
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "nobet": ["python3", "tools/nobet/extras_nav.py"],
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "__tests__/extras-nav/kartlar.test.tsx"],
    "sira": ["node_modules/.bin/jest", "--ci", "--silent", "__tests__/quest-serit/activity.test.tsx"],
    "his": ["python3", "tools/nobet/his_rol.py"],
}
NJ = ("nobet", "jest")
M = [
    # (ad, dosya, eski, yeni, denetçiler)
    # Yer
    ("P1 Order Quest'ten önce", EKRAN, "        <OrderVarligiKarti />\n        <GunlukGorevKarti />\n", "        <GunlukGorevKarti />\n        <OrderVarligiKarti />\n", ("nobet", "sira")),
    ("P2 Games son kart değil", EKRAN, "        <CryptoMarketCard onPress={handleOpenMarket} />\n        <OyunModulleriKarti />\n",
     "        <OyunModulleriKarti />\n        <CryptoMarketCard onPress={handleOpenMarket} />\n", ("nobet", "sira")),
    # Kapılar (ZERO LAW / sıfır iz)
    ("K1 Order kapısı me.order sıralamada mı bakmaz", HESAP, "  if (!s.orders.some(o => o.order === me.order)) return null;\n", "", NJ),
    ("K2 Order kapısı available bakmaz", HESAP, "if (!s || !s.available || !s.me || !s.orders) return null;", "if (!s || !s.me || !s.orders) return null;", NJ),
    ("K3 Daily görev yokken sahte kart", GUNLUK, "  if (!gorev) return null;\n\n  const m = gorev.modifier;", "  const m = gorev?.modifier ?? { id: '', title: '', description: '', bonusMultiplier: 1, targetScore: 0 };", NJ),
    ("K4 Games kapalıyken çizilir", OYUN, "  if (ev?.available !== true) return null;\n", "", NJ),
    ("K5 Daily okuma tetiklenmez", GUNLUK, "  useEffect(() => {\n    gorevOku();\n  }, [gorevOku]);\n", "", ("jest",)),
    ("K6 Games okuma tetiklenmez", OYUN, "  useEffect(() => {\n    bayatsaGetir();\n  }, [bayatsaGetir]);\n", "", ("jest",)),
    # Hesap
    ("H1 puan 0 rakam basar", HESAP, "me.points > 0 ?", "me.points >= 0 ?", NJ),
    ("H2 oyuncunun kişisel sırası", HESAP, "const sira = (ix < 0 ? 0 : ix) + 1;", "const sira = me.rank ?? (ix < 0 ? 0 : ix) + 1;", ("jest",)),
    ("H3 üye 0'da The Convergence düşer", HESAP, "  return uye > 0\n", "  return uye >= 0\n", ("jest",)),
    ("H4 halk adı kayar", HESAP, "        return t('purchase.orders.people.tempest');", "        return t('purchase.orders.people.tetsu');", ("jest",)),
    ("H5 nötr çarpan çip basar", HESAP, "m.bonusMultiplier !== 1 && m.bonusMultiplier > 0", "m.bonusMultiplier > 0", NJ),
    ("H6 sıfır çarpan çip basar", HESAP, "m.bonusMultiplier !== 1 && m.bonusMultiplier > 0", "m.bonusMultiplier !== 1", NJ),
    ("H7 altın tabanın altına da", HESAP, "export const carpanAltinMi = (m: GunlukModifier): boolean => m.bonusMultiplier > 1;",
     "export const carpanAltinMi = (m: GunlukModifier): boolean => m.bonusMultiplier !== 1;", NJ),
    ("H8 sayaç okunamazsa tire", GUNLUK, "{kalan === null ? t('daily.card.syncing') : saat(kalan)}", "{kalan === null ? '—' : saat(kalan)}", NJ),
    ("H9 iOS'ta olmayan söz", HESAP, "  utc: 'UTC',", "  utc: 'UTC+0',", NJ),
    ("H10 sabit EN söze geri döner (iOS 163)", HESAP, ": t('orders.presence.mine.zero');", ": 'your first mark awaits';", NJ),
    # TR alanı (aynı rol)
    ("T1 TR gövde EN'e düşer", KURAL, "dil === 'tr' ? m.tr?.description ?? '—' : m.description", "dil === 'tr' ? m.tr?.description ?? m.description : m.description", NJ),
    ("T2 çözücü tr'yi atar", TIP, "  if (nesne(v.tr) && metin(v.tr.title) && metin(v.tr.description)) m.tr = { title: v.tr.title, description: v.tr.description };\n", "", NJ),
    ("T3 Daily ekranı ham ad basar", GGE, "{ color: metin }]}>{gosterilenAd(m, dilKodu())}</Text>", "{ color: metin }]}>{m.title}</Text>", ("nobet",)),
    ("T4 kart ham gövde basar", GUNLUK, "{gosterilenAciklama(m, dil)}", "{m.description}", NJ),
    ("T5 TR katalog satırı kayar", TR, '"orders.youAre": "SEN · %@"', '"orders.youAre": "SİZ · %@"', NJ),
    # Dokunuş + his
    ("D1 Order yanlış yola", ORDER, "yolYurut('orders',", "yolYurut('games',", NJ),
    ("D2 Daily sesi düşer", GUNLUK, "          fx.eylem('tab', 'light');\n", "", NJ),
    ("D3 Games hissi medium", OYUN, "            fx.his('light');", "            fx.his('medium');", ("nobet", "jest", "his")),
    ("D4 Order düğme rolü düşer", ORDER, '          accessibilityRole="button"\n', "", ("nobet",)),
    ("D5 Order select sesi düşer", ORDER, "            fx.eylem('select');\n", "", NJ),
    # ⓘ
    ("B1 bilgi aynası ch almaz", AYNA, "'bar', 'ch'].flatMap", "'bar'].flatMap", ("nobet",)),
    # Sahte pozitif sınavı (YEŞİL kalmalı)
    ("Y1 kapı eşdeğer yazım", HESAP, "if (!s.orders.some(o => o.order === me.order)) return null;", "if (!s.orders.find(o => o.order === me.order)) return null;", ("nobet", "jest")),
    ("Y2 altın eşdeğer karşılaştırma", HESAP, "export const carpanAltinMi = (m: GunlukModifier): boolean => m.bonusMultiplier > 1;",
     "export const carpanAltinMi = (m: GunlukModifier): boolean => 1 < m.bonusMultiplier && m.bonusMultiplier > 1;", ("nobet", "jest")),
]


def kos(komut):
    return subprocess.run(komut, cwd=KOK, capture_output=True, text=True).returncode


def main():
    secim = sys.argv[1:]
    liste = [m for m in M if not secim or any(m[0].split()[0] == s for s in secim)]
    olen = gecersiz = 0
    for ad, yol, eski, yeni, denetciler in liste:
        sahte = ad.startswith("Y")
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
        if sahte:
            kirmizi = [d for d, k in sonuc.items() if k != 0]
            if kirmizi:
                print(f"{ad}: SAHTE POZİTİF ({', '.join(kirmizi)} kırmızı)", flush=True)
            else:
                olen += 1
                print(f"{ad}: yeşil kaldı ✓", flush=True)
            continue
        yasayan = [d for d, k in sonuc.items() if k == 0]
        if yasayan:
            print(f"{ad}: YAŞADI ({', '.join(yasayan)} yeşil)", flush=True)
        else:
            olen += 1
            print(f"{ad}: öldü ({', '.join(f'{d}={k}' for d, k in sonuc.items())})", flush=True)
    print(f"\nTUTTU {olen}/{len(liste)} · geçersiz {gecersiz}")
    temiz = subprocess.run(["git", "status", "--porcelain", "--", "src", "tools/sk-kabuk"], cwd=KOK, capture_output=True, text=True).stdout.strip()
    print("ağaç: temiz" if not temiz else f"ağaç KİRLİ:\n{temiz}")
    sys.exit(0 if olen == len(liste) and not temiz else 1)


if __name__ == "__main__":
    main()
