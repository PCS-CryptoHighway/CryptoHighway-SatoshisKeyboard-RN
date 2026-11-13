#!/usr/bin/env python3
"""RN R-P + R-A (TRAIN-ESLIK dalga 0) — sözleşme ve bağlam sınavlarının mutasyon sınavı. Her mutant tek değişiklik;
sınav 🔴 = TUTTU. Dosya her turda okunduğu hâliyle geri yazılır (`finally`): koşarken bu dosyalar DÜZENLENMEZ.

Kullanım (kök RN-rp): SK_SERVER_DIR=<Server worktree> SK_IOS_KOK=<iOS worktree> SK_IOS_REF=<ref> \
  python3 tools/nobet/train_rp_mutasyon.py
Sınav türleri: jest <dosya> (yalnız o süit) · tsc (`--noEmit`) · dogrula (`sozlesme/uret.mjs --dogrula`).
"""
import pathlib, subprocess, sys

KOK = pathlib.Path(__file__).resolve().parents[2]
T = 'src/sk/ekranlar/train/'
SOZ = T + '__tests__/sozlesme.test.ts'
DONGU = T + '__tests__/sinyal-dongu.test.tsx'

M = [
    # R-P · üretilmiş sözleşme
    ('P1 üretilmiş dosyada alan adı elle değişti', T + 'sozlesme/sunucu.ts', 'export type DersKartiDto = {\n  id: string;', 'export type DersKartiDto = {\n  kimlik: string;', 'dogrula'),
    ('P2 okuyucu: zorunlu alan eksikken geçer', T + 'sozlesme/sunucu.ts', "v[f] === undefined ? ist.includes(f) : uyar(x, v[f]),", "v[f] === undefined ? true : uyar(x, v[f]),", 'jest ' + SOZ),
    ('P3 okuyucu: tamsayı sınaması yok', T + 'sozlesme/sunucu.ts', "if (s === 'i') return Number.isSafeInteger(v);", "if (s === 'i') return typeof v === 'number';", 'jest ' + SOZ),
    ('P4 okuyucu: etiketli birleşim etiketsiz seçer', T + 'sozlesme/sunucu.ts', "o => uyar(o, v) && etiketUyar(o, a as string, v[a as string]),", "o => uyar(o, v),", 'jest ' + SOZ),
    ('P5 P11 önizlemesi P12 şemasıyla', T + 'tipler/tp-sl-tur.ts', "P11: okuyucu('P11OnizlemeDto')", "P11: okuyucu('P12OnizlemeDto')", 'jest ' + SOZ),
    ('P6 P09 görünür durum başka şemayla', T + 'tipler/rejim.ts', "export const gorunurOku = okuyucu('RejimGorunurDurum');", "export const gorunurOku = okuyucu('IkiliGorunurDurum');", 'jest ' + SOZ),
    ('P7 kalıp dosyasında ders eksik (P14)', T + 'tipler/zamana-yayma.ts', '    P14: {', '    P14x: {', 'jest ' + SOZ),
    ('P8 etiket başka kalıp adı', T + 'tipler/ikili.ts', "if (ders === 'P10') {\n    const veri = gorunurOku(v);\n    return veri ? { kalip: 'ikili', ders, veri } : null;", "if (ders === 'P10') {\n    const veri = gorunurOku(v);\n    return veri ? { kalip: 'rejim' as 'ikili', ders, veri } : null;", 'jest ' + SOZ),
    ('P9 kabuk tipinde Server\'da olmayan alan', T + 'tipler.ts', '  sunucuAcar: boolean;\n};', '  sunucuAcar: boolean;\n  sunucuAcik?: boolean;\n};', 'tsc'),
    ('P10 kartta sunucuAcar sınanmaz', T + 'tipler.ts', " && typeof v.sunucuAcar === 'boolean';", ';', 'jest ' + T + '__tests__/train.test.tsx'),
    # R-P · hata sınıfları
    ('H1 ESZAMANLI genel 400 olur', T + 'servis.ts', "    if (neden === 'ESZAMANLI') return { tur: 'eszamanli' };\n", '', 'jest ' + SOZ),
    ('H2 P04 adı P09 adından sonra', T + 'servis.ts', "if (icinde(BOLGE_RET_NEDENLERI, neden)) return { tur: 'bolgeReddi', neden };", "if (icinde(BOLGE_RET_NEDENLERI, neden) && neden !== 'TUR_DOLU') return { tur: 'bolgeReddi', neden };", 'jest ' + SOZ),
    ('H3 BOX_CHANGED nedeni okunmaz', T + 'servis.ts', "neden: icinde(KUTU_DEGISTI_NEDENLERI, neden) ? neden : undefined", 'neden: undefined', 'jest ' + SOZ),
    ('H4 SPACE kalan mum okunmaz', T + 'servis.ts', "kalanMum: typeof k === 'number' && Number.isFinite(k) ? k : undefined", 'kalanMum: undefined', 'jest ' + SOZ),
    ('H5 tanınmayan 4xx OFFLINE der', T + 'servis.ts', "  if (status >= 400 && status <= 499) return { tur: 'istekReddi' };\n", '', 'jest ' + SOZ),
    ('H6 429 sınırlı değil', T + 'servis.ts', "  if (status === 429) return { tur: 'sinirli' };\n", '', 'jest ' + SOZ),
    ('H7 dersle P17 eşiği okumaz', T + 'servis.ts', "esik: h.neden === 'FIYATA_YAKIN' ? esik : undefined };", 'esik: undefined };', 'jest ' + SOZ),
    ('H8 eşiksiz FIYATA_YAKIN %@ ile yazılır', T + 'servis.ts', 'if (h.esik === undefined || t(anahtar) === anahtar)', 'if (t(anahtar) === anahtar)', 'jest ' + SOZ),
    # R-A · önizleme
    ('O1 önizleme sorgusu boş değeri gönderir', T + 'servis.ts', "x[1] !== undefined && x[1] !== ''", 'x[1] !== undefined', 'jest ' + SOZ),
    ('O2 kalıcı hata döngüyü bitirmez', T + 'servis.ts', "      if (ONIZLEME_KALICI.has(s.hata.tur)) return;\n", '', 'jest ' + SOZ),
    ('O3 429 tavanda değil', T + 'servis.ts', "gecikme(deneme, s.hata.tur === 'sinirli',", 'gecikme(deneme, false,', 'jest ' + SOZ),
    ('O4 başarı geri çekilmeyi sıfırlamaz', T + 'servis.ts', '      deneme = 0;\n      ms = o.bekle(s.veri);', '      ms = o.bekle(s.veri);', 'jest ' + SOZ),
    ('O5 durdurulunca cevap yazılır', T + 'servis.ts', '    const s = await o.sor();\n    if (durdu) return;', '    const s = await o.sor();', 'jest ' + SOZ),
    # R-A · oynatıcı bağlamı
    ('A1 okuma hatası seferi siler (eski hâl)', T + 'DersOynatici.tsx', '      setHata(c.hata);\n      okumaHatasiRef.current = c.hata;', '      seferSil();\n      setHata(c.hata);\n      okumaHatasiRef.current = c.hata;', 'jest ' + DONGU),
    ('A2 okuma dönünce satır kalır', T + 'DersOynatici.tsx', '      setHata(h => (h === eski ? null : h));\n', '', 'jest ' + DONGU),
    ('A3 bağlam okuma hatasını taşımaz', T + 'DersOynatici.tsx', '    okumaHatasi,\n    yenidenSor,', '    okumaHatasi: null,\n    yenidenSor,', 'jest ' + DONGU),
    ('A4 yeniden sor önce tazelemez', T + 'DersOynatici.tsx', '    onceTazele.current = true;\n    setRitim(x => x + 1);', '    setRitim(x => x + 1);', 'jest ' + DONGU),
    ('A5 ritim arkada da döner', T + 'DersOynatici.tsx', '    if (!etkin) return;\n    let iptal = false;', '    let iptal = false;', 'jest ' + DONGU),
    ('A6 odak düşmez (yalnız AppState)', T + 'DersOynatici.tsx', '  const etkin = odakta && onde;', '  const etkin = onde;', 'jest ' + DONGU),
    ('A7 sunucuAcar ritme girmez', T + 'DersOynatici.tsx', '  return sunucuAcar ? 15_000 : null;', '  return null;', 'jest ' + DONGU),
    ('A8 sunucuAcar kalıp adından türetilir', T + 'DersOynatici.tsx', '    sunucuAcar: d.sunucuAcar,', "    sunucuAcar: d.kalip === 'sinyal-seferi' && false,", 'jest ' + DONGU),
    ('A9 şerit satırı dokunulmaz', T + 'DersOynatici.tsx', 'yenidenSor={okumaHatasi ? yenidenSor : undefined}', 'yenidenSor={undefined}', 'jest ' + DONGU),
]


def kos(sinav: str) -> int:
    if sinav == 'tsc':
        cmd = ['npx', 'tsc', '--noEmit', '-p', '.']
    elif sinav == 'dogrula':
        cmd = ['node', T + 'sozlesme/uret.mjs', '--dogrula']
    else:
        cmd = ['npx', 'jest', '--no-cache', '--testTimeout=60000', sinav.split(' ', 1)[1]]
    return subprocess.run(cmd, cwd=KOK, capture_output=True, text=True).returncode


for s in sorted({m[4] for m in M}):
    if kos(s) != 0:
        sys.exit(f'taban yeşil değil: {s}')
print('taban yeşil', flush=True)
tuttu = 0
for ad, yol, eski, yeni, sinav in M:
    p = KOK / yol
    orj = p.read_text()
    if orj.count(eski) != 1:
        print(f'{ad}: ÇAPA {orj.count(eski)}', flush=True)
        continue
    try:
        p.write_text(orj.replace(eski, yeni))
        k = kos(sinav)
    finally:
        p.write_text(orj)
    durum = 'TUTTU' if k != 0 else 'KAÇTI'
    tuttu += k != 0
    print(f'{ad}: {durum}', flush=True)
print(f'{tuttu}/{len(M)}')
