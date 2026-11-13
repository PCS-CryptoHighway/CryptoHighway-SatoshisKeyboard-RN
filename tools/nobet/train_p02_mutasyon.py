#!/usr/bin/env python3
"""RN R-9 (TRAIN-ESLIK dalga 1, P02 yeniden — R3 548 görselleri) — `__tests__/p02.test.tsx` sınavının mutasyon sınavı.
Her mutant tek değişiklik; sınav 🔴 = TUTTU. Dosya her turda okunduğu hâliyle geri yazılır (`finally`): koşarken bu dosyalar
DÜZENLENMEZ.

Kullanım (kök RN-r9): SK_SERVER_DIR=<Server worktree> SK_SUNUCU_KOK=<aynı> SK_IOS_KOK=<iOS worktree> SK_IOS_REF=<ref> \
  python3 tools/nobet/train_p02_mutasyon.py [kod …]
"""
import pathlib, subprocess, sys

KOK = pathlib.Path(__file__).resolve().parents[2]
T = 'src/sk/ekranlar/train/'
P, K = T + 'kalip/SinyalParcalar.tsx', T + 'kalip/KalipSinyal.tsx'
TEST = T + '__tests__/p02.test.tsx'

M = [
    ('S1 kesirli bakiye çizilir', P, "return n !== null && Number.isInteger(n) ? n : null;", "return n;"),
    ('S2 islem sırası denetlenmez', P, "  if (!noktalar.every((x, i) => x.islem === i)) return null;\n", ""),
    ('S3 eksen TOTAL\'i yok sayar', P, "const uzunluk = Math.max(toplam ?? n, n);", "const uzunluk = n;"),
    ('S4 düşüş 0 iken de', P, "if (d !== null && d > 0 && ti", "if (d !== null && ti"),
    ('S5 düşüş penceresi sınırsız', P, "&& ti >= 0 && di <= n && ti <= di)", ")"),
    ('S6 dip etiketi hane 2', P, "`${yuzdeMetni(geri, dil(), 1)} ↑`", "`${yuzdeMetni(geri, dil(), 2)} ↑`"),
    ('S7 eşik payı yok', P, "esik * 0.9", "esik"),
    ('S8 üst pay yok', P, "Math.max(baslangic * 1.05, Math.max(...degerler))", "Math.max(...degerler)"),
    ('S9 rol başa başta zarar', P, "rol: noktalar[n].bakiyeP1x >= baslangic ? 'veri' : 'zarar'", "rol: noktalar[n].bakiyeP1x > baslangic ? 'veri' : 'zarar'"),
    ('S10 düz ölçek kaçmaz', P, "alt: alt === ust ? alt - 1 : alt", "alt"),
    ('S11 gün ayracı ilk işlemden', P, "for (let i = 2; i < n.length; i++) {", "for (let i = 1; i < n.length; i++) {"),
    ('S12 gün yerel saatle', P, "Math.floor(a / 86_400_000) !== Math.floor(b / 86_400_000)", "new Date(a).getDate() !== new Date(b).getDate()"),
    ('S13 KARAR 39 bakiye yazılır', P, "  if (baslangicP1x === 0) return { bakiye: null, degisim: BOS, degisimDegeri: null };\n", ""),
    ('S14 işlemsiz değişim yazılır', P, "const d = n > 0 ? sayi(kn?.degisimYuzde) : null;", "const d = sayi(kn?.degisimYuzde);"),
    ('S15 değişim işaretsiz', P, "degisim: d === null ? BOS : yuzdeMetni(d, dil(), 2)", "degisim: d === null ? BOS : sayiMetni(d, dil(), { min: 2, max: 2 })"),
    ('S16 gün dolmadan rozet', P, "|| !(s > 0) || g < s ? null", "|| !(s > 0) ? null"),
    ('S17 dizi 6 uzun', P, "export const DIZI_UZUNLUGU = 5;", "export const DIZI_UZUNLUGU = 6;"),
    ('S18 sıfır net kazanç', P, ".map(x => x.netP1x > 0);", ".map(x => x.netP1x >= 0);"),
    ('S19 dizi sıralanmaz', P, "[...k].sort((a, b) => a.sira - b.sira).slice(-DIZI_UZUNLUGU)", "[...k].slice(-DIZI_UZUNLUGU)"),
    ('S20 son sinyal ilk tur', P, "(m === null || x.sira > m.sira ? x : m)", "(m === null || x.sira < m.sira ? x : m)"),
    ('S21 kapanan açık turu sayar', P, "x.durum === 'KAPANDI' && x.netP1x !== null", "x.netP1x !== null"),
    ('V1 iflas rozeti yok', P, "{durum === 'IFLAS' ? <SkRozet", "{false ? <SkRozet"),
    ('V2 açık sefer k5', P, "yukseklik={durum === 'ACIK' ? 96 : 140} testID={durum === 'ACIK' ? 'p02-egri-k4' : 'p02-egri-k5'}", "yukseklik={140} testID=\"p02-egri-k5\""),
    ('V3 cümle bekliyor yok', P, "{durum === 'ACIK' ? <KarakterSatiri", "{false ? <KarakterSatiri"),
    ('V4 ½ END çizilmez', P, "{e.esikP1x !== null ? yatay(e.esikP1x, 'zarar', 0.7, '2,4', 'p02-egri-esik') : null}", "{null}"),
    ('V5 dip noktası yok', P, "!mini && d ? <Circle testID=\"p02-egri-dip\"", "false ? <Circle testID=\"p02-egri-dip\""),
    ('V6 gün ayraçları yok', P, "{!mini ? e.gunAyraclari.map(i => (", "{false ? e.gunAyraclari.map(i => ("),
    ('V7 mini eğri yok', P, "{e ? <BakiyeEgrisi egri={e} yukseklik={40} mini /> : null}", "{null}"),
    ('V8 gün dolu iken son sinyal', P, "  if (gun !== null) return <View", "  if (false) return <View"),
    ('K1 kanal çizgisi uydurulur', K, "typeof k[alan] === 'number' && Number.isFinite(k[alan]) ?", "true ?"),
    ('K2 kanal düz', K, "renk: renk('veri'), stil: 'kesik' as const", "renk: renk('veri'), stil: 'duz' as const"),
    ('K3 işlem çizgisi yok', K, "  return [seviyeCizgisi('giris', g.fiyat), seviyeCizgisi('tp', g.tp), seviyeCizgisi('sl', g.sl)].map(c => grafikCizgisi(c, renk));",
     "  return [seviyeCizgisi('giris', g.fiyat)].map(c => grafikCizgisi(c, renk));"),
    ('K4 ham sembol', K, "return ham === null ? null : kisaAd(ham);", "return ham;"),
    ('K5 son 5 yok', K, "        <SonucDizisi sonuclar={sonucDizisi(kapananlar(sefer.turlar))} />\n", ""),
    ('K6 mini kart yok', K, "      <MiniSeferKarti sefer={sefer} toplam={toplam(ders.sabitler)} />\n", ""),
    ('K7 gün doldu bekliyorla', K, "      if (gunDolduMu(sefer.araKarne)) return <GunVeSonSinyal araKarne={sefer.araKarne} turlar={sefer.turlar} />;\n", ""),
    ('K8 son sinyal yok', K, "          <GunVeSonSinyal araKarne={null} turlar={sefer.turlar} />\n", ""),
    ('R1 karne bölümü yok', T + 'karne/kalipKarnesi.tsx', "  P02: P02Bolumu,", "  P02: null,"),
]


def kos() -> int:
    return subprocess.run(['npx', 'jest', '--no-cache', '--testTimeout=60000', TEST], cwd=KOK, capture_output=True, text=True,
                          stdin=subprocess.DEVNULL).returncode


SECIM = set(sys.argv[1:])
if SECIM:
    M = [m for m in M if m[0].split()[0] in SECIM]
if kos() != 0:
    sys.exit('taban yeşil değil')
print('taban yeşil', flush=True)
tuttu = 0
for ad, yol, eski, yeni in M:
    p = KOK / yol
    orj = p.read_text()
    if orj.count(eski) != 1:
        print(f'{ad}: ÇAPA {orj.count(eski)}', flush=True)
        continue
    try:
        p.write_text(orj.replace(eski, yeni))
        k = kos()
    finally:
        p.write_text(orj)
    tuttu += k != 0
    print(f"{ad}: {'TUTTU' if k != 0 else 'KAÇTI'}", flush=True)
print(f'{tuttu}/{len(M)}')
