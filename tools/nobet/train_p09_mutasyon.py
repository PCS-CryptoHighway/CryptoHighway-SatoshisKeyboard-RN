#!/usr/bin/env python3
"""RN R-8 (TRAIN-ESLIK dalga 1, P09 `rejim`) — `__tests__/p09.test.tsx` sınavının mutasyon sınavı. Her mutant tek
değişiklik; sınav 🔴 = TUTTU. Dosya her turda okunduğu hâliyle geri yazılır (`finally`): koşarken bu dosyalar DÜZENLENMEZ.

Kullanım (kök RN-r8): SK_SERVER_DIR=<Server worktree> SK_SUNUCU_KOK=<aynı> SK_IOS_KOK=<iOS worktree> SK_IOS_REF=<ref> \
  python3 tools/nobet/train_p09_mutasyon.py [kod …]
"""
import pathlib, subprocess, sys

KOK = pathlib.Path(__file__).resolve().parents[2]
T = 'src/sk/ekranlar/train/'
S, V, P = T + 'kalip/rejim/sunum.ts', T + 'kalip/KalipRejim.tsx', T + 'kalip/rejim/P09Parcalar.tsx'
TEST = T + '__tests__/p09.test.tsx'

M = [
    ('S1 liste: biten önce', S, "return [...suren, ...biten].slice(0, 3);", "return [...biten, ...suren].slice(0, 3);"),
    ('S2 odak: sonuçlanan önce', S, "enBuyuk(zs.filter(suruyor), z => z.lockT) ?? enBuyuk(zs.filter(z => !suruyor(z)), z => z.resT ?? 0)",
     "enBuyuk(zs.filter(z => !suruyor(z)), z => z.resT ?? 0) ?? enBuyuk(zs.filter(suruyor), z => z.lockT)"),
    ('S3 kapı: kutu/ATR yokken açık', S, "if (o.kilitAcik && o.kutu !== null && o.atr !== null) return null;", "if (o.kilitAcik) return null;"),
    ('S4 okunamadı OFFLINE değil', S, "if (!o) return okunamadi ? { tur: 'kapi', neden: 'OFFLINE', kalanMum: null, sonrakiKilitMs: null } : { tur: 'bekliyor' };",
     "if (!o) return { tur: 'bekliyor' };"),
    ('S5 gövde kapı kapalıyken', S, "if (!k || o?.kilitAcik !== true) return null;", "if (!k) return null;"),
    ('S6 gövde ilk mumu yollar', S, "return { rejim: r, kutuSonMumMs: k.sonMumMs };", "return { rejim: r, kutuSonMumMs: k.ilkMumMs };"),
    ('S7 taslak OFFLINE da', S, "if (!cevrimdisi && k) b.push", "if (k) b.push"),
    ('S8 1h bar 15m', S, "aralik === '1h' ? b['1h'] : null", "aralik === '1h' ? b['15m'] : null"),
    ('S9 opaklık ters', S, "(b.taslak ? 0.09 : 0.16)", "(b.taslak ? 0.16 : 0.09)"),
    ('S10 açılışta eski olay', S, "eski === null ? [] : yeni.filter(z => !suruyor(z) && eski[z.id] === 'run')",
     "yeni.filter(z => !suruyor(z) && (eski === null || eski[z.id] === 'run'))"),
    ('S11 yanlış soluk ses', S, "return d === true ? 'kazanc' : d === false ? 'kayip' : 'soluk';", "return d === true ? 'kazanc' : 'soluk';"),
    ('S12 tazeleme alt sınırı yok', S, "Math.max(1, (sonrakiKapanisMs - simdiMs) / 1_000)", "((sonrakiKapanisMs - simdiMs) / 1_000)"),
    ('S13 4xx sunucu hatası', S, "  if (durum >= 400 && durum <= 499) return 'istekReddi';\n", ""),
    ('S14 eksi uzaklık konum', S, "&& a !== null && a >= 0 ?", "&& a !== null ?"),
    ('S15 bilinmeyen durum kabul', S, "!icinde(DURUMLAR, z.st) || ", ""),
    ('S16 serbest uydurulur', S, "sayac: { ...g.sayac, serbest }", "sayac: { ...g.sayac, serbest: serbest ?? 0 }"),
    ('S17 bilinmeyen neden HAZIR_DEGIL', S, "? p.neden : 'bilinmeyen'", "? p.neden : 'HAZIR_DEGIL'"),
    ('S18 SPACE sayısız söz', S, "case 'SPACE': return s.kalanMum === null ? null :", "case 'SPACE': return s.kalanMum === null ? t('sk.train.p09.kilit.HAZIR_DEGIL') :"),
    ('S19 geri sayım aşağı', S, "Math.ceil((hedefMs - simdiMs) / 1_000)", "Math.floor((hedefMs - simdiMs) / 1_000)"),
    ('S20 READ RIGHT puansızken', S, "c && c.puanlanan > 0 ?", "c ?"),
    ('S21 BAŞLAR yok', S, "z.k < 1 && simdiMs < z.winStart ?", "false ?"),
    ('S22 yön payı 2 hane', S, "yuzdeSabit(oranYuzdesi(p), dil(), 0)", "yuzdeSabit(oranYuzdesi(p), dil(), 2)"),
    ('S23 kutu kenarları ters', S, "`${fiyatHane(alt, 0)} – ${sayi0(ust)}`", "`${fiyatHane(ust, 0)} – ${sayi0(alt)}`"),
    ('K1 okumasız karne sayılı', S, "const gercek = (sayi(tk.okunan) ?? 0) > 0;", "const gercek = true;"),
    ('K2 0 doğru yeşil', S, "(d !== null && d > 0 ? 'kazanc' : 'metin')", "(d !== null ? 'kazanc' : 'metin')"),
    ('K3 sonuç rengi adından', S, "rol: d === true ? 'kazanc' : d === false ? 'zarar' : st === 'run' ? 'veri' : 'soluk' }",
     "rol: st === 'trend' ? 'kazanc' : st === 'run' ? 'veri' : 'soluk' }"),
    ('K4 kutu hanesi 2', S, "const b1 = (n: number): string => sayiMetni(n, dil(), { min: 1, max: 1 });", "const b1 = (n: number): string => sayiMetni(n, dil(), { min: 2, max: 2 });"),
    ('K5 gold yokken seri satırı', S, "(gold === null ? null : katalogdan(SERI_SATIRI))", "(katalogdan(SERI_SATIRI))"),
    ('K6 VOID rozeti soluk', S, "rozet = { metin: t('sk.train.p09.durum.void'), rol: 'vurgu' };", "rozet = { metin: t('sk.train.p09.durum.void'), rol: 'soluk' };"),
    ('K7 tanınmayan rozet satırı', S, "aciklama = gercek ? null : t('sk.train.p09.turKapanir');", "aciklama = t('sk.train.p09.turKapanir');"),
    ('K8 hazır değilken sayılar', S, "const hazir = d.hazir === true;", "const hazir = d.hazir !== false;"),
    ('K9 okumaVar sıfırda', S, "return n !== null && n > 0;", "return n !== null;"),
    ('K10 tur ATR ort hanesi 0', S, "deger: gercek && atrOrt !== null ? fiyatHane(atrOrt, 2) : BOS", "deger: gercek && atrOrt !== null ? fiyatHane(atrOrt, 0) : BOS"),
    ('V1 ritim arkada döner', V, "const etkin = seferAcik && baglam.etkin;", "const etkin = seferAcik;"),
    ('V2 kilitten sonra tazeleme yok', V, "      setTik(x => x + 1);\n", ""),
    ('V3 kapanışta tazeleme yok', V, "bekle: o => S.tazelemeBeklemesi(o.sonrakiKapanisMs, Date.now(), 0) * 1000,", "bekle: () => null,"),
    ('V4 429 OFFLINE sayılır', V, "if (h.tur === 'sinirli') return { veri: null, okunamadi: false, sunucu: 'sinirli' };",
     "if (h.tur === 'sinirli') return { veri: null, okunamadi: true, sunucu: null };"),
    ('V5 sefer kapalı OFFLINE', V, " || h.tur === 'seferKapali') return onceki;", ") return onceki;"),
    ('V6 SPACE satırı genel', V, "h.tur === 'rejimReddi' && h.neden === 'SPACE' && h.kalanMum !== undefined", "false"),
    ('V7 sunucu satırı yok', V, "{oniz.sunucu !== null ? (", "{false ? ("),
    ('V8 puan korunur satırı yok', V, "const korunur = sebep?.tur === 'kapi' && sebep.neden === 'OFFLINE' && (g?.okumalar.some(S.suruyor) ?? false);", "const korunur = false;"),
    ('V9 turu kapatan sonuçta ses', V, "    if (baglam.tur && turBittiMi(baglam.tur.durum)) return;\n", ""),
    ('V10 arkada olay', V, "const son = baglam.etkin ? S.sonOlay(S.yeniSonuclar(oncekiIz.current, zs)) : null;", "const son = S.sonOlay(S.yeniSonuclar(oncekiIz.current, zs));"),
    ('V11 eşik biten okumada', V, "const cizgiler: TrainCizgisi[] = z && S.suruyor(z) ? [", "const cizgiler: TrainCizgisi[] = z ? ["),
    ('V12 taslak etiketi yok', V, "etiket: b.taslak ? t('sk.train.p09.kutuEtiketi') : null", "etiket: null"),
    ('V13 kayıt bekleniyor satırı yok', V, "{g?.bekliyor === 'KAYIT_BEKLENIYOR' ? (", "{false ? ("),
    ('V14 ret rengi hep soluk', V, "renk={renk(kararReddiMi(kararHatasi) ? 'zarar' : 'soluk')}", "renk={renk('soluk')}"),
    ('P1 kayıtta canlı hücre', P, "{kayitBekleniyor ? BOS : surenHucresi(okuma, simdi)}", "{surenHucresi(okuma, simdi)}"),
    ('P2 kayıtta PENCERE sayısı', P, "{kayit ? BOS : `${Math.min(okuma.k, okuma.pencereMum)} / ${okuma.pencereMum}`}", "{`${Math.min(okuma.k, okuma.pencereMum)} / ${okuma.pencereMum}`}"),
    ('P3 PUANLANIYOR pencere dolmadan', P, "suren && bekliyor === 'PUANLANIYOR' && okuma.k >= okuma.pencereMum ?", "suren && bekliyor === 'PUANLANIYOR' ?"),
    ('P4 biten okumada canlı konum', P, "konumMetni(suren ? okuma.konum : okuma.sonKonum)", "konumMetni(okuma.konum)"),
    ('P5 karne boş hâli yok', P, "{dk.bos !== null ? <KarakterSatiri metin={dk.bos} /> : null}", "{null}"),
    ('P6 gold çipi yok', P, "{seri && gold !== null ? <SkParaCipi deger={`+${gold}`} birim=\"gold\" /> : null}", "{null}"),
    ('R1 kayıt iskelet', T + 'kalip/kayit.tsx', "  rejim: KalipRejim,", "  rejim: KalipIskeleti,"),
    ('R2 karne bölümü yok', T + 'karne/kalipKarnesi.tsx', "  P09: P09Bolumu,", "  P09: null,"),
    ('R3 oynatıcı P09 karnesi yok', T + 'DersOynatici.tsx', " || (ders.kalip === 'rejim' && okumaVar(sefer.araKarne))", ""),
    ('R4 oynanan kümede yok', T + 'bicim.ts', "'likidite', 'tasfiye', 'rejim']);", "'likidite', 'tasfiye']);"),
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
