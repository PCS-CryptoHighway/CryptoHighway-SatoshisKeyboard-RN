#!/usr/bin/env python3
"""RN X152 — `train/grafik/ios578.mjs` çivisinin mutasyon sınavı. Her mutant tek değişiklik; çivi 🔴 (çıkış 1) = TUTTU.

iOS tarafı: iOS dosyaları `SK_IOS_REF`ten geçici klasöre çıkarılır, mutant ORADA uygulanır (iOS aynasına yazılmaz),
çivi `--ios-dosya` ile o klasörü okur. RN tarafı: `sunum.ts`te uygulanır, her turda geri yazılır.
Kullanım: SK_IOS_KOK=<proje>/IOS-ayna-730b SK_IOS_REF=730bf32d python3 tools/nobet/train_grafik_578_civi_mutasyon.py
"""
import os, pathlib, subprocess, sys, tempfile

KOK = pathlib.Path(__file__).resolve().parents[2]
IOS_KOK = os.environ.get('SK_IOS_KOK') or str(KOK.parent / 'IOS')
IOS_REF = os.environ.get('SK_IOS_REF') or 'origin/sk'
CIVI = 'src/sk/ekranlar/train/grafik/ios578.mjs'
SUNUM = KOK / 'src/sk/ekranlar/train/grafik/sunum.ts'
TABLO = 'tools/numbers/sk_train_grafik_578_guard.py'
SWIFT = 'CryptoHighway/SK/Train/SKTrainGrafigi.swift'

IOS_M = [
    ('I1 iOS birleşik kapanış yanıtın', SWIFT, 'close: y.close', 'close: sonYeni.close'),
    ('I2 iOS son görülen yanıtın son mumunu alır', SWIFT, 'mumlar.dropLast().last(where:', 'mumlar.last(where:'),
    ('I3 iOS eşit anda mum', SWIFT, 'tik.an >= mum.an ? tik : mum', 'tik.an > mum.an ? tik : mum'),
    ('I4 iOS birleşik hacim yanıtın', SWIFT, 'hacim: max(sonYeni.hacim, y.hacim)', 'hacim: sonYeni.hacim'),
    ('I5 iOS tablosu: birleşik mumun kapanışı', TABLO, 'B1 = m(A0 + 900, 101, 112, 94, 111, 9)', 'B1 = m(A0 + 900, 101, 112, 94, 104, 9)'),
    ('I6 iOS tablosu: son görülen ilk beklenen', TABLO, 'GORULEN_BEKLENEN = [[111, A0 + 900 + K]', 'GORULEN_BEKLENEN = [[112, A0 + 900 + K]'),
]
RN_M = [
    ('R1 RN birleşik kapanış yanıtın', '      close: y.close,', '      close: sonYeni.close,'),
    ('R2 RN son görülen yanıtın son mumunu alır', 'for (let i = yanit.length - 2; i >= 0; i--) {', 'for (let i = yanit.length - 1; i >= 0; i--) {'),
    ('R3 RN eşit anda mum', 'return tik.zaman >= g.zaman ? tik : g;', 'return tik.zaman > g.zaman ? tik : g;'),
]


def civi(*ek: str) -> int:
    r = subprocess.run(['node', '--disable-warning=MODULE_TYPELESS_PACKAGE_JSON', CIVI, '--ios-repo', IOS_KOK, '--ref', IOS_REF, *ek],
                       cwd=KOK, capture_output=True, text=True)
    return r.returncode


def goster(yol: str) -> str:
    return subprocess.run(['git', '-C', IOS_KOK, 'show', f'{IOS_REF}:{yol}'], capture_output=True, text=True, check=True).stdout


taban = civi()
print('taban', 'YEŞİL' if taban == 0 else f'ÇIKIŞ {taban}', flush=True)
if taban != 0:
    sys.exit('taban yeşil değil — mutasyon anlamsız')
sonuc = []
with tempfile.TemporaryDirectory() as tmp:
    orj = {y: goster(y) for y in (TABLO, SWIFT)}
    for y, t in orj.items():
        (pathlib.Path(tmp) / y).parent.mkdir(parents=True, exist_ok=True)
        (pathlib.Path(tmp) / y).write_text(t)
    if civi('--ios-dosya', tmp) != 0:
        sys.exit('geçici klasörden taban yeşil değil')
    for ad, yol, eski, yeni in IOS_M:
        p = pathlib.Path(tmp) / yol
        if orj[yol].count(eski) != 1:
            sonuc.append((ad, f'ÇAPA {orj[yol].count(eski)}')); print(ad, 'ÇAPA', flush=True); continue
        p.write_text(orj[yol].replace(eski, yeni))
        try:
            d = 'TUTTU' if civi('--ios-dosya', tmp) == 1 else 'KAÇTI'
        finally:
            p.write_text(orj[yol])
        sonuc.append((ad, d)); print(ad, d, flush=True)
orj = SUNUM.read_text()
for ad, eski, yeni in RN_M:
    if orj.count(eski) != 1:
        sonuc.append((ad, f'ÇAPA {orj.count(eski)}')); print(ad, 'ÇAPA', flush=True); continue
    SUNUM.write_text(orj.replace(eski, yeni))
    try:
        d = 'TUTTU' if civi() == 1 else 'KAÇTI'
    finally:
        SUNUM.write_text(orj)
    sonuc.append((ad, d)); print(ad, d, flush=True)
tut = sum(1 for _, d in sonuc if d == 'TUTTU')
print(f'== {tut}/{len(sonuc)} tuttu')
sys.exit(0 if tut == len(sonuc) else 1)
