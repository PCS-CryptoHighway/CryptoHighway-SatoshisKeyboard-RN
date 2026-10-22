#!/usr/bin/env python3
"""Activity TRUE MIND + EQUIPMENT mutasyon koşusu (Blok 147; elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI
vermeli — biri yeşil kalırsa mutasyon YAŞADI:
  `nobet` = `tools/nobet/truemind_ekipman.py` (`SK_IOS_KOK`/`SK_IOS_REF` ortamdan; iOS fac13623)
  `jest`  = `__tests__/truemind-ekipman` + `__tests__/quest-serit/activity.test.tsx`
Y* = sahte pozitif sınavı: anlamı değiştirmeyen düzenleme, iki denetçi de YEŞİL kalmalı.
Nöbet YÜZEYİ ölçer (anahtar · kanca · yol · yer · kapı deseni); dal anlamı jest'in işidir.
Blok 144 dersi: testler çizdiği her yüzeyi söker; bölüm etiketinin girişi unmount'ta durur.
Dürüst seyir (Blok 147): ilk koşu 32/34 · geçersiz 1 — K5 tsc'de derlenmedi (kart kapısı
mutantı `ev` daraltmasını bozuyordu) → `!tamMi(ev)`; K12 YAŞADI çünkü `Pressable`
`disabled`dan `accessibilityState.disabled`ı kendisi türetir → mutant iki satırı birlikte
değiştirir. İkinci koşu 2/2 → 34/34.
RN 399: 375'ten sonra 31/34 — K30 YAŞADI (render testi adı ayırt etmiyordu, aynı söz set çipinde de var →
`pasifEsyaAdi` birim testi), K31 tsc'de derlenmedi (`true ? (` dalı daraltıyordu → `rozetYukleniyor || !rozet`),
K32 çapası yok (375 `rozetSorgusu` bölünmesi → çapa izler). Koşu 34/34.
Dosya her durumda geri yazılır. Koşu sürerken bu dosyalar düzenlenmez.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
ACTIVITY = "src/screens/ActivityScreen/index.tsx"
TM_KART = "src/screens/ActivityScreen/components/TrueMindKarti/index.tsx"
EKIPMAN = "src/screens/ActivityScreen/components/EkipmanBolumu/index.tsx"
TM = "src/sk/ekranlar/aktivite/trueMind.ts"
EK = "src/sk/ekranlar/aktivite/ekipman.ts"
SERVIS = "src/services/lfa/lfa.service.ts"
ROTA = "src/sk/ekranlar/salon/rotalar.ts"
TR = "src/sk/ekranlar/ilerleme/dil/tr.json"
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "nobet": ["python3", "tools/nobet/truemind_ekipman.py"],
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "__tests__/truemind-ekipman", "__tests__/quest-serit/activity.test.tsx"],
}
NJ = ("nobet", "jest")
J = ("jest",)
N = ("nobet",)
M = [
    # (ad, dosya, eski, yeni, denetçiler)
    # T1 — yer
    ("K1 Activity TRUE MIND çizmez", ACTIVITY, "          <TrueMindKarti />\n", "", NJ),
    ("K2 Activity EQUIPMENT çizmez", ACTIVITY, "        <EkipmanBolumu />\n", "", NJ),
    ("K3 EQUIPMENT PnlStats'ın altına kayar", ACTIVITY,
     "        <EkipmanBolumu />\n        <Spacer height={verticalScale(36)} />\n        <PnlStats />",
     "        <Spacer height={verticalScale(36)} />\n        <PnlStats />\n        <EkipmanBolumu />", NJ),
    # T2 — veri
    ("K4 /v3/badges yerine tek yuva okunur", SERVIS, "apiClient.get<BadgeSlotResponse[]>('/v3/badges')",
     "apiClient.get<BadgeSlotResponse[]>('/v3/badges/1')", N),
    # T7 — kapı
    # Kapı iki katmanlı (kart `!ev?.available` + `tamMi` içinde `available === true`): kart
    # kapısı düşerse davranış `tamMi` ile korunur → jest eşdeğer; deseni nöbet T7 ölçer.
    ("K5 kart available kapısını düşürür", TM_KART, "  if (!ev?.available || !tamMi(ev)) return null;",
     "  if (!tamMi(ev)) return null;", N),
    # T6 — sıfır kapıları
    ("K6 kalan 0'da sayı basılır", TM_KART, "{sayiGosterilir(ev.today.remaining) ? (", "{ev.today.remaining >= 0 ? (", J),
    ("K7 borç 0'da satır çizilir", TM_KART, "{sayiGosterilir(ev.debt.amount) ? (", "{ev.debt.amount >= 0 ? (", J),
    ("K8 THE STANDING lifetime 0'da çizilir", TM_KART, "const standGoster = ev.stand.lifetime >= 1;", "const standGoster = ev.stand.lifetime >= 0;", NJ),
    ("K9 WILL floor1 geçidinden geçmez", TM_KART, "{floor1(ev.state.willDays)}", "{String(ev.state.willDays)}", NJ),
    # T4 — a11y
    ("K10 dört satır tek öğe değil", TM_KART, 'testID="truemind-ozet" accessible accessibilityLabel={sesCumlesi(ev)}', 'testID="truemind-ozet"', NJ),
    ("K11 ses cümlesinden kayma düşer", TM, "  if (ev.league.slipping) lig += ', ' + t('tme.voice.slipping');\n", "", NJ),
    # `Pressable` `disabled`dan `accessibilityState.disabled` türetir → ikisi birlikte (ilk koşu: tek başına eşdeğerdi).
    ("K12 TERMINAL etkin + a11y'de etkin", EKIPMAN, "      accessibilityState={{ disabled: !yol }}\n      disabled={!yol}",
     "      accessibilityState={{ disabled: false }}\n      disabled={false}", J),
    # T5 — dokunuş
    ("K13 ATTACK lfa → yanlış salon (lfa)", TM, "  lfa: 'lfaPlay',", "  lfa: 'lfa',", NJ),
    ("K14 bilinmeyen rota uydurulur", TM, "? ATTACK_YOLU[rota] : null) ?? null;", "? ATTACK_YOLU[rota] : 'lfaPlay') ?? null;", J),
    ("K15 LFA yuvası yanlış varış", EK, "{ no: 1, ad: 'LFA', ikon: 'scope', yol: 'lfaEquipment', muhurlu: false }",
     "{ no: 1, ad: 'LFA', ikon: 'scope', yol: 'lfa', muhurlu: false }", J),
    ("K16 soğuk satır yanlış varış", EKIPMAN, "          dokun('lfaEquipment');", "          dokun('lfa');", NJ),
    # T8 — çıpa
    ("K17 çekmece yolu kesin karanlıkta da Activity'ye gider", ROTA, "const tmeKapali = (): boolean => tmeKapisi() === false;",
     "const tmeKapali = (): boolean => tmeKapisi() === undefined && false;", J),
    # T3 — dil / ad çakışması
    ("K18 TR kalan sözü iOS'tan kayar", TR, '"tme.day.toGo": "KALDI"', '"tme.day.toGo": "KALDI."', NJ),
    ("K19 TR ad çakışması anahtarı tabloya yazılır", TR, '"tme.voice.slipping": "kayıyor",',
     '"tme.voice.score": "mind score %d",\n  "tme.voice.slipping": "kayıyor",', N),
    ("K20 düşüş anı anahtarı iOS adından kayar", TM, "export const DUSUS_ANAHTARI = 'tme.floorSeen';", "export const DUSUS_ANAHTARI = 'tme.floorSeen.v2';", NJ),
    ("K21 adlandırma sorudan SONRA (kart ödülle biter)", TM_KART,
     "      {ev.namingLine ? <Text style={[mono(11, '500'), s.iz05, { color: soluk }]}>{ev.namingLine}</Text> : null}\n\n"
     "      {/* TEK soru — sunucu üretir; kart SORUYLA biter. */}\n"
     "      <Text style={[mono(11, '600'), s.iz1, { color: vurgu }]}>{ev.askLine}</Text>",
     "      <Text style={[mono(11, '600'), s.iz1, { color: vurgu }]}>{ev.askLine}</Text>\n"
     "      {ev.namingLine ? <Text style={[mono(11, '500'), s.iz05, { color: soluk }]}>{ev.namingLine}</Text> : null}", J),
    # EQUIPMENT hesabı
    ("K22 sıfır yuva n/3 basar (ZERO LAW)", EK, "metin: n > 0 ? `${n}/${SET_BOYU}` : SifirYasasi.toTarget(SET_BOYU)", "metin: `${n}/${SET_BOYU}`", J),
    ("K23 paragon'suz tam set P.0", EK, "metin: paragon > 0 ? `P.${paragon}` : t('lfa.equipment.complete'),", "metin: `P.${paragon}`,", NJ),
    ("K24 çerçeve kademesi 3 altın değil", EK, "    : frameLevel === 3\n    ? 'altin'", "    : frameLevel === 3\n    ? 'menekse'", J),
    ("K25 set çipi adı Server kataloğundan kayar (koda düşer)", EK, "  esyaAdi(itemCode, esyaAdiBul(itemCode, kaynaklar));", "  esyaAdi(itemCode, undefined);", J),
    ("K26 uyku durumu ACTIVE der", EK, "  if (uyuyor(a)) return t('lfa.passive.state.asleep');\n", "", NJ),
    ("K27 pasifler anahtar sırasıyla dizilmez", EK, "    .sort(([x], [y]) => (x < y ? -1 : x > y ? 1 : 0))\n", "", J),
    ("K28 Gold bonusunda değer basılır", EK, "return { anahtar, etiket: goldBonusSatiri(deger), deger: null };",
     "return { anahtar, etiket: goldBonusSatiri(deger), deger: String(deger) };", J),
    ("K29 Gold yüzdesi TR biçimsiz", EK, "sayiMetni(yuzde, dil, { min: 1, max: 1 })", "String(yuzde)", J),
    ("K30 aktif rozet adı eşya listelerine bakmaz", EK, "  for (const liste of kaynaklar) {", "  for (const liste of kaynaklar.slice(2)) {", J),
    # RN 399: `true ? (` literal dalı TS'de daraltıp `rozetHali`yi `RozetHali | undefined` bırakıyordu (TS2322, derlenmez);
    # aynı niyet (rozet yokken gösterge hep döner, hâl satırı hiç gelmez) boolean koşulla.
    ("K31 okunmamış rozet gösterge yerine hep döner", EKIPMAN, "      ) : rozetYukleniyor ? (", "      ) : rozetYukleniyor || !rozet ? (", J),
    # RN 399: Blok 375 okumayı `rozetSorgusu`na böldü → çapa onu izler (niyet aynı).
    ("K32 rozet okuma uydurulur (boş kart)", EKIPMAN,
     "  const { data: rozet, isLoading: rozetYukleniyor } = rozetSorgusu;",
     "  const { isLoading: rozetYukleniyor } = rozetSorgusu;\n"
     "  const rozet: BadgeStatusResponse | null = { setComplete: false, setItems: [], activeBadge: null };", J),
    # sahte pozitif sınavı
    ("Y1 yorum eklenir", TM_KART, "  const standGoster = ev.stand.lifetime >= 1;", "  const standGoster = ev.stand.lifetime >= 1; // THE STANDING", ()),
    ("Y2 eşdeğer yeniden yazım", EK, "  esyaAdi(itemCode, esyaAdiBul(itemCode, kaynaklar));", "  esyaAdi(itemCode, esyaAdiBul(itemCode, [...kaynaklar]));", ()),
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
        yesil_beklenir = not denetciler
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil.replace(eski, yeni, 1))
            derlendi = kos(TSC) == 0
            if derlendi:
                for d in (DENETCI if yesil_beklenir else denetciler):
                    sonuc[d] = kos(DENETCI[d])
        finally:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil)
        if not derlendi:
            print(f"{ad}: GEÇERSİZ (tsc derlemedi)", flush=True)
            gecersiz += 1
            continue
        if yesil_beklenir:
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
    temiz = subprocess.run(["git", "status", "--porcelain", "--", "src"], cwd=KOK, capture_output=True, text=True).stdout.strip()
    print("ağaç: temiz" if not temiz else f"ağaç KİRLİ:\n{temiz}")
    sys.exit(0 if olen == len(liste) and not temiz else 1)


if __name__ == "__main__":
    main()
