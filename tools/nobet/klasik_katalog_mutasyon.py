#!/usr/bin/env python3
"""LFA Classic kataloğu Server'dan — mutasyon koşusu (RN Blok 299 · KARAR 106; elle koşulur, nöbet değil).
Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant GEÇERSİZ sayılır
(öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI vermeli — biri yeşil kalırsa mutasyon
YAŞADI. C* kontrolleri eşdeğer değişikliktir: hepsi YEŞİL kalmalı. Dosya her durumda geri yazılır.
Koşu sürerken bu dosyalar düzenlenmez.
  `nobet` = `tools/nobet/klasik_katalog.py` (Server kökü `SK_SUNUCU_KOK` — Blok 300 ağacı)
  `jest`  = `src/sk/lfa/__tests__` + `src/store/LFA/__tests__/ekran.test.tsx` + `__tests__/truemind-ekipman`
  (M33–M38: N11 künye ucu + minStats, K4 Blok 314; M24–M28: N10 bilgi kartı gövdeleri, K3 Blok 309; M19–M23: N9 rozet pasif adı, Server Blok 304 `passiveName`; `SK_SUNUCU_KOK` = Server-rozet-304)
N7 (Server game DTO `level`) Server ağacında durur; bu depodan mutasyonla sınanmaz (Server
`tools/nobet/lfa_seviye_300_mutasyon.py` 11/11 ölçer). Ölçüm dışı: Server deposu.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
KAT = "src/sk/lfa/klasikKatalog.ts"
EKR = "src/screens/LFAScreen/index.tsx"
DON = "src/screens/LfaEquipmentScreen/index.tsx"
SLA = "src/components/LFA/SlashFX.tsx"
SAB = "src/constants/items.ts"
SRV = "src/services/inventory/inventory.service.ts"
ROZ = "src/sk/lfa/rozetPasif.ts"
UYK = "src/sk/lfa/usePasifUykuBildirimi.ts"
AKT = "src/screens/ActivityScreen/components/EkipmanBolumu/index.tsx"
LE = "src/localization/locales/en.json"
LT = "src/localization/locales/tr.json"
VEK = "src/sk/lfa/__tests__/__vektor__/sunucu-katalog.json"
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "nobet": ["python3", "tools/nobet/klasik_katalog.py"],
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "src/sk/lfa/__tests__", "src/store/LFA/__tests__/ekran.test.tsx",
             "__tests__/truemind-ekipman"],
}
NJ = ("nobet", "jest")
N = ("nobet",)
J = ("jest",)
M = [
    # (ad, dosya, eski, yeni, denetçiler)
    ("M1 kozmetik haritaya hayalet CPS_MASTER", KAT,
     "  APS_MASTER: { ikon: '⚡', renk: '#00BFFF' },",
     "  APS_MASTER: { ikon: '⚡', renk: '#00BFFF' },\n  CPS_MASTER: { ikon: '⚡', renk: '#00BFFF' },", NJ),
    ("M2 SlashFX yerel kataloğu yeniden okur", SLA,
     "import { klasikSus } from '../../sk/lfa/klasikKatalog';",
     "import { klasikSus } from '../../sk/lfa/klasikKatalog';\nimport { LFA_ITEMS } from '../../constants/items';\nexport const eskiKatalog = LFA_ITEMS;", N),
    ("M3 LFA_ITEMS @deprecated işareti düşer", SAB,
     "/** @deprecated KARAR 106: 4 karttan 3'ü Server'da olmayan hayalet; katalog `sk/lfa/klasikKatalog` (Server). Okuyucu 0, silme Reader. */\n",
     "", N),
    ("M4 yerel stat adı geri gelir (cpsMaxLimit)", KAT,
     "/** Künye cümlesi oyuncunun dilinde",
     "const cpsMaxLimit = 5;\nexport const yerelTavan = cpsMaxLimit;\n/** Künye cümlesi oyuncunun dilinde", N),
    ("M5 koddan ad üretilir (split)", KAT,
     "      ad: esyaAdi(s.itemCode, s.name),",
     "      ad: esyaAdi(s.itemCode, s.name ?? s.itemCode.split('_').join(' ')),", NJ),
    ("M6 stat satırı künye yerine literal item_stats. etiketi", EKR,
     "                        {kunyeCumlesi}\n",
     "                        {t('item_stats.aps_bonus')}\n", NJ),
    ("M7 yetim dil anahtarı yeniden okunur (statFire)", EKR,
     "                  {t('lfa.screen.notOwned')}",
     "                  {t('lfa.items.statFire')}", NJ),
    ("M8 jest vektörü Server'dan kayar (APS ölçeği 2)", VEK,
     '"apsBonus": 0\n      },\n      "standardScaling": 1.0,',
     '"apsBonus": 0\n      },\n      "standardScaling": 2.0,', NJ),
    ("M9 harita ucu çağrılmaz (yol değişir)", SRV,
     "      `/users/${userId}/items/harita`,",
     "      `/users/${userId}/items/haritam`,", N),
    ("M10 ateş satırı hayalet koda döner", EKR,
     "equippedItems[ATES_KODU] !== undefined",
     "equippedItems['ITM_104'] !== undefined", N),
    ("M11 LFA düşüşü süzgeci kalkar", KAT,
     "    if (!bp || !kanallar.some(k => k.id === LFA_DUSUS_KANALI)) continue;",
     "    if (!bp) continue;", J),
    ("M12 kuşanılı yuva sırası kalkar", KAT,
     "  return [...kusanili, ...bosta, ...yok];",
     "  return [...sahipKartlari, ...yok];", J),
    ("M13 seviye bilinmezse 0 (ZERO LAW ihlali)", KAT,
     "const seviye = (n: number | null | undefined): number | null => (yuvaMi(n) ? n : null);",
     "const seviye = (n: number | null | undefined): number | null => (yuvaMi(n) ? n : 0);", J),
    ("M14 blueprint dışı sahip satırı listeye girer", KAT,
     "    const bp = bpBul(s.itemCode);\n    if (!bp) continue;",
     "    const bp = bpBul(s.itemCode) ?? bpBul('APS_MASTER');\n    if (!bp) continue;", J),
    ("M15 sahip olunan kod 'sahip değilsin' de çizilir", KAT,
     "    if (!h || h.sahip || !dolu(h.itemCode) || sahipKodlar.has(h.itemCode)) continue;",
     "    if (!h || h.sahip || !dolu(h.itemCode)) continue;", J),
    ("M16 kanal satırı dili sabit EN", KAT,
     "  dil === 'tr' ? `${k.adTr} · ${k.satirTr}` : `${k.ad} · ${k.satir}`;",
     "  `${k.ad} · ${k.satir}`;", J),
    ("M17 katalog yerel stat hesabına döner (künye yerine)", KAT,
     "import { esyaAdi } from './rozetPasif';",
     "import { esyaAdi } from './rozetPasif';\nimport { calculateItemStats } from '../../utils/refinementUtils';\nexport const yerelStat = calculateItemStats;", N),
    ("M18 Equipment set listesi sabit üçlüye döner", DON,
     "              {kartlar.map(kart => {",
     "              {kartlar.filter(k => ['FIRE_MASTER', 'APS_MASTER', 'OMEGATSU_MASTER'].includes(k.itemCode)).map(kart => {", J),
    ("M19 pasifAdi sırası ters (liste adı passiveName'den önce)", ROZ,
     "  if (typeof r.passiveName === 'string' && r.passiveName.trim() !== '') return r.passiveName;\n  return typeof ad === 'string' && ad.trim() !== '' ? ad : null;",
     "  if (typeof ad === 'string' && ad.trim() !== '') return ad;\n  return typeof r.passiveName === 'string' && r.passiveName.trim() !== '' ? r.passiveName : null;", NJ),
    ("M20 pasif satırı passiveName'i atlar", ROZ,
     "  const parcalar = [esyaAdi(r.itemCode, pasifAdi(r, ad))];",
     "  const parcalar = [esyaAdi(r.itemCode, ad)];", NJ),
    ("M21 uyku toast'ı passiveName'i atlar", UYK,
     "{ item: esyaAdi(rozet.itemCode, pasifAdi(rozet, ad)) }",
     "{ item: esyaAdi(rozet.itemCode, ad) }", NJ),
    ("M22 LFA Badge sabit rozet adına döner", DON,
     "?? t('lfa.equipment.badgeTitle') // KARAR 105",
     "?? t('lfa.equipment.defaultBadgeName') // KARAR 105", NJ),
    ("M23 Activity rozet kartı passiveName'i atlar", AKT,
     "{aktif.itemCode ? pasifAdi(aktif) ?? pasifEsyaAdi(",
     "{aktif.itemCode ? pasifEsyaAdi(", NJ),
    # K3 · RN Blok 309: bilgi kartı gövdeleri ↔ Server künye (N10)
    ("M24 TR APS gövdesi limit'e döner", LT, "— tavan, eşyanın seviyesi kadar APS.", "— limit, eşyanın seviyesi kadar APS.", N),
    ("M25 EN APS gövdesi eski CPT iddiası", LE, "Each APS adds +100% to a strike's combo, ceiling", "Raises the combo-per-action limit, ceiling", N),
    ("M26 TR Fire gövdesi on APS kuralını düşürür", LT, "on APS bir yığın besler", "saniyede 10 eylem bir yığın", N),
    ("M27 EN Omegatsu gövdesi en az 1x'i düşürür", LE, "by the item's level (at least 1x)", "by the item's level", N),
    ("M28 Mini gövde kısa ada döner", LT, "Fire Master eşyası kuşanılıysa", "Fire eşyası kuşanılıysa", N),
    # Onay 35: eski yanlış iddialar geri gelirse 🔴
    ("M29 TR Fire gövdesi 'dokunuş olmazsa söner'e döner", LT,
     "Yığınlar ilk yığından 100 saniye sonra söner; Ultimate hepsini tüketir.\",",
     "Yığın 100 saniye dokunuş olmazsa söner.\",", N),
    ("M30 TR Omegatsu gövdesi sıra vaadine döner", LT,
     "Liderlik tablosu skoru fazdaki çiğ dokunuş sayısıdır; çarpan onu oynatmaz.",
     "Daha yüksek skor seni daha iyi bir liderlik tablosu sırasına çıkarır.", N),
    # Blok 299 eki: Server 310 künye APS cümlesi
    ("M31 TR APS gövdesi eski 'kadar bonus hasar'a döner", LT,
     "Her APS vuruşun kombosuna +%100 ekler — tavan, eşyanın seviyesi kadar APS.",
     "APS'in kadar bonus hasar — tavan, eşyanın seviyesi kadar APS. Her APS vuruşun kombosuna +%100 ekler — tavan.", N),
    ("M32 EN APS gövdesi eski iddiaya döner", LE,
     "Each APS adds +100% to a strike's combo, ceiling",
     "Bonus damage equal to your APS. Each APS adds +100% to a strike's combo, ceiling", N),
    # K4 · RN Blok 314: künye ucu + minStats (N11; KARAR 109)
    ("M33 künye seviye eşleşmesi kalkar (başka kopyaya cümle)", KAT,
     "  if (sahip ? !(k.sahip && k.level === level) : k.sahip) return null;",
     "  if (!sahip && k.sahip) return null;", J),
    ("M34 RN minStats tabanı uygulanmaz (Reforge OMEGATSU L0 = 0)", "src/utils/refinementUtils.ts",
     "    finalStats[stat] = taban === undefined ? deger : Math.max(taban, deger);",
     "    finalStats[stat] = taban === undefined ? deger : deger;", J),
    ("M35 künye dili sabit EN", KAT,
     "kart.kunye ? (dil === 'tr' ? kart.kunye.cumle.tr : kart.kunye.cumle.en) : null;",
     "kart.kunye ? kart.kunye.cumle.en : null;", J),
    ("M36 sahip olunmayan kartın künyesi düşer", KAT,
     "      kunye: kunyeBul(kunye, h.itemCode, false, null),",
     "      kunye: null,", J),
    ("M37 künye ucu çağrılmaz (yol değişir)", SRV,
     "      `/users/${userId}/items/kunye/lfa`,",
     "      `/users/${userId}/items/kunye/lfa2`,", N),
    ("M38 jest vektörü künye şablonu Server'dan kayar", VEK,
     "\"sablonEN\": \"Inside Omegatsu the chain multiplies {n}x.\"",
     "\"sablonEN\": \"Inside Omegatsu the chain multiplies {n}x!\"", N),
    ("C1 kontrol: yorum sözcüğü", KAT,
     "/** Kanal satırı oyuncunun dilinde:", "/** Kanal satırı oyuncunun DİLİNDE:", ()),
    ("C2 kontrol: süs sırası", KAT,
     "  ATACK_MASTER: { ikon: '⚔️', renk: '#FF0033' },\n  PRISM_REFRACTOR: { ikon: '💠', renk: '#9933FF' },",
     "  PRISM_REFRACTOR: { ikon: '💠', renk: '#9933FF' },\n  ATACK_MASTER: { ikon: '⚔️', renk: '#FF0033' },", ()),
]


def oku(p):
    with open(os.path.join(KOK, p), encoding="utf-8") as f:
        return f.read()


def yaz(p, s):
    with open(os.path.join(KOK, p), "w", encoding="utf-8") as f:
        f.write(s)


def kos(cmd):
    return subprocess.run(cmd, cwd=KOK, capture_output=True, text=True).returncode


def main():
    if not os.environ.get("SK_SUNUCU_KOK"):
        print("⚪ SK_SUNUCU_KOK (Server Blok 300 ağacı) verilmedi — mutasyon ölçülemez")
        sys.exit(2)
    print("taban:", {k: kos(v) for k, v in DENETCI.items()}, "tsc", kos(TSC))
    oldu = yasadi = gecersiz = kontrol_kirmizi = 0
    for ad, dosya, eski, yeni, denetciler in M:
        orijinal = oku(dosya)
        if eski not in orijinal:
            print(f"?? {ad}: çapa bulunamadı ({dosya})")
            gecersiz += 1
            continue
        yaz(dosya, orijinal.replace(eski, yeni, 1))
        try:
            if kos(TSC) != 0:
                print(f"-- {ad}: derlenmedi → GEÇERSİZ")
                gecersiz += 1
                continue
            sonuc = {k: kos(DENETCI[k]) for k in (denetciler or DENETCI.keys())}
            if not denetciler:  # kontrol: hepsi yeşil kalmalı
                if all(v == 0 for v in sonuc.values()):
                    print(f"ok {ad}: yeşil kaldı {sonuc}")
                else:
                    print(f"!! {ad}: KONTROL KIRMIZI {sonuc}")
                    kontrol_kirmizi += 1
                continue
            if all(v != 0 for v in sonuc.values()):
                print(f"++ {ad}: öldü {sonuc}")
                oldu += 1
            else:
                print(f"!! {ad}: YAŞADI {sonuc}")
                yasadi += 1
        finally:
            yaz(dosya, orijinal)
    print("geri alma tabanı:", {k: kos(v) for k, v in DENETCI.items()})
    print(f"SONUÇ: öldü {oldu} · yaşadı {yasadi} · geçersiz {gecersiz} · kontrol kırmızı {kontrol_kirmizi}")
    sys.exit(0 if yasadi == 0 and gecersiz == 0 and kontrol_kirmizi == 0 else 1)


if __name__ == "__main__":
    main()
