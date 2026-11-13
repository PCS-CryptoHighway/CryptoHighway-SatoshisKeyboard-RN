#!/usr/bin/env python3
"""RN R-16 (TRAIN-ESLIK dalga 2, P16 `itki` «Impulse: four paths») — `__tests__/p16.test.tsx` sınavının mutasyon sınavı.
Her mutant tek değişiklik; sınav 🔴 = TUTTU. Dosya her turda okunduğu hâliyle geri yazılır (`finally`): koşarken bu dosyalar
DÜZENLENMEZ. R-5 `train_p06_mutasyon.py` yöntemi.

Kullanım (kök RN-r16): SK_SERVER_DIR=<Server worktree> SK_SERVER_REF=<ref> SK_IOS_KOK=<iOS worktree> SK_IOS_REF=<ref> \
  python3 tools/nobet/train_p16_mutasyon.py [kod …]
"""
import pathlib, subprocess, sys

KOK = pathlib.Path(__file__).resolve().parents[2]
T = 'src/sk/ekranlar/train/'
S, V, R = T + 'kalip/itki/sunum.ts', T + 'kalip/KalipItki.tsx', T + 'kalip/itki/P16Parcalar.tsx'
TEST = T + '__tests__/p16.test.tsx'

M = [
    ('S1 ok ters', S, "(yon > 0 ? '↑' : yon < 0 ? '↓' : '')", "(yon > 0 ? '↓' : yon < 0 ? '↑' : '')"),
    ('S2 kat tek hane', S, "carpanMetni(x, dil(), { min: 2, max: 2 })", "carpanMetni(x, dil(), { min: 0, max: 2 })"),
    ('S3 kip çağrı önce okuma', S, "  if (o.okumaDustu) return 'cevrimdisi';\n  if (o.cagriVar) return 'cagri';", "  if (o.cagriVar) return 'cagri';\n  if (o.okumaDustu) return 'cevrimdisi';"),
    ('S4 izleme null bekleme', S, "  if (!o.izlemeVar) return 'cevrimdisi';\n", ""),
    ('S5 sekme M kıstırma yok', S, "sayac(Math.min(p.mumSayisi, m), m)", "sayac(p.mumSayisi, m)"),
    ('S6 sekme kayıt mum gibi', S, "return p.kayitBekleniyor ? { tur: 'kayit', sayac: s } : { tur: 'mum', sayac: s };", "return { tur: 'mum', sayac: s };"),
    ('S7 ölçü rolü amber', S, "(s.tur === 'olcu' ? 'veri' : s.tur === 'yok' ? 'soluk' : 'amber')", "(s.tur === 'yok' ? 'soluk' : 'amber')"),
    ('S8 hacim eşitlikte tik', S, "volK !== null && o.hacimKati > volK", "volK !== null && o.hacimKati >= volK"),
    ('S9 gövde oran yüzdesiz', S, "o.govdeYuzdesi >= oranYuzdesi(bodyMin)", "o.govdeYuzdesi >= bodyMin"),
    ('S10 son itkiler eski üstte', S, ".sort((a, b) => b.mumMs - a.mumMs)", ".sort((a, b) => a.mumMs - b.mumMs)"),
    ('S11 son itkiler 4', S, ".slice(0, 3);", ".slice(0, 4);"),
    ('S12 çağrısız itki metin', S, "(i.cagri && i.yol !== null ? 'metin' : 'soluk')", "(i.yol !== null ? 'metin' : 'soluk')"),
    ('S13 sayaç yuvarlama aşağı', S, "Math.max(0, Math.ceil(kalanSn))", "Math.max(0, Math.floor(kalanSn))"),
    ('S14 seçimsiz talimat', S, "  if (o.secim === 'YOK') return { tur: 'secimsiz' };\n", ""),
    ('S15 kapalı void sebebi geçer', S, "(s === 'offline' || s === 'nodata' ? s : null)", "s"),
    ('S16 ıska veri', S, "(a.isabet ? 'veri' : 'zarar')", "(a.isabet ? 'veri' : 'veri')"),
    ('S17 tuş seçimden önce yol', S, "  if (secim === null) return 'secilebilir';\n", ""),
    ('S18 okunan mum +1 yok', S, "Math.min(Math.max(o.mumSayisi, 0) + 1, Math.max(o.m, 1))", "Math.min(Math.max(o.mumSayisi, 0), Math.max(o.m, 1))"),
    ('S19 kap seçimsiz void', S, "  if (o.secim === null) return { tur: 'kapanis' };\n  if (o.voidMu)", "  if (o.voidMu)"),
    ('S20 aralık sırası sabit', S, "(yon > 0 ? [alt0, ust] : [ust, alt0])", "([alt0, ust])"),
    ('S21 SEÇİLMEDİ isabet yazar', S, "    if (y === 'YOK') return [ad, { metin: tam(n), rol: 'soluk' }, BOS_HUCRE, BOS_HUCRE];\n", ""),
    ('S22 n 0 sayım yazar', S, "if (n === null || n <= 0) return [ad, BOS_HUCRE, BOS_HUCRE, BOS_HUCRE];", "if (n === null) return [ad, BOS_HUCRE, BOS_HUCRE, BOS_HUCRE];"),
    ('S23 kapalı sebep nodata dipnotu', S, "voidSebepleri.some(s => s !== 'offline' && s !== 'closed')", "voidSebepleri.some(s => s !== 'offline')"),
    ('S24 pay aralık dışı kabul', S, "v >= 0 && v <= 1 ?", "v >= 0 ?"),
    ('S25 KARARSIZ payı', S, "return [ad, { metin: tam(n), rol: 'metin' }, payMetni(nesne(piyasa!.piyasaPayi)[y])];", "return [ad, { metin: tam(n), rol: 'metin' }, payMetni(nesne(piyasa!.piyasaPayi)[y] ?? 0)];"),
    ('S26 kare5 kazandı şartı yok', S, "const bitti = kazandi !== null && puanlanan !== null && isabet !== null;", "const bitti = puanlanan !== null && isabet !== null;"),
    ('S27 isabet rengi hep kazanç', S, "say(isabet, (isabet ?? 0) > 0 ? 'kazanc' : 'metin')", "say(isabet, 'kazanc')"),
    ('S28 bekleme cümleyle de', S, "if (!seferAcik || Array.isArray(k.cumle)) return null;", "if (!seferAcik) return null;"),
    ('V1 gövde secim', V, "await baglam.kararVer(x.id, { yol });", "await baglam.kararVer(x.id, { secim: yol });"),
    ('V2 409 tek satır yok', V, "    if (h?.tur === 'pencereKapali') setKapananTur(x.id);\n", ""),
    ('V3 seçilmişte tuş açık', V, "const acikTus = canli && !mesgul && (g?.yol ?? null) === null;", "const acikTus = canli && !mesgul;"),
    ('V4 grafik işareti yön ters', V, "yukari: gg.yon > 0, renk: renk('amber')", "yukari: gg.yon < 0, renk: renk('amber')"),
    ('V5 aralık çizgisi düz', V, "fiyat: ust, renk: renk('veri'), stil: 'kesik'", "fiyat: ust, renk: renk('veri'), stil: 'duz'"),
    ('V6 okuma düştü sayılmaz', V, "okumaDustu: baglam.okumaHatasi !== null,", "okumaDustu: false,"),
    ('V7 donmuş kart yok', V, "  if (p) return p;\n", ""),
    ('V8 ret rengi hep soluk', V, "renk={renk(kararReddiMi(kararHatasi) ? 'zarar' : 'soluk')}", "renk={renk('soluk')}"),
    ('V9 yön rozeti ters', V, "rol={yukari ? 'veri' : 'zarar'}", "rol={yukari ? 'zarar' : 'veri'}"),
    ('R1 önizleme biten seferde de', R, "    if (!acik) return;\n    let iptal", "    let iptal"),
    ('R2 tur yeri ilk turdan', R, "for (const x of [...sefer.turlar].reverse()) {", "for (const x of [...sefer.turlar]) {"),
    ('R3 ✓ işareti yok', R, "{tik ? <SkYazi testID={testID ? `${testID}-tik` : undefined}", "{false ? <SkYazi testID={testID ? `${testID}-tik` : undefined}"),
    ('R4 gold çipi yok', R, "{typeof sefer.odul?.gold === 'number' ? (", "{false ? ("),
    ('K1 karne bölümü yok', T + 'karne/kalipKarnesi.tsx', "  P16: P16Bolumu,", "  P16: null,"),
]


def kos() -> int:
    return subprocess.run(['npx', 'jest', '--no-cache', '--testTimeout=60000', TEST], cwd=KOK, capture_output=True, text=True).returncode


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
