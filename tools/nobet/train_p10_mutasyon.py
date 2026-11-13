#!/usr/bin/env python3
"""RN R-10 (TRAIN-ESLIK dalga 2, P10 `ikili`) — `__tests__/p10.test.tsx` sınavının mutasyon sınavı. Her mutant tek
değişiklik; sınav 🔴 = TUTTU. Dosya her turda okunduğu hâliyle geri yazılır (`finally`): koşarken bu dosyalar DÜZENLENMEZ.

Kullanım (kök RN-r10): SK_SERVER_DIR=<Server worktree> SK_SUNUCU_KOK=<aynı> SK_IOS_KOK=<iOS worktree> SK_IOS_REF=<ref> \
  python3 tools/nobet/train_p10_mutasyon.py [kod …]      (--capa: yalnız çapaları say, jest koşma)
"""
import pathlib, subprocess, sys

KOK = pathlib.Path(__file__).resolve().parents[2]
T = 'src/sk/ekranlar/train/'
S, V, P = T + 'kalip/ikili/sunum.ts', T + 'kalip/KalipIkili.tsx', T + 'kalip/ikili/P10Parcalar.tsx'
B, O = T + 'bilesen.tsx', T + 'DersOynatici.tsx'
TEST = T + '__tests__/p10.test.tsx'

