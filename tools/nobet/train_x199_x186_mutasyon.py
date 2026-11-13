#!/usr/bin/env python3
"""RN küçükler (orkestra 11-13 gece) X199 + X186 — `__tests__/x199-x186.test.tsx` (+ p01/p03/p04) sınavının mutasyon sınavı.
Her mutant tek değişiklik; sınav 🔴 = TUTTU. Dosya her turda okunduğu hâliyle geri yazılır (`finally`): koşarken DÜZENLENMEZ.

Kullanım (kök RN-x199): SK_SERVER_DIR=… SK_SUNUCU_KOK=… SK_IOS_KOK=… SK_IOS_REF=… python3 tools/nobet/train_x199_x186_mutasyon.py [kod …] [--capa]
"""
import pathlib, subprocess, sys

KOK = pathlib.Path(__file__).resolve().parents[2]
T = 'src/sk/ekranlar/train/'
Y = 'src/sk/ekran/SkYuzey.tsx'
TEST = T + '__tests__/x199-x186.test.tsx'

M = [
    ('X1 P04 ham sembol', T + 'kalip/KalipBolge.tsx', '<TrainGrafigi sembol={kisaAd(sembol)} aralik={aralik}', '<TrainGrafigi sembol={sembol} aralik={aralik}'),
    ('X2 P03 ham sembol', T + 'kalip/KalipCagri.tsx', '            sembol={kisaAd(sembol)}\n', '            sembol={sembol}\n'),
    ('X3 P01 ham sembol', T + 'kalip/tpSlTur/P01.tsx', '<TrainGrafigi sembol={kisaAd(sembol)} aralik={grafikAraligi(iv)}', '<TrainGrafigi sembol={sembol} aralik={grafikAraligi(iv)}'),
    ('X4 kisaAd kesmez', T + 'defter/sunum.ts', "export const kisaAd = (s: string): string => (s.endsWith('USDT') && s.length > 4 ? s.slice(0, -4) : s);", 'export const kisaAd = (s: string): string => s;'),
    ('K1 kapalı yine soluklaşır', Y, "styles.birincil, acik ? { backgroundColor: r('vurgu', '') } : [styles.birincilKapali, { borderColor: r('soluk', '') }]]", "styles.birincil, !acik && styles.kapali, { backgroundColor: r('vurgu', '') }]"),
    ('K2 kapalı yazı vurguÜstü', Y, "renk={acik ? r('vurguUstu', '') : r('soluk', '')}", "renk={r('vurguUstu', '')}"),
    ('K3 kapalı çerçevesiz', Y, "birincilKapali: { backgroundColor: 'transparent', borderWidth: 1 },", "birincilKapali: { backgroundColor: 'transparent' },"),
    ('K4 kapalı çerçeve vurgu', Y, "{ borderColor: r('soluk', '') }", "{ borderColor: r('vurgu', '') }"),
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
