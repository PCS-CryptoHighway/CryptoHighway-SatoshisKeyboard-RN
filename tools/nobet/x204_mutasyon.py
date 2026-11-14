#!/usr/bin/env python3
"""X204 · RN eşya görseli iOS ItemIcon aynası — mutasyon. Her mutant tek çapayı değiştirir, hedef jest koşar
(perl alarm 300); ÖLDÜ yalnız «Tests: n failed» ile (derlenmeyen / koşmayan mutant KOŞU HATASI).
Hedef: src/sk/esya/__tests__/yerelIkon.test.tsx + src/sk/lfa/__tests__/klasikKatalog.test.ts.
Ortam: SK_IOS_KOK · SK_SUNUCU_KOK (X204'lü Server ağacı) çağırandan.
Kullanım: python3 tools/nobet/x204_mutasyon.py <RN kökü> [ön ek ...]"""
import os, re, subprocess, sys, time

KOK = sys.argv[1]
SEC = sys.argv[2:]
YI = 'src/sk/esya/yerelIkon.tsx'
IC = 'src/components/Sheet/ItemCard.tsx'
SE = 'src/sk/ekranlar/salon/bilesenler/EsyaIkonu.tsx'
TC = 'src/sk/ekranlar/defterler/kanit/TierCercevesi.tsx'
VK = 'src/sk/lfa/__tests__/__vektor__/sunucu-katalog.json'
TESTLER = ['src/sk/esya/__tests__/yerelIkon.test.tsx', 'src/sk/lfa/__tests__/klasikKatalog.test.ts']
MUTANTLAR = [
    ('r01-uzak-once', YI, '}) => {\n  if (yerelEsyaIkonu(itemCode)) {\n', '}) => {\n  if (!imageUrl && yerelEsyaIkonu(itemCode)) {\n'),
    ('r02-varsayilan-yok', YI, '{varsayilan ?? <VarsayilanEsyaSvg boy={boy} />}', '{varsayilan ?? null}'),
    ('r03-aps-eslemesi-yok', YI, "  APS_MASTER: ['item-aps', ItemAps],\n", ''),
    ('r04-yanlis-asset-adi', YI, "  FIRE_MASTER: ['item-fire', ItemFire],\n", "  FIRE_MASTER: ['item-flame', ItemFire],\n"),
    ('r05-itemcard-kodsuz', IC, '        itemCode={item.itemCode}\n', '        itemCode={undefined}\n'),
    ('r06-salon-kodu-yok-sayar', SE, '  if (yerelEsyaIkonu(itemCode)) {\n', '  if (false && yerelEsyaIkonu(itemCode)) {\n'),
    ('r07-kanit-kodu-yok-sayar', TC, '      {yerelEsyaIkonu(itemCode) ? (\n', '      {false && yerelEsyaIkonu(itemCode) ? (\n'),
    ('r08-svg-bayti-farkli', 'src/assets/esyalar/item-fire.svg', '</svg>', '</svg> '),
    ('r09-vektore-flaticon', VK, '"imageUrl": ""', '"imageUrl": "https://cdn-icons-png.flaticon.com/512/10433/10433055.png"'),
    ('r10-urun-kodunda-adres', YI, ' * X204 (2026-11-14) · eşya görseli', ' * X204 (2026-11-14) https://placehold.co/1 · eşya görseli'),
]


def kos():
    r = subprocess.run(['perl', '-e', 'alarm 300; exec @ARGV', 'npx', 'jest', *TESTLER], cwd=KOK, capture_output=True, text=True, env=dict(os.environ))
    cikti = r.stdout + r.stderr
    if r.returncode != 0 and not re.search(r'^Tests:\s+\d+ failed', cikti, re.M):
        return None, cikti[-1500:]
    return r.returncode, cikti[-1500:]


sonuc = []
for ad, dosya, capa, mutant in MUTANTLAR:
    if SEC and not any(ad.startswith(x) for x in SEC):
        continue
    yol = os.path.join(KOK, dosya)
    asil = open(yol, encoding='utf-8').read()
    n = asil.count(capa)
    if n < 1 or (n > 1 and not ad.startswith('r09')):
        sonuc.append((ad, f'ÇAPA {n}'))
        print(ad, 'ÇAPA', n, flush=True)
        continue
    bas = time.time()
    try:
        open(yol, 'w', encoding='utf-8').write(asil.replace(capa, mutant, 1))
        rc, cikti = kos()
        hk = 'KOŞU HATASI' if rc is None else ('ÖLDÜ' if rc != 0 else 'SAĞ KALDI')
        print(ad, hk, f'{time.time() - bas:.0f}s', flush=True)
        if rc is None:
            print(cikti, flush=True)
        sonuc.append((ad, hk))
    finally:
        open(yol, 'w', encoding='utf-8').write(asil)
print('---')
for ad, hk in sonuc:
    print(f'{ad}\t{hk}')
print('öldü', sum(1 for _, h in sonuc if h == 'ÖLDÜ'), '/', len(sonuc))
