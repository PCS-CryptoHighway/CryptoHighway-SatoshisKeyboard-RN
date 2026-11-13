# R-C · R-D · R-F mutation: each line breaks one promise; the slice's own jest file must go red.
# Run from the repo root with the same SK_IOS_KOK / SK_IOS_REF as the tests. Output: karne/train-rcdf/mutasyon-sonuc.txt
import subprocess, os
D = 'src/sk/ekranlar/train/'
TD, TK, TP = D + '__tests__/defter.test.ts', D + '__tests__/karne.test.tsx', D + '__tests__/parcalar.test.tsx'
S, V = D + 'defter/sunum.ts', D + 'defter/TrainDefter.tsx'
O, K, KK = D + 'karne/OgretmenCumlesi.tsx', D + 'karne/TrainKarne.tsx', D + 'karne/kalipKarnesi.tsx'
P = D + 'parcalar/'
M = [
    (S, "(cikis === 'TP' ? 'amber' :", "(cikis === 'TP' ? 'veri' :", TD, 'TP seviyesi amber → veri'),
    (S, "(s.endsWith('USDT') && s.length > 4 ? s.slice(0, -4) : s)", "s", TD, 'kısa ad yok (BTCUSDT basılır)'),
    (S, "parca(pct === null ? '—' : yuzdeEki(sabit(pct, 0), dil()), 'veri', true)", "parca(pct === null ? '—' : sabit(pct, 0), 'veri', true)", TD, 'P05 % işareti yok'),
    (S, "(secimYazili ? 'soluk' : 'amber')", "'amber'", TD, 'KARAR 145 bekliyor iki renk yok'),
    (S, "tasfiye: true, rejim: false,", "tasfiye: true, rejim: true,", TD, 'P09 para gösterir'),
    (S, "if (mode === 'pass' && g.durum === 'KAPANDI') return { parca: rozet(buyuk(", "if (mode === 'pass' && g.durum === 'KAPANDI') return { parca: rozet((", TD, 'LET GO büyük harf yok'),
    (V, "vurgu: 'vurgu', amber: 'amber'", "vurgu: 'veri', amber: 'amber'", TP, 'rol tablosu vurgu → veri'),
    (O, "case 'yuzde':\n      return yuzdeSabit(v, dil, h);", "case 'yuzde':\n      return yuzdeSabit(v, dil, h, true);", TK, 'cümle yüzdesi işaretli'),
    (O, "export const P02_GECIKMESI_SN = 2.4;", "export const P02_GECIKMESI_SN = 0;", TK, 'P02 geliş gecikmesi yok'),
    (O, "return gecen(v / 1000);", "return gecen(v);", TK, 'süre ms → sn çevrilmez'),
    (K, "new Set(['rejim', 'ikili', 'itki', 'akis', 'kabul-ret'])", "new Set(['rejim', 'ikili', 'itki', 'kabul-ret'])", TK, 'P18 para gösterir'),
    (K, "if (brut !== null && !tasfiye)", "if (brut !== null)", TK, 'P08 tasfiyesi brütü ikinci kez yazar'),
    (K, "s.karne ?? s.araKarne ?? null", "s.karne ?? null", TK, 'ara karne okunmaz'),
    (KK, "  P18: null,\n", "", TK, 'anahtardan P18 düştü'),
    (P + 'SkOlcekCubugu.tsx', "orta: { yukseklik: 6,", "orta: { yukseklik: 8,", TP, 'orta ölçek 8'),
    (P + 'SkKaydirici.tsx', "Math.min(n, Math.floor((max - min) / adim))", "Math.min(n, Math.ceil((max - min) / adim))", TP, 'bölünmeyen adım max aşar'),
    (P + 'TrainToast.tsx', "TOAST_SURESI_SN = 4.5", "TOAST_SURESI_SN = 5", TP, 'tost 5 sn'),
    (P + 'SkIkiDokunusTusu.tsx', "yukleniyor ? 'yoksay' : onayBekliyor ? 'yurut' : 'onayIste'", "onayBekliyor ? 'yurut' : 'onayIste'", TP, 'meşgulken ikinci dokunuş yürütür'),
    (P + 'SkSegmentSecici.tsx', "KILITLI_OPAKLIK = 0.55", "KILITLI_OPAKLIK = 0.5", TP, 'kilit opaklığı 0,5'),
]
out, red = [], 0
for f, a, b, t, ad in M:
    s = open(f, encoding='utf-8').read()
    assert a in s, (f, a)
    open(f, 'w', encoding='utf-8').write(s.replace(a, b, 1))
    try:
        r = subprocess.run(['npx', 'jest', t], capture_output=True, text=True, env=os.environ)
    finally:
        open(f, 'w', encoding='utf-8').write(s)
    ok = r.returncode != 0
    red += ok
    out.append(f"{'RED' if ok else 'GREEN!!'}  {ad}  ({t.split('/')[-1]})")
    print(out[-1], flush=True)
# control: untouched tree is green
r = subprocess.run(['npx', 'jest', TD, TK, TP], capture_output=True, text=True, env=os.environ)
out.append(f"control (no mutation): {'GREEN' if r.returncode == 0 else 'RED!!'}")
out.append(f'{red}/{len(M)} RED')
print('\n'.join(out[-2:]))
open('karne/train-rcdf/mutasyon-sonuc.txt', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
