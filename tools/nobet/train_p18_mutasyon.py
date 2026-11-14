#!/usr/bin/env python3
"""RN R-18 (TRAIN-ESLIK dalga 2, P18 `akis`) — `__tests__/p18.test.tsx` sınavının mutasyon sınavı. Her mutant tek
değişiklik; sınav 🔴 = TUTTU. Dosya her turda okunduğu hâliyle geri yazılır (`finally`): koşarken bu dosyalar DÜZENLENMEZ.

Kullanım (kök RN-r18): SK_SERVER_DIR=<Server worktree> SK_IOS_KOK=<iOS worktree> SK_IOS_REF=<ref> \
  python3 tools/nobet/train_p18_mutasyon.py [kod …]   ·   --capa: yalnız çapaları say (jest yok)
"""
import pathlib, subprocess, sys

KOK = pathlib.Path(__file__).resolve().parents[2]
T = 'src/sk/ekranlar/train/'
S, V, P, O = T + 'kalip/akis/sunum.ts', T + 'kalip/KalipAkis.tsx', T + 'kalip/akis/P18Parcalar.tsx', T + 'DersOynatici.tsx'
TEST = T + '__tests__/p18.test.tsx'
N, C = 'src/sk/sayi/sayi.ts', T + 'parcalar/SkSecimCipi.tsx'  # X224

