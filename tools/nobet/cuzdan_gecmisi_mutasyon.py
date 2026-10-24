#!/usr/bin/env python3
"""Cüzdan geçmişi (RN Blok 364, KARAR 115 S4) mutasyon koşusu — elle koşulur, nöbet değil.

Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant GEÇERSİZ sayılır
(öldü sayılmaz; macOS notu: derlenmeyen mutant jest'i "0 total" ile askıda bırakır). Derlenenlerde
listelenen HER denetçi KIRMIZI vermeli — biri yeşil kalırsa mutasyon YAŞADI:
  `nobet` = `tools/nobet/cuzdan_gecmisi.py` (Server kökü `SK_SERVER_DIR`/`SK_SERVER_REF`, web `SK_WEB_DIR`)
  `jest`  = `src/sk/cuzdan/__tests__/hareket.test.tsx`
Y* = sahte pozitif sınavı: anlamı değiştirmeyen düzenleme, iki denetçi de YEŞİL kalmalı.
Nöbet YÜZEYİ ve SÖZLEŞMEYİ ölçer (kart yeri · alan · anahtar · etiket kapsamı · defter); dal anlamı
(hangi hâl, işaret, biçim) jest'in işidir. Dosya her durumda geri yazılır. Koşu sürerken bu
dosyalar düzenlenmez (mutation-concurrent-edit-loss).
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
EKRAN = "src/screens/Profiles/WalletScreen/index.tsx"
SOZ = "src/sk/paket/sozlesme.ts"
USTBAR = "src/sk/kabuk/ustBarOzeti.ts"
HAREKET = "src/sk/cuzdan/hareket.ts"
KART = "src/sk/cuzdan/SkCuzdanHareketleri.tsx"
EN = "src/sk/cuzdan/dil/en.json"
TR = "src/sk/cuzdan/dil/tr.json"
DEFTER = "tools/i18n/onaysiz_tr.txt"
KUME = "tools/nobet/onaysiz_364.py"
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "nobet": ["python3", "tools/nobet/cuzdan_gecmisi.py"],
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "src/sk/cuzdan/__tests__/hareket.test.tsx"],
}
NJ = ("nobet", "jest")
J = ("jest",)
N = ("nobet",)
M = [
    # (ad, dosya, eski, yeni, denetçiler)
    # H1 — yüzey
    ("K1 Wallet ekranı ACTIVITY kartını çizmez", EKRAN, "        <SkCuzdanHareketleri />\n", "", N),
    ("K2 kart Item kartının üstüne kayar", EKRAN,
     "        {/* ── 3d. Item ───────────────────────────────── */}\n",
     "        <SkCuzdanHareketleri />\n        {/* ── 3d. Item ───────────────────────────────── */}\n", N),
    ("K3 ⓘ hiç çizilmez", KART, "        {sk ? <SkBilgiDugmesi kimlik={BILGI_KIMLIGI} /> : null}\n", "", NJ),
    ("K4 ⓘ başka sayfaya bağlanır", KART, "const BILGI_KIMLIGI = 'wallet.activity';", "const BILGI_KIMLIGI = 'wallet.keys';", NJ),
    # H2 — sözleşme
    ("K5 activity çözülmez (alan düşer)", SOZ, "  const activity = hareketListesiCoz(v.activity);", "  const activity = hareketListesiCoz(undefined);", J),
    ("K6 bozuk satır sessizce atlanır", SOZ,
     "  return satirlar.some(s => s === undefined) ? SAKAT : (satirlar as CuzdanHareketi[]);",
     "  return satirlar.filter(s => s !== undefined) as CuzdanHareketi[];", J),
    ("K7 eksik usdCents 0 sayılır", SOZ,
     "  if (!nesne(v) || !dize(v.kind) || !tamSayi(v.usdCents) || !tamSayi(v.gold)) return undefined;\n  const ms = an(v.createdAt);",
     "  if (!nesne(v) || !dize(v.kind) || !tamSayi(v.gold)) return undefined;\n  if (!tamSayi(v.usdCents)) (v as { usdCents: unknown }).usdCents = 0;\n  if (!tamSayi(v.usdCents)) return undefined;\n  const ms = an(v.createdAt);", J),
    ("K8 activity alanı yokken boş liste uydurulur", SOZ,
     "  if (v === undefined || v === null) return undefined;\n  if (!Array.isArray(v)) return SAKAT;",
     "  if (v === undefined || v === null) return [];\n  if (!Array.isArray(v)) return SAKAT;", J),
    # H3 — BİR istek
    ("K9 kart kendi anahtarıyla ikinci istek atar", HAREKET, "    queryKey: [SK_CUZDAN_ANAHTARI, uid],", "    queryKey: ['sk-cuzdan-gecmisi', uid],", NJ),
    ("K10 üst çubuk kendi okuyucusuna döner", USTBAR, "    queryFn: skCuzdanOku,", "    queryFn: () => govdeOku(apiClient.get('/sk/wallet')),", N),
    # H4 — etiket
    ("K11 bilinmeyen tür ham kod adı basar", HAREKET,
     "  cT(TUR_ANAHTARI + kind) ?? cT(TUR_ANAHTARI + 'other') ?? kind;",
     "  cT(TUR_ANAHTARI + kind) ?? kind;", J),
    ("K12 görünür tür etiketini yitirir (EN)", EN, '  "cuzdan.hareket.tur.LFA_HARVEST": "Laser Yield",\n', "", NJ),
    ("K13 iz türü etiket alır", EN, '  "cuzdan.hareket.tur.other": "Game activity",', '  "cuzdan.hareket.tur.TRIAL_GRANT": "Trial",\n  "cuzdan.hareket.tur.other": "Game activity",', N),
    ("K14 TR etiketi defterden kayar", TR, '"cuzdan.hareket.tur.LFA_HARVEST": "Laser Verimi"', '"cuzdan.hareket.tur.LFA_HARVEST": "Lazer verimi"', NJ),
    ("K15 web sözünden sapar (EN)", EN, '"cuzdan.hareket.tur.SK_STARTER_PACK": "Starter pack"', '"cuzdan.hareket.tur.SK_STARTER_PACK": "Starter Pack"', NJ),
    ("K25 iOS sözünden sapar (EN, yalnız iOS'ta olan tür)", EN, '"cuzdan.hareket.tur.SK_COIN_KASA_BUY": "Live price desk buy"', '"cuzdan.hareket.tur.SK_COIN_KASA_BUY": "Vault buy"', N),
    ("K26 onay 63 §B TR değeri iOS 293dcad6 eskisine döner", TR, '"cuzdan.hareket.tur.SK_LEGEND_SHIELD": "Günlük kalkan"', '"cuzdan.hareket.tur.SK_LEGEND_SHIELD": "Satoshi\'s Keyboard kalkanı"', N),
    ("K27 kalem biçimi iOS'tan sapar", TR, '"cuzdan.hareket.kalem.SK_KEYBOARD": "%@x klavye"', '"cuzdan.hareket.kalem.SK_KEYBOARD": "%@ klavye"', N),
    # H6 — ters kural (onay 67: 73/73 ONAY, defter 364 bölümü 0)
    ("K28 onaysız yeni TR satırı deftere yazılmadan tabloya girer", [
        (EN, '  "cuzdan.hareket.kalem.other": "%1$@x %2$@"', '  "cuzdan.hareket.kalem.SK_TICKET": "%@x ticket",\n  "cuzdan.hareket.kalem.other": "%1$@x %2$@"'),
        (TR, '  "cuzdan.hareket.kalem.other": "%1$@x %2$@"', '  "cuzdan.hareket.kalem.SK_TICKET": "%@x bilet",\n  "cuzdan.hareket.kalem.other": "%1$@x %2$@"'),
    ], N),
    ("K29 onaylı satır deftere geri döner", DEFTER, "# dönen ya da çividen sapan satır kırmızı; EN H8). Blok 364 bölümü 0 veri satırı.\n",
     "# dönen ya da çividen sapan satır kırmızı; EN H8). Blok 364 bölümü 0 veri satırı.\nsrc/sk/cuzdan/dil/tr.json:cuzdan.hareket.tur.SK_TRIAL\t\"Deneme klavyesi\"\n", N),
    ("K30 onaylı anahtar kümeye geri döner", KUME, "BEKLENEN_364 = frozenset()", 'BEKLENEN_364 = frozenset({"src/sk/cuzdan/dil/tr.json:cuzdan.hareket.tur.SK_TRIAL"})', N),
    # H5 — hâl ve biçim
    ("K16 okunamadı boş liste olur", HAREKET,
     "  if (hareketler === undefined) return { durum: hataSebebi(hata), hareketler: [] };",
     "  if (hareketler === undefined) return { durum: 'bos', hareketler: [] };", J),
    ("K17 beklerken OFFLINE basılır", HAREKET,
     "  if (bekliyor) return { durum: 'soruluyor', hareketler: [] };",
     "  if (bekliyor) return { durum: 'offline', hareketler: [] };", J),
    ("K18 oturumsuz beklerken soruluyor kalır", HAREKET,
     "  return useMemo(() => hareketDurumu(data, !!uid && isPending, error), [data, isPending, uid, error]);",
     "  return useMemo(() => hareketDurumu(data, isPending, error), [data, isPending, uid, error]);", J),
    ("K19 işaret düşer", HAREKET,
     "const isaretli = (n: number, metin: string): string => `${n > 0 ? '+' : n < 0 ? '-' : ''}${metin}`;",
     "const isaretli = (n: number, metin: string): string => `${n < 0 ? '-' : ''}${metin}`;", J),
    ("K20 H2O centi bölünmez", HAREKET,
     "        ? sayiMetni(Math.abs(k.quantity) / 100, dil, { min: 2, max: 2 }) // H2O defterde centi",
     "        ? sayiMetni(Math.abs(k.quantity), dil, { min: 2, max: 2 })", J),
    ("K21 sıfır parça yazılır", HAREKET, "  if (h.gold !== 0) parcalar.push(", "  if (h.gold >= 0) parcalar.push(", J),
    ("K22 zaman yerel saate kayar", HAREKET,
     "export const hareketZamani = (iso: string): string => `${new Date(iso).toISOString().slice(0, 16).replace('T', ' ')} UTC`;",
     "export const hareketZamani = (iso: string): string => `${iso.slice(0, 10)} UTC`;", J),
    ("K23 OFFLINE hâli literal basılır", KART,
     "          {DURUM_METNI[durum]()}",
     "          {durum === 'offline' ? 'OFFLINE · NOT CONNECTED' : DURUM_METNI[durum]()}", NJ),
    ("K24 Classic kabukta liste çizilmez", KART,
     "        hareketler.map((h, i) => (",
     "        !sk ? null : hareketler.map((h, i) => (", J),
    # H9 — iOS 363 hâl/rol hizası (onay 67 §L L2)
    ("K31 401 OFFLINE'a düşer (hesap ayrılmaz)", HAREKET, "  if (h.status === 401 || (h.status === 409", "  if ((h.status === 409", J),
    ("K32 404 OFFLINE'a düşer (kapalı ayrılmaz)", HAREKET, "  if (h.status === 404) return 'kapali';\n", "", J),
    ("K33 kanca sorgu hatasını hâl makinesine vermez", HAREKET,
     "hareketDurumu(data, !!uid && isPending, error), [", "hareketDurumu(data, !!uid && isPending), [", J),
    ("K34 boş hâlin kapısı ⓘ açmaz", KART, "            bilgiSayfasiAc({ kimlik: BILGI_KIMLIGI, canli: [] });\n", "", NJ),
    ("K35 boş hâlin sebep cümlesi düşer", KART,
     "      <SkYazi testID=\"sk-cuzdan-hareket-bos-sebep\" rol=\"satirMetni\" renk={soluk}>\n        {cT('cuzdan.hareket.bos')}\n      </SkYazi>\n", "", NJ),
    ("K36 boş hâlin glifi düşer", KART,
     "    <View testID=\"sk-cuzdan-hareket-bos-glif\" style={styles.bosGlif} accessibilityElementsHidden importantForAccessibility=\"no-hide-descendants\">\n      <SkIkon ad=\"tray\" boy={OLCU.bilgiCapi} renk={soluk} />\n    </View>\n", "", NJ),
    ("K37 başlık kart başlığına döner (M0 etiketi değil)", KART,
     'testID="sk-cuzdan-hareket-baslik" rol="etiket" renk={renk.soluk}', 'testID="sk-cuzdan-hareket-baslik" rol="kartBasligi" renk={renk.metin}', NJ),
    ("K38 boş kapı sözü iOS'tan sapar (EN)", EN, '"cuzdan.hareket.bos.kapi": "What shows up here ›"', '"cuzdan.hareket.bos.kapi": "What shows up here >"', NJ),
    ("K40 ⓘ kapısı Classic kabukta da çizilir", KART, "<BosHal sk={sk} ", "<BosHal sk={true} ", J),
    ("K41 hesap hâli kapalı sözünü basar", KART,
     "  hesap: () => paketT('sk.paket.hata.hesap', 'Connect your account with Apple or Google first.'),", "  hesap: () => skT('sk.m3.durum.kapali', 'NOT OPEN ON THIS SERVER'),", NJ),
    ("K47 404 OFFLINE sözüne döner (orkestra D-2)", KART, "  kapali: () => skT('sk.m3.durum.kapali', 'NOT OPEN ON THIS SERVER'),", "  kapali: () => skT('sk.m3.durum.offline', 'OFFLINE · NOT CONNECTED'),", NJ),
    ("K48 404 bağlama sözüne döner (orkestra D-2)", KART, "  kapali: () => skT('sk.m3.durum.kapali', 'NOT OPEN ON THIS SERVER'),", "  kapali: () => paketT('uyanis.cuzdan.kapali', 'Account linking isn\\'t open yet.'),", NJ),
    ("K42 zaman ikincil role döner", KART, 'testID="sk-cuzdan-hareket-zaman" rol="etiket"', 'testID="sk-cuzdan-hareket-zaman" rol="bilgi"', NJ),
    # onay 69 (DENETIM-TR-ONAY-69-RN-2026-10-16 §L L1: 3/3 ONAY → defter 0, BEKLENEN_364_L2 boş; ters kural)
    ("K44 onaylı L2 anahtarı kümeye geri döner", KUME, "BEKLENEN_364_L2 = frozenset()",
     'BEKLENEN_364_L2 = frozenset({"src/sk/cuzdan/dil/tr.json:cuzdan.hareket.bos.baslik"})', N),
    ("K45 onaylı bos satırı iOS çivisinden sapar (defter boş)", TR, '"cuzdan.hareket.bos.baslik": "Henüz hareket yok"', '"cuzdan.hareket.bos.baslik": "Henüz kayıt yok"', N),
    ("K46 onaylı bos satırı deftere geri döner", DEFTER, "# Onay 69 (DENETIM-TR-ONAY-69-RN-2026-10-16 §A, başka göz): 3/3 ONAY → silindi.\n",
     "# Onay 69 (DENETIM-TR-ONAY-69-RN-2026-10-16 §A, başka göz): 3/3 ONAY → silindi.\nsrc/sk/cuzdan/dil/tr.json:cuzdan.hareket.bos.kapi\t\"Burada ne görünür ›\"\n", N),
    # sahte pozitif sınavı
    ("Y1 yorum eklenir", HAREKET, "export const TUR_ANAHTARI = 'cuzdan.hareket.tur.';", "export const TUR_ANAHTARI = 'cuzdan.hareket.tur.'; // tür öneki", ()),
    ("Y2 kart stilinde boşluk", KART, "  etiket: { flex: 1 },", "  etiket: { flex: 1 }, // etiket", ()),
    # H10 — onay 97 (Blok 432-R): SEFER_KALIBRASYON etiketi iOS 433 ikizi baytıyla
    ("K50 TR kalibrasyon etiketi iOS ikizinden sapar (H10)", TR, '"cuzdan.hareket.tur.SEFER_KALIBRASYON": "Sefer kalibrasyonu"', '"cuzdan.hareket.tur.SEFER_KALIBRASYON": "Sefer ayarı"', N),
    ("K51 EN kalibrasyon etiketi iOS ikizinden sapar (H10)", EN, '"cuzdan.hareket.tur.SEFER_KALIBRASYON": "Outbound calibration"', '"cuzdan.hareket.tur.SEFER_KALIBRASYON": "Sefer calibration"', N),
    ("K52 kalibrasyon etiketi düşer (H4 + H10)", EN, '  "cuzdan.hareket.tur.SEFER_KALIBRASYON": "Outbound calibration",\n', "", N),
    ("K53 ONAY97 çivisi kendi sha'sını yitirir (H10)", "tools/nobet/cuzdan_gecmisi.py", '("6bca84a2f82e", "f83249979990")', '("6bca84a2f82e", "000000000000")', N),
]


def kos(komut):
    return subprocess.run(komut, cwd=KOK, capture_output=True, text=True).returncode


def main():
    secim = sys.argv[1:]
    liste = [m for m in M if not secim or any(m[0].split()[0] == s for s in secim)]
    olen = gecersiz = 0
    for m in liste:
        ad, denetciler = m[0], m[-1]
        # tek dosya (ad, yol, eski, yeni, den) ya da çok dosya (ad, [(yol, eski, yeni), ...], den)
        parcalar = m[1] if isinstance(m[1], list) else [(m[1], m[2], m[3])]
        asillar = {}
        capa_yok = None
        for yol, eski, yeni in parcalar:
            p = os.path.join(KOK, yol)
            with open(p, encoding="utf-8") as f:
                asillar.setdefault(p, f.read())
            if asillar[p].count(eski) != 1:
                capa_yok = f"{yol} {asillar[p].count(eski)} eşleşme"
                break
        if capa_yok:
            print(f"{ad}: ÇAPA YOK ({capa_yok}) — sayılmadı", flush=True)
            gecersiz += 1
            continue
        sonuc = {}
        yesil_beklenir = not denetciler
        try:
            yeni_metin = dict(asillar)
            for yol, eski, yeni in parcalar:
                p = os.path.join(KOK, yol)
                yeni_metin[p] = yeni_metin[p].replace(eski, yeni, 1)
            for p, metin in yeni_metin.items():
                with open(p, "w", encoding="utf-8") as f:
                    f.write(metin)
            derlendi = kos(TSC) == 0
            if derlendi:
                for d in (DENETCI if yesil_beklenir else denetciler):
                    sonuc[d] = kos(DENETCI[d])
        finally:
            for p, asil in asillar.items():
                with open(p, "w", encoding="utf-8") as f:
                    f.write(asil)
        if not derlendi:
            print(f"{ad}: DERLENMEDİ — geçersiz (sayılmadı)", flush=True)
            gecersiz += 1
            continue
        if yesil_beklenir:
            ok = all(k == 0 for k in sonuc.values())
            print(f"{ad}: {'SAHTE POZİTİF YOK (yeşil kaldı)' if ok else 'SAHTE POZİTİF (' + ', '.join(f'{d}={k}' for d, k in sonuc.items()) + ')'}", flush=True)
            olen += ok
            continue
        oldu = all(k != 0 for k in sonuc.values())
        print(f"{ad}: {'ÖLDÜ' if oldu else 'YAŞADI'} (" + ", ".join(f"{d}={'🔴' if k else '🟢'}" for d, k in sonuc.items()) + ")", flush=True)
        olen += oldu
    print(f"\nTOPLAM: {olen}/{len(liste) - gecersiz} öldü · {gecersiz} geçersiz")
    sys.exit(0 if olen == len(liste) - gecersiz and gecersiz == 0 else 1)


if __name__ == "__main__":
    main()
