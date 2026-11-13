#!/usr/bin/env python3
"""RN R-1 (TRAIN-ESLIK dalga 1, P01 `tp-sl-tur`) — `__tests__/p01.test.tsx` sınavının mutasyon sınavı. Her mutant tek
değişiklik; sınav 🔴 = TUTTU. Dosya her turda okunduğu hâliyle geri yazılır (`finally`): koşarken bu dosyalar DÜZENLENMEZ.

Kullanım (kök RN-r1): SK_SERVER_DIR=<Server worktree> SK_IOS_KOK=<iOS worktree> SK_IOS_REF=<ref> \
  python3 tools/nobet/train_p01_mutasyon.py
"""
import pathlib, subprocess, sys

KOK = pathlib.Path(__file__).resolve().parents[2]
T = 'src/sk/ekranlar/train/'
K = T + 'kalip/tpSlTur/'
P = K + 'P01Parcalar.tsx'
V = K + 'P01.tsx'
TEST = T + '__tests__/p01.test.tsx'

M = [
    ('S1 kayıp eşiği net < 0', P, "kapananNetler[i] > 0 ? 'kazanc' : 'kayip'", "kapananNetler[i] >= 0 ? 'kazanc' : 'kayip'"),
    ('S2 açık tur ilk boş yerde değil', P, "acikVar && i === kapananNetler.length ? 'acik' : 'bos'", "acikVar && i === kapananNetler.length - 1 ? 'acik' : 'bos'"),
    ('S3 açık dolgu %30 değil', P, 'export const ACIK_DOLGU = 0.3;', 'export const ACIK_DOLGU = 0.35;'),
    ('S4 bilet SL ≥ giriş kabul', P, '!(sl < giris)', '!(sl <= giris)'),
    ('S5 fiyat işareti kırpılmaz', P, 'Math.min(1, Math.max(0, (fiyat - sl) / w))', '(fiyat - sl) / w'),
    ('S6 sefer bitti sırası (açık turdan önce)', P, "  if (o.acikTur) return { tur: 'acik', sira, girisMs: o.girisMs };\n  if (!o.seferAcik) return { tur: 'seferBitti' };", "  if (!o.seferAcik) return { tur: 'seferBitti' };\n  if (o.acikTur) return { tur: 'acik', sira, girisMs: o.girisMs };"),
    ('S7 429 tuşu kapatır', P, "    case 'canli':\n    case 'sinirli': return { tur: 'baslat', sira };", "    case 'sinirli': return { tur: 'cevrimdisi' };\n    case 'canli': return { tur: 'baslat', sira };"),
    ('S8 geçen süre yukarı yuvarlanır', P, 'Math.floor(s) : 0', 'Math.ceil(s) : 0'),
    ('S9 TP çizgisi düz', P, "const SEVIYE_STILI = { giris: 'duz', tp: 'kesik', sl: 'noktali' } as const;", "const SEVIYE_STILI = { giris: 'duz', tp: 'duz', sl: 'noktali' } as const;"),
    ('S10 ilk okuma tost çıkarır', P, '  if (!eski) return null;\n  const onceki', '  const onceki'),
    ('S11 nabız periyodu', P, 'export const NABIZ_PERIYODU_SN = 1.4;', 'export const NABIZ_PERIYODU_SN = 1.2;'),
    ('K1 kip sırası P11 önce', K + 'kip.ts', "  const enAz = sayi(s, 'TP_SL_MIN');", "  if (sayi(s, 'STOP_MIN') !== null) return null;\n  const enAz = sayi(s, 'TP_SL_MIN');"),
    ('K2 P12 yasak ad eksik', K + 'kip.ts', "'STOP_VARSAYILAN', 'IVLER'] as const;", "'STOP_VARSAYILAN'] as const;"),
    ('K3 varsayılan sıra 0', K + 'kip.ts', 'varsayilan: v < 0 ? 0 : v, adim', 'varsayilan: 0, adim'),
    ('K4 P05 de oynanır', K + 'kip.ts', "new Set(['p01'])", "new Set(['p01', 'p05'])"),
    ('V1 önizleme arkada da sorar', V, "const onizlemeEtkin = baglam.etkin && suren === null && sefer.durum === 'ACIK';", "const onizlemeEtkin = suren === null && sefer.durum === 'ACIK';"),
    ('V2 sorgu seçimi okumaz', V, '{ tpAtr: katlar.current.tpKat, slAtr: katlar.current.slKat }', '{ tpAtr: izgara.degerler[izgara.varsayilan], slAtr: izgara.degerler[izgara.varsayilan] }'),
    ('V3 hata bayat çizgiyi bırakır', V, '          setOnizleme(null); // bayat çizgi yok\n', ''),
    ('V4 plan seçim farklıyken de çizilir', V, 'ayniKat(o.tpAtr, tpKat, adim) && ayniKat(o.slAtr, slKat, adim) ?', 'true ?'),
    ('V5 gövde katları yer değiştirir', V, 'baglam.turAc({ tpAtr: tpKat, slAtr: slKat })', 'baglam.turAc({ tpAtr: slKat, slAtr: tpKat })'),
    ('V6 açık turda önizleme çizgisi', V, '  if (o.surenVar) {', '  if (o.surenVar && o.onizleme === null) {'),
    ('V7 429 deneme sıfırlamaz', V, "if (h.tur === 'sinirli') { deneme = 0; return ONIZLEME_ARALIGI_SN * 1000; }", "if (h.tur === 'sinirli') { return ONIZLEME_ARALIGI_SN * 1000; }"),
    ('V8 hata en az 5 sn değil', V, 'return Math.max(ONIZLEME_ARALIGI_SN, gecikme(deneme, false, rastgele())) * 1000;', 'return gecikme(deneme, false, rastgele()) * 1000;'),
    ('V9 kalıcı hata durmaz', T + 'servis.ts', "      if (ONIZLEME_KALICI.has(s.hata.tur)) return;\n", ''),
    ('R1 START kip sormaz', T + 'bicim.ts', "oynanirMi(d.kalip) && (d.kalip !== 'tp-sl-tur' || tpSlOynanirMi(d.sabitler));", 'oynanirMi(d.kalip);'),
    ('R2 P01 karne bölümü yok', T + 'karne/kalipKarnesi.tsx', '  P01: P01Bolumu,', '  P01: null,'),
]


def kos() -> int:
    return subprocess.run(['npx', 'jest', '--no-cache', '--testTimeout=60000', TEST], cwd=KOK, capture_output=True, text=True).returncode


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