M = [
    ('S1 aynı coin kapısı yok', S, "  if (a === b) return { tur: 'kapi', neden: 'AYNI_COIN' };\n", ''),
    ('S2 okunamadı bekleyenden sonra', S, "  if (o.okunamadi) return { tur: 'kapi', neden: 'OFFLINE' };\n  if (o.bekleyenVar) return { tur: 'kapi', neden: 'BEKLEYEN_VAR' };", "  if (o.bekleyenVar) return { tur: 'kapi', neden: 'BEKLEYEN_VAR' };\n  if (o.okunamadi) return { tur: 'kapi', neden: 'OFFLINE' };"),
    ('S3 bilinmeyen neden kapı', S, "if (p.neden !== null && p.neden !== 'bilinmeyen')", 'if (p.neden !== null)'),
    ('S4 kilitAcik okunmaz', S, "  if (!p.kilitAcik) return { tur: 'yukleniyor' };\n", ''),
    ('S5 sürgü dokunuşu aranmaz', S, "return o.dokunuldu ? null : { tur: 'surguyeDokunulmadi' };", 'return null;'),
    ('S6 başka çiftin önizlemesi geçer', S, "if (!p || p.a !== a || p.b !== b) return { tur: 'yukleniyor' };", "if (!p) return { tur: 'yukleniyor' };"),
    ('S7 sürgü sınırı aşağı yuvarlanır', S, 'Math.round(1 / step)', 'Math.floor(1 / step)'),
    ('S8 USDT kesilmez', S, "(s.endsWith('USDT') && s.length > 4 ? s.slice(0, -4) : s)", '(s)'),
    ('S9 pencereler sıralanmaz', S, 'return [...s].sort((a, b) => a - b);', 'return [...s];'),
    ('S10 en uzun pencere çizilir', S, 'ws.filter(w => w < uzun && w < n)', 'ws.filter(w => w < n)'),
    ('S11 dikey bir bar kayık', S, 'zamanMs: zaman[n - w] }', 'zamanMs: zaman[n - w - 1] }'),
    ('S12 pencere sonu bugün', S, 'sonMs: pencereMs - ivms,', 'sonMs: pencereMs,'),
    ('S13 odak en eski', S, 'm === null || x.n > m.n ? x : m', 'm === null || x.n < m.n ? x : m'),
    ('S14 şerit çifti sonCift önce', S, '  if (o) return { a: o.a, b: o.b };\n', ''),
    ('S15 tur varken 0/ROUND', S, 'if (turVar || boyu === null || boyu < 1) return null;', 'if (boyu === null || boyu < 1) return null;'),
    ('S16 anlık ölçüm de olay', S, "eski[x.id] === 'bekliyor' && x.st !== 'bekliyor'", "x.st !== 'bekliyor'"),
    ('S17 VOID kazanç sesi', S, "(x.st === 'void' ? 'soluk' : x.isabet === true ? 'kazanc' : 'kayip')", "(x.isabet === true ? 'kazanc' : 'kayip')"),
    ('S18 r işaretsiz', S, "return (v > 0 ? '+' : '') + sayiMetni", 'return sayiMetni'),
    ('S19 TERS soluk', S, "b === 'TERS' ? 'zarar' : 'soluk'", "b === 'TERS' ? 'soluk' : 'soluk'"),
    ('S20 bilinmeyen st kabul', S, 'if (x.n < 1 || !icinde(DURUMLAR, x.st) || ', 'if (x.n < 1 || '),
    ('S21 boyu 0 kabul', S, 'if (!g || g.sayac.boyu < 1) return null;', 'if (!g) return null;'),
    ('S22 bilinmeyen eksik kalır', S, 'eksik: icinde(EKSIK_SERILER, p.eksik) ? p.eksik : null,', 'eksik: p.eksik as EksikSeri | null,'),
    ('S23 tablo ters çevrilmez', S, 'satirlar.slice(-EN_COK_SATIR).reverse()', 'satirlar.slice(-EN_COK_SATIR)'),
    ('S24 defter eskiden yeniye', S, '(x.kilit !== y.kilit ? y.kilit - x.kilit : y.n - x.n)', '(x.kilit !== y.kilit ? x.kilit - y.kilit : y.n - x.n)'),
    ('S25 ORT veri rolü yok', S, "s === 'ort' ? 'veri' : 'metin'", "'metin'"),
    ('S26 oran sayısız', S, 'isabetSayisi === null || tahminSayisi === null ? yuzde :', 'true ? yuzde :'),
    ('S27 tur bitti > ', S, 'olculen >= boyu : false', 'olculen > boyu : false'),
    ('S28 isabet hep kazanç', S, "(isabet ?? 0) > 0 ? 'kazanc' : 'metin'", "'kazanc'"),
    ('S29 dünkü kilit yalnız saat', S, '  if (an.gun === saatParcalari(simdiMs, timeZone).gun) return hhmm;\n', '  return hhmm;\n'),
    ('S30 karne r işaretsiz', S, '{ min: 2, max: 2 }, true))', '{ min: 2, max: 2 }))'),
    ('S31 boş dizi tahmin sayılır', S, 'Array.isArray(a) && a.length > 0', 'Array.isArray(a)'),
    ('S32 defter sefer sürerken', S, '=> !seferAcik;', '=> true;'),
    ('S33 süre anahtarı sınanmaz', S, "if (!s || s.anahtar !== 'train:p10.sure.kapandi') return null;", 'if (!s) return null;'),
    ('S34 sefer kapalı OFFLINE', S, "|| h.tur === 'seferKapali') return onceki;", ') return onceki;'),
    ('S35 429 OFFLINE', S, "if (h.tur === 'sinirli' || h.tur === 'istekReddi') return", "if (h.tur === 'istekReddi') return"),
    ('S36 bitmeden kazandı', S, '  const kazandi: Hucre | null = !bitti ? null', '  const kazandi: Hucre | null = false ? null'),
    ('V1 kabulde sürgü kalır', V, '      if (h === null) setDokunuldu(false);\n', ''),
    ('V2 sefer kapalıda yeniden sorulmaz', V, "      if (h?.tur === 'seferKapali') baglam.yenidenSor();\n", ''),
    ('V3 kilitten sonra önizleme yok', V, '      setTik(x => x + 1);\n', ''),
    # İlk koşu (11-13 23:5x): «sunucu satırında kilit açık» EŞDEĞERDİ (sunucu satırı varken önizleme düşer → sebep ≠ null); gerçek değişikliğe çevrildi.
    ('V4 meşgulken kilit açık', V, 'const kilitAcik = sebep === null && oniz.sunucu === null && !mesgul;', 'const kilitAcik = sebep === null && oniz.sunucu === null;'),
    ('V5 OFFLINE sürgü açık', V, 'acik={!mesgul && !cevrimdisi}', 'acik={!mesgul}'),
    ('V6 sayaç 0/ROUND yok', V, '(seferAcik && baglam.tur === null ? {', '(false ? {'),
    ('V7 başka çiftin serisi çizilir', V, 'o && o.a === a && o.b === b ? o.seri : null', 'o ? o.seri : null'),
    ('V8 fiyat yazılmaz', V, '            ...(o.canli.a ? { [o.a]: o.canli.a.fiyat } : {}),\n', ''),
    ('V9 dersle yok', V, 'h = c ? dersle(c, ders) : null;', 'h = c;'),
    ('V10 seçici meşgulken açık', V, 'fiyatlar={fiyatlar} acik={!mesgul}', 'fiyatlar={fiyatlar} acik'),
    ('V11 kapı çift varken de', V, 'seferAcik && a === null ? () =>', 'seferAcik ? () =>'),
    ('V12 defter sırasız', V, '[...ts].sort((x, y) => y.n - x.n)', '[...ts]'),
    ('V13 olay sesi yok', V, '    cal(S.ses(son));\n', ''),
    ('V14 tost yok', V, '    if (m) setToast({ id: S.tostKimligi(son), metin: m });\n', ''),
    ('V15 tazeleme 2 sn payı yok', V, '(pencereMs + ivms - simdiMs) / 1_000 + 2)', '(pencereMs + ivms - simdiMs) / 1_000)'),
    ('P1 aynı coin seçilebilir', P, 'kapali={a === null ? [] : [a]}', 'kapali={[]}'),
    ('P2 sürgü ±10', P, 'min={-sinir} max={sinir}', 'min={-10} max={10}'),
    ('P3 tahmin adım gösterilir', P, 'r(adim === null ? null : adim * step)', 'r(adim)'),
    ('P4 fark işaretli', P, 'deger={ondalik(x.fark)}', 'deger={r(x.fark)}'),
    ('P5 karne defteri sefer sürerken', P, "defterGorunur(sefer.durum === 'ACIK')", 'true'),
    ('P6 gold yok', P, '{gold !== null ? <View', '{false ? <View'),
    ('P7 son ölçüm yok', P, 'r(sayac?.sonOlcum ?? null)', 'BOS'),
    ('P8 son çift yok', P, 'sayac?.sonCift ? cift(sayac.sonCift.a, sayac.sonCift.b) : BOS', 'BOS'),
    ('P9 VOID notu yok', P, '{k4.voidNotu !== null ?', '{false ?'),
    ('P10 düz seride pay tabanı yok', P, 'Math.max((mx - mn) * IKI_CIZGI.payOrani, IKI_CIZGI.payTabani)', '(mx - mn) * IKI_CIZGI.payOrani'),
    ('P11 boş hâl satırı yok', P, '{k5.satir !== null ?', '{false ?'),
    ('B1 şerit sembol okur', B, 'ikili ? (ic ? ikiliCift(ic.a, ic.b) : null) : ', ''),
    ('B2 şerit seferin tur sayacı', B, "tf('sk.train.durum.turSayaci', is ? String(is.n) : '—', is ? String(is.boyu) : '—')", "tf('sk.train.durum.turSayaci', String(n), String(sefer.hedefTur))"),
    ('O1 sefer sürerken karne yok', O, " || (ders.kalip === 'ikili' && ikiliTahminVar(sefer.araKarne))", ''),
    ('O2 NEXT ROUND yok', O, "t(ders.kalip === 'ikili' ? 'sk.train.p10.sonrakiTur' : 'sk.train.eylem.yeniSefer')", "t('sk.train.eylem.yeniSefer')"),
    ('R1 kayıt iskelet', T + 'kalip/kayit.tsx', '  ikili: KalipIkili,', '  ikili: KalipIskeleti,'),
    ('R2 karne bölümü yok', T + 'karne/kalipKarnesi.tsx', '  P10: P10Bolumu,', '  P10: null,'),
]


def kos() -> int:
    # Brif RN-KILIT 11-13: her jest çağrısı süre sınırlı (perl alarm 300); stdin kapalı (X218).
    return subprocess.run(['perl', '-e', 'alarm 300; exec @ARGV', './node_modules/.bin/jest', '--no-cache', '--testTimeout=60000', TEST],
                          cwd=KOK, capture_output=True, text=True, stdin=subprocess.DEVNULL).returncode


CAPA = '--capa' in sys.argv
SECIM = {a for a in sys.argv[1:] if not a.startswith('--')}
if SECIM:
    M = [m for m in M if m[0].split()[0] in SECIM]
if CAPA:
    bozuk = [(ad, (KOK / yol).read_text().count(eski)) for ad, yol, eski, _ in M if (KOK / yol).read_text().count(eski) != 1]
    print(f'{len(M)} mutant · çapa sorunu {len(bozuk)}', bozuk)
    sys.exit(1 if bozuk else 0)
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
