# X173 · direction-colour role mutation: each line breaks one promise; yon-rolu.test.tsx (or karne.test.tsx) must go red.
# Run from the repo root with the same SK_IOS_KOK / SK_IOS_REF as the tests. Output: karne/train-x173/mutasyon-sonuc.txt
# Do not edit the mutated files while this runs (the script writes back what it read).
import subprocess, os
D = 'src/sk/ekranlar/train/'
T = [D + '__tests__/yon-rolu.test.tsx', D + '__tests__/karne.test.tsx']
B, S, O, P5, K = D + 'bicim.ts', D + 'defter/sunum.ts', D + 'kalip/tpSlTur/ortak.tsx', D + 'kalip/tpSlTur/P05Parcalar.tsx', D + 'kalip/KalipSinyal.tsx'
M = [
    (B, "? 'soluk' : p1x > 0 ? 'veri' : 'zarar');", "? 'soluk' : p1x > 0 ? 'kazanc' : 'zarar') as YonRolu;", 'P1X kapısı artıda kazanc'),
    (B, "(!/[1-9]/.test(para(Math.abs(p1x))) ? 'soluk'", "(p1x === 0 ? 'soluk'", 'sente sıfır soluk değil (yalnız tam 0)'),
    (B, "? 'soluk' : p1x > 0 ? 'veri' : 'zarar');", "? 'metin' : p1x > 0 ? 'veri' : 'zarar') as YonRolu;", 'sıfır metin'),
    (S, "(sentSifir(usd) ? 'soluk' : usd > 0 ? 'veri' : 'zarar')", "(usd === 0 ? 'soluk' : usd > 0 ? 'veri' : 'zarar')", 'sayı kapısı sente sıfırı görmez'),
    (O, "rol={yonRolu(acik.R)} />", "rol={acik.R > 0 ? 'kazanc' : 'zarar'} />", 'canlı R elle kazanc'),
    (O, "rol={yonRolu(birak)} />", "rol=\"metin\" />", 'AFTER YOU LET GO yönsüz'),
    (O, "deger={pnl(acik.netP1x)} rol={pnlRolu(acik.netP1x)} />", "deger={pnl(acik.netP1x)} rol=\"kazanc\" />", 'canlı NET sabit kazanc'),
    (P5, "const ortRol = (p: number | null): SkRol => (p === null ? 'soluk' : pnlRolu(p));", "const ortRol = (p: number | null): SkRol => (p === null ? 'soluk' : p > 0 ? 'kazanc' : p < 0 ? 'zarar' : 'metin');", 'P05 karne eski elle yön rengi'),
    (P5, "roller: ['soluk', 'kazanc', 'kazanc'] },", "roller: ['soluk', 'veri', 'veri'] },", 'GREEN sütunu iOS rdlKazanc değil'),
    (K, "rol={r.amber} />", "rol={r.veri} />", 'P02 TP seviye rolü değil'),
    (K, "rol={r.zarar} />", "rol={r.soluk} />", 'P02 SL seviye rolü değil'),
]
out, red = [], 0
for f, a, b, ad in M:
    s = open(f, encoding='utf-8').read()
    assert a in s, (f, a)
    open(f, 'w', encoding='utf-8').write(s.replace(a, b, 1))
    try:
        r = subprocess.run(['npx', 'jest', *T], capture_output=True, text=True, env=os.environ)
    finally:
        open(f, 'w', encoding='utf-8').write(s)
    ok = r.returncode != 0
    red += ok
    out.append(f"{'RED' if ok else 'GREEN!!'}  {ad}")
    print(out[-1], flush=True)
r = subprocess.run(['npx', 'jest', *T], capture_output=True, text=True, env=os.environ)
out.append(f"control (no mutation): {'GREEN' if r.returncode == 0 else 'RED!!'}")
out.append(f'{red}/{len(M)} RED')
print('\n'.join(out[-2:]))
open('karne/train-x173/mutasyon-sonuc.txt', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
