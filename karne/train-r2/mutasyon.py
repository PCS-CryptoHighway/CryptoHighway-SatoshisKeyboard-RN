# R-2 · P05 mutation: each line breaks one promise; p05.test.tsx must go red.
# Run from the repo root with the same SK_IOS_KOK / SK_IOS_REF as the tests. Output: karne/train-r2/mutasyon-sonuc.txt
# Do not edit the mutated files while this runs (the script writes back what it read).
import subprocess, os
D = 'src/sk/ekranlar/train/'
T = D + '__tests__/p05.test.tsx'
S = D + 'kalip/tpSlTur/P05Parcalar.tsx'
V = D + 'kalip/tpSlTur/P05.tsx'
M = [
    (S, "export const OLCER_TAVANI = 1.5;", "export const OLCER_TAVANI = 2;", 'ölçer tavanı 2 (pilot 1,5)'),
    (S, "rol: r.esikteMi ? 'amber' : 'veri'", "rol: r.oran >= 1 ? 'amber' : 'veri'", 'eşik rengi istemci hesabı (sunucunun esikteMi değil)'),
    (S, "export const cevrimdisi = (f: Faz | null, olcerVar: boolean, canliVar: boolean): boolean => (f === null ? !olcerVar : !canliVar);",
        "export const cevrimdisi = (f: Faz | null, olcerVar: boolean, canliVar: boolean): boolean => !olcerVar && !canliVar;", 'OFFLINE fazdan bağımsız'),
    (S, "  if (!seferAcik) return { tur: 'yok' };\n  if (cd) return { tur: 'cevrimdisi' };\n  switch (f) {\n    case null: return { tur: 'sakin' };",
        "  if (!seferAcik) return { tur: 'yok' };\n  switch (f) {\n    case null: return { tur: 'sakin' };", 'rozette OFFLINE önce değil'),
    (S, "    case 'birak': return { tur: 'geriGosterim', ms: bitisMs };", "    case 'birak': return { tur: 'bitis', ms: bitisMs };", 'bırakışta REPLAY IN yerine ENDS IN'),
    (S, "export const IZ_PAYI = 1.12;", "export const IZ_PAYI = 1;", 'iz payı yok'),
    (S, "const ust = Math.max(fl, tepe ?? now ?? 0, now ?? 0, dec ?? 0) * IZ_PAYI;", "const ust = Math.max(fl, now ?? 0, dec ?? 0) * IZ_PAYI;", 'ölçek tepeye çivili değil (546 D1)'),
    (S, "  if (dec !== null) i.push({ tur: 'sen', konum: x(dec), etiket: YOK });\n  else if", "  if (false as boolean) i.push({ tur: 'sen', konum: x(dec ?? 0), etiket: YOK });\n  else if", 'kararda YOU yok'),
    (S, "export const REPLAY_ON_MUM = 4;", "export const REPLAY_ON_MUM = 3;", 'tekrar 3 mum önceden'),
    (S, "const s = Math.max(0, Math.min(bas, sonKapanmis));", "const s = Math.max(0, bas);", 'son kapanmış mum sınırı yok (Binance [])'),
    (S, "export const replayMumu = (acilisMs: number, exitT: number): boolean => acilisMs <= exitT;", "export const replayMumu = (acilisMs: number, exitT: number): boolean => acilisMs <= exitT || true;", 'çıkış sonrası mum kalır'),
    (S, "    if (durum === 503) return 'mumYok';\n", "", '503 «henüz mum yok» değil'),
    (S, "  const c: ReplayCizgisi[] = [{ baslik: 'bas', fiyat: origin, rol: 'soluk', stil: 1 }];", "  const c: ReplayCizgisi[] = [{ baslik: 'bas', fiyat: origin, rol: 'amber', stil: 1 }];", 'START amber (TP rolü)'),
    (S, "(mode === 'enter' && (netP1x ?? 0) < 0 ? 'zarar' : 'veri')", "((netP1x ?? 0) < 0 ? 'zarar' : 'veri')", 'bırakışta çıkış zarar'),
    (S, "  return tAn < acilislarMs[0] ? 0 : acilislarMs.length;", "  return null;", 'mum dışı konum yok'),
    (S, "    sen: t('sk.m3.piyasa.sen'),", "    sen: t('sk.train.p05.iz.simdi'),", 'YOU yerine NOW'),
    (S, "    { etiket: t('sk.train.p05.isaretOtesiOrt'), deger: var_ ? kbAtr(sayiAl(k, 'past')) : '—', rol: 'veri' },\n", "", 'karne AVG PAST FLAG düştü'),
    (S, "  if (!aralik || !istek || exitT === null) return { mumlar: [], not: null };", "  if (!aralik || !istek || exitT === null) return { mumlar: [], not: 'mumYok' };", 'kurulamayan tekrar «henüz mum yok» der (546 K4)'),
    (V, "export const GIR = 'gir';", "export const GIR = 'enter';", 'karar gövdesi Server şemasından sapar'),
    (V, "    if (fz === 'birak') return birak === null ? [] :", "    if (fz === 'birakX') return birak === null ? [] :", 'bırakışta GİRİŞ/TP çizgileri kalır'),
    (V, "      if (baslangic !== null) c.push({ id: 'train.baslangic',", "      if (baslangic === null) c.push({ id: 'train.baslangic',", 'işarette girince-SL çizgisi yok'),
    (V, "  if (g.iz.decT !== null) d.push(", "  if (g.iz.decT === null) d.push(", 'karar dikeyi yok'),
    (V, "      {!kilitli ? (", "      {true ? (", 'OFFLINE iken karar tuşları açık'),
    (V, "  return syms !== null ? syms.split(',')", "  return syms === 'x' ? syms.split(',')", 'ölçer sırası SYMS değil'),
]
out, red = [], 0
for f, a, b, ad in M:
    s = open(f, encoding='utf-8').read()
    assert a in s, (f, a)
    open(f, 'w', encoding='utf-8').write(s.replace(a, b, 1))
    try:
        r = subprocess.run(['npx', 'jest', T], capture_output=True, text=True, env=os.environ)
    finally:
        open(f, 'w', encoding='utf-8').write(s)
    ok = r.returncode != 0
    red += ok
    out.append(f"{'RED' if ok else 'GREEN!!'}  {ad}")
    print(out[-1], flush=True)
r = subprocess.run(['npx', 'jest', T], capture_output=True, text=True, env=os.environ)
out.append(f"control (no mutation): {'GREEN' if r.returncode == 0 else 'RED!!'}")
out.append(f'{red}/{len(M)} RED')
print('\n'.join(out[-2:]))
open('karne/train-r2/mutasyon-sonuc.txt', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