M = [
    ('S1 ritim üst sınırı yok', S, "return Math.min(UZUN_RITIM, Math.max(1, (kapanis - simdiMs) / 1000));", "return Math.max(1, (kapanis - simdiMs) / 1000);"),
    ('S2 kısa ritim payı açık', S, "return simdiMs - kapanis <= KISA_RITIM_PAYI_MS ? KISA_RITIM : null;", "return KISA_RITIM;"),
    ('S3 ÇAĞRI da kısa ritim', S, "(durum !== 'PENCERE' && durum !== 'KAYIT')", "(durum !== 'PENCERE' && durum !== 'KAYIT' && durum !== 'CAGRI')"),
    ('S4 kapı pencere 0', S, "!o.etkinVar && o.pencere > 0 &&", "!o.etkinVar &&"),
    ('S5 kapı denenen bakmaz', S, " && !o.denenen.has(o.pencere);", ";"),
    ('S6 idem kart kapsamı sabit', S, "if (islem === 'kart') return `kart:${sonW ?? -1}`;", "if (islem === 'kart') return 'kart';"),
    ('S7 idem seçim son kart', S, "if (islem === 'sec') return `sec:${etkinW ?? -1}`;", "if (islem === 'sec') return `sec:${sonW ?? -1}`;"),
    ('S8 geri çekilme tavanı yok', S, "!yinelenir || deneme < 1 || deneme >= KART_DENEME_TAVANI ? null", "!yinelenir || deneme < 1 ? null"),
    ('S9 geri çekilme kalıcıda da', S, "!yinelenir || deneme < 1 || deneme >= KART_DENEME_TAVANI ? null : 2 ** deneme", "deneme < 1 || deneme >= KART_DENEME_TAVANI ? null : 2 ** deneme"),
    ('S10 geri çekilme doğrusal', S, ": 2 ** deneme;", ": 2 * deneme;"),
    ('S11 X195 PENCERE seri boş kalır', S, "  if (kart.seri.length > 0 || kart.durum !== 'PENCERE') return [...kart.seri];", "  return [...kart.seri];"),
    ('S12 X195 önceki pencere sızar', S, "nobet.filter(n => n.dakikaMs >= kart.W && (winMs == null || n.dakikaMs < kart.W + winMs))", "nobet.filter(n => winMs == null || n.dakikaMs < kart.W + winMs)"),
    ('S13 X195 pencere sonu dahil', S, "n.dakikaMs < kart.W + winMs", "n.dakikaMs <= kart.W + winMs"),
    ('S14 X195 oluşan düşer', S, "const nobet = [...serit, ...(olusan ? [olusan] : [])];", "const nobet = [...serit];"),
    ('S15 «This window» hep', S, "etkinDurum == null || etkinDurum === 'PENCERE'", "true"),
    ('S16 X193 seçim de sessiz', S, "kalip === 'akis' && karar.islem === 'kart'", "kalip === 'akis'"),
    ('S17 kart gövdesi küçük harf', S, "/^[A-Z0-9]{2,20}$/", "/^[A-Za-z0-9-]{1,20}$/"),
    ('S18 kısa USDT kalır', S, ".split('USDT').join('')", ""),
    ('S19 VOID offline veri yok', S, "t(k.voidNeden === 'nodata' ? 'sk.train.durum.void' : 'sk.train.p12.void')", "t('sk.train.durum.void')"),
    ('S20 isabet kazanç değil veri', S, "rol: k.isabet ? 'kazanc' : 'zarar' };", "rol: k.isabet ? 'veri' : 'zarar' };"),
    # S21 · S22 (X196 iki taraf `iki`) X224'te emekli: ALINAN / SATILAN kısa adet çiftine geçti (Z1–Z9 · Z27 aynı iddiayı taşır).
    ('S23 fark işaretsiz', S, "{ min: FARK_HANESI, max: FARK_HANESI }, true), dil)", "{ min: FARK_HANESI, max: FARK_HANESI }), dil)"),
    ('Y1 X211 fark hanesi 1', S, "export const FARK_HANESI = 0;", "export const FARK_HANESI = 1;"),
    ('Y2 X211 fark değişken hane', S, "{ min: FARK_HANESI, max: FARK_HANESI }, true), dil)", "{ min: 0, max: 1 }, true), dil)"),
    ('Y3 X210 başka sefer taşınır', S, "k && k.sefer === seferId && semboller.includes(k.sembol)", "k && semboller.includes(k.sembol)"),
    ('Y4 X210 SYMS dışı döner', S, "k && k.sefer === seferId && semboller.includes(k.sembol)", "k && k.sefer === seferId"),
    ('Y5 X210 kapalı seferde döner', S, "return seferAcik && k && k.sefer", "return k && k.sefer"),
    ('Y6 X210 ayraç baştan', S, "const i = k.lastIndexOf('|');", "const i = k.indexOf('|');"),
    ('Y7 X210 sürerken siler', S, "return k === null || (!seferAcik && k.sefer === seferId);", "return k === null || k.sefer === seferId;"),
    ('Y8 X210 bozuk silinmez', S, "return k === null || (!seferAcik && k.sefer === seferId);", "return k !== null && !seferAcik && k.sefer === seferId;"),
    ('Y9 X210 dokunuş kaydetmez', V, "if (seferAcik) SecimKaydi.yaz(sefer.id, x);", ""),
    ('Y10 X210 kayıt beklenmeden kart', V, "    if (!kayitOkundu || !govde ||", "    if (!govde ||"),
    ('Y11 X210 karne silmez', P, "React.useEffect(() => { if (seferId) SecimKaydi.temizle(seferId, seferAcik).catch(() => undefined); }, [seferId, seferAcik]);", ""),
    ('Y12 X206 tf %% kalır', T + 'dil.ts', "    if (m === '%%') return '%';\n", ""),
    ('S24 fiyat artısız', S, "sonlu(pX) ? `${pX > 0 ? '+' : ''}${iki(pX, dil)}` : TIRE", "sonlu(pX) ? iki(pX, dil) : TIRE"),
    ('S26 okuma H\'ye yığılır', S, "if ((OKUMALAR as readonly string[]).includes(o)) okuma[o as Okuma] += 1;", "if ((OKUMALAR as readonly string[]).includes(o)) okuma.H += 1;"),
    ('S27 PAY aralık dışı yazılır', S, "!sonlu(v) || v < 0 || v > 1 ? TIRE", "!sonlu(v) ? TIRE"),
    ('S28 sayaç oranı yuvarlanmaz', S, "Math.ceil(Math.max(0, kalanSn))", "Math.max(0, kalanSn)"),
    # S29 (oluşan artısız) X224'te emekli: `olusanSozu` kalktı (pilot ham birikimli sayı yazmaz).
    ('V1 seçimden sonra kart açılır (kapı bypass)', V, "mesgulRef.current || !A.kartAcilir(", "mesgulRef.current || false && !A.kartAcilir("),
    ('V2 X194 geri çekilmede yinelenir bakılmaz', V, "A.kartGeriCekilme(h !== null && yinelenirMi(h), n)", "A.kartGeriCekilme(true, n)"),
    ('V3 deneme sayacı artmaz', V, "const n = (denemeler.current.get(w) ?? 0) + 1;", "const n = 1;"),
    ('V4 geri çekilmede denenen kalır', V, "        denenen.current.delete(w);\n", ""),
    ('V5 WINDOW_CLOSED tuşlar kalır', V, "if (h?.tur === 'pencereKapali') setKapananW(W);", ""),
    ('V6 X200 grafik seçilide', S, "=> etkinSym ?? secili ?? ilk;", "=> secili ?? etkinSym ?? ilk;"),
    ('X1 X200 kart açıkken dokunuş yazılmaz', V, "const x = A.cipDokunusu(s); setSecili(x);", "const x = A.cipDokunusu(s); if (!etkin) setSecili(x);"),
    ('X2 X200 açma sembolü ilk', S, "=> secili ?? ilk;", "=> ilk ?? secili;"),
    ('X3 X200 SIRADAKİ hiç', S, "secili !== null && secili === sembol && secili !== etkinSym ? 'siradaki' : 'bos'", "'bos'"),
    ('X4 X200 kartta seçili kart değil seçim', S, "  if (sembol === etkinSym) return 'secili';", "  if (sembol === (secili ?? etkinSym)) return 'secili';"),
    ('X5 X200 NEXT rozeti verilmez', V, "=== 'siradaki' ? t('sk.train.p18.siradaki') : undefined}", "=== 'siradaki' ? undefined : undefined}"),
    ('V7 This window kartta da', V, "{A.buPencereGorunur(etkin ? String(etkin.durum) : null) && seferAcik ? (", "{seferAcik ? ("),
    ('V8 DOLUYOR yok', V, "durum={etkin?.durum === 'PENCERE' ? t('sk.train.p18.doluyor') : null}", "durum={null}"),
    ('V9 eksen yok', V, "eksen={etkin ? A.seritEkseni(etkin.W, winMs) : null}", "eksen={null}"),
    ('V10 okuma hatasında kart açılır', V, "!A.kartAcilir({ seferAcik, okumaDustu,", "!A.kartAcilir({ seferAcik, okumaDustu: false,"),
    ('V11 ham sembol grafiğe', V, "<TrainGrafigi sembol={A.kisaSembol(grafikSembolu)}", "<TrainGrafigi sembol={grafikSembolu}"),
    ('V12 son kart etkinle aynıyken de', V, "{son && (etkin === null || etkin.W !== son.W) ? <SonKart", "{son ? <SonKart"),
    ('V13 bant sözü yok', V, "{bant ? <SkYazi testID=\"p18-bant\"", "{false ? <SkYazi testID=\"p18-bant\""),
    ('V14 açma hatası yok', V, "{acmaHatasi ? <SkYuzeyDurumu testID=\"p18-acma-hatasi\"", "{false ? <SkYuzeyDurumu testID=\"p18-acma-hatasi\""),
    ('P1 piyasa sayacı tam yerine kesik', P, "metin={sayim ? A.sayacSozu(sayim.tam, dil()) : '—'}", "metin={sayim ? A.sayacSozu(sayim.tam + sayim.kesik, dil()) : '—'}"),
    ('P2 kesik satırı hep', P, "{sayim && sayim.kesik > 0 ? (", "{sayim ? ("),
    ('P3 bozuk önizleme eski sayım', P, "yaz: s => setO(s.veri ?? null),", "yaz: s => { if (s.veri) setO(s.veri); },"),
    ('P4 süre rozeti yok', P, "{x.rozet === 'SURESI_DOLDU' ? <SkRozet", "{false ? <SkRozet"),
    ('P5 nodata dipnotu yok', P, "{x.void.nodata > 0 ? metin(", "{false ? metin("),
    ('P6 geometri pencere başı bağlar', P, "&& !pencereBasi;", ";"),
    # P7 (ilk tur) «delik sıfırlamaz» EŞDEĞER mutanttı: dakika aralığı kuralı delikten sonra çizgiyi zaten kırar (iOS'ta da ikisi birlikte).
    ('P7 geometri boşluk eşiği 120 sn', P, "n.dakikaMs - onceki <= 60_000", "n.dakikaMs - onceki <= 120_000"),
    ('O1 X193 kart sesli', O, "    if (!sessiz) fx.eylem('action', 'light');", "    fx.eylem('action', 'light');"),
    ('O2 X193 kabul sesli', O, "    if (!sessiz) fx.eylem('tradeOpen', 'medium');", "    fx.eylem('tradeOpen', 'medium');"),
    ('O3 ritim P18 kolu yok', O, "  if (r !== null) return r * 1000;\n", ""),
    ('O4 idem tek kapsam', O, "  if (ders.kalip !== 'akis') return islem ?? '';", "  return islem ?? '';"),
    # ── X224 (KARAR 158 · iOS d2cb76cb) ──
    ('Z1 X224 çift küçükten', N, "const d = kisaAdetDilimi(Math.max(Math.abs(a), Math.abs(b)));", "const d = kisaAdetDilimi(Math.min(Math.abs(a), Math.abs(b)));"),
    ('Z2 X224 yarım yukarı', N, "Math.floor((Math.abs(n) / d.bolen) * olcek + 1e-9)", "Math.round((Math.abs(n) / d.bolen) * olcek)"),
    ('Z3 X224 K hanesi 2', N, "buyuk >= 1e3 ? { bolen: 1e3, hane: 1, harf: 1 }", "buyuk >= 1e3 ? { bolen: 1e3, hane: 2, harf: 1 }"),
    ('Z4 X224 100–999 2 hane', N, "buyuk >= 100 ? { bolen: 1, hane: 0, harf: 0 }", "buyuk >= 100 ? { bolen: 1, hane: 2, harf: 0 }"),
    ('Z5 X224 M dilimi yok', N, "      : buyuk >= 1e6 ? { bolen: 1e6, hane: 2, harf: 2 }\n", ""),
    ('Z6 X224 B dilimi yok', N, "    : buyuk >= 1e9 ? { bolen: 1e9, hane: 2, harf: 3 }\n", ""),
    ('Z7 X224 TR boşluk düz', N, "tr: ['', '\\u00A0B',", "tr: ['', ' B',"),
    ('Z8 X224 ikilik payı yok', N, "* olcek + 1e-9)", "* olcek)"),
    ('Z9 X224 eksi düşer', N, "return (n < 0 && v > 0 ? '-' : '') + sayiMetni(v,", "return sayiMetni(v,"),
    ('Z10 X224 pencere W bakmaz', S, "W != null && simdiW > 0 && W === simdiW", "W != null"),
    ('Z12 X224 eski pencere süzülmez', S, "return p && pencereGecerli(p.W, simdiW) ? p : null;", "return p;"),
    ('Z13 X224 çağrı coini CALL değil', S, "  if (cagriSym != null && cagriSym === sembol) return { tur: 'cagri' };\n", ""),
    ('Z14 X224 CALL sözü yok', S, "c.tur === 'cagri' ? t('sk.train.p18.cagri.kisa')", "c.tur === 'cagri' ? TIRE"),
    ('Z15 X224 hacim kısa adet değil', S, "deger: sonlu(hacim) ? kisaAdet(hacim, dil) : null", "deger: sonlu(hacim) ? sayiMetni(hacim, dil, { min: 0, max: 2 }) : null"),
    ('Z17 X224 PRICE canlı değil', V, "A.uclu(satir?.atr, canliFiyat, bp?.hacim, dil())", "A.uclu(satir?.atr, null, bp?.hacim, dil())"),
    ('Z18 X224 hacim eski pencereden', V, "A.uclu(satir?.atr, canliFiyat, bp?.hacim, dil())", "A.uclu(satir?.atr, canliFiyat, satir?.pencere?.hacim, dil())"),
    ('Z19 X224 çip dX eski pencereden', V, "A.gecerliPencere(izlemeSatiri(iz, s), pencere)?.dX", "izlemeSatiri(iz, s)?.pencere?.dX"),
    ('Z20 X224 her etkin kart CALL', V, "const cagriSym = etkin?.durum === 'CAGRI' ? etkin.sym : null;", "const cagriSym = etkin?.sym ?? null;"),
    ('Z21 X224 satır sırası', V, "<View testID=\"p18-bu-pencere-fiyat\">", "<View testID=\"p18-bu-pencere-fark-x\">"),
    ('Z22 X224 fark satırı birim', V, "deger={bp ? A.farkPayi(bp.dX, dil()) : '—'}", "deger={bp ? A.fiyatBirimi(bp.dX, dil()) : '—'}"),
    ('Z23 X224 alınan satırı ham', V, "deger={bp ? A.alinanSatilan(bp.alinan, bp.satilan, dil()) : '—'}", "deger={bp ? `${bp.alinan} / ${bp.satilan}` : '—'}"),
    ('Z25 X224 çip 2. satırı çizilmez', C, "{altSatir !== undefined ? (", "{false ? ("),
    ('Z26 X224 üç hücre çizilmez', V, "<P18Uclusu kolonlar=", "<View kolonlar="),
    ('Z27 X224 kilit kartı çift değil', S, "alinanSatilan: alinanSatilan(o.alinan, o.satilan, dil),", "alinanSatilan: `${iki(o.alinan, dil)} / ${iki(o.satilan, dil)}`,"),
    ('R1 kayıt iskelet', T + 'kalip/kayit.tsx', "  akis: KalipAkis,", "  akis: KalipIskeleti,"),
    ('R2 karne bölümü yok', T + 'karne/kalipKarnesi.tsx', "  P18: P18Bolumu,", "  P18: null,"),
]


def kos() -> int:
    # Orkestra 11-13 akşam: her jest çağrısı süre sınırlı (asılı kalmasın); süre aşımı da 🔴 sayılır.
    # X224: alarm `npx` değil node'u exec eder (npx alt süreci alarmla ölmez, sahipsiz kalır — orkestra 11-13).
    return subprocess.run(['perl', '-e', 'alarm 300; exec @ARGV', 'node', 'node_modules/jest/bin/jest.js', '--no-cache', '--testTimeout=60000', TEST], cwd=KOK, capture_output=True, text=True).returncode


if '--capa' in sys.argv:
    bozuk = [(ad, (KOK / y).read_text().count(e)) for ad, y, e, _ in M if (KOK / y).read_text().count(e) != 1]
    print(f'{len(M)} mutant · bozuk çapa {bozuk}')
    sys.exit(1 if bozuk else 0)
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
