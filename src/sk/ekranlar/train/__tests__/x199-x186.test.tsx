/**
 * RN küçükler (orkestra 11-13 gece) — iOS'a ve Server'a çivili:
 *   X199 · Train grafiği TABAN sembol alır (iOS `SKTerminalBeslemeSaati.temizle`): Server `/market/klines` sembolü
 *          `ILAN_EDILEN_COINLER` (BTC · ETH · SOL · JUP · PAXG) listesinde arar, ham «BTCUSDT» 400. Ölçüm: inmiş P01 · P03 · P04
 *          ders sabitinin ham sembolünü geçiriyordu (P05 · P06 · P08 kısaltıyordu). Nöbet: `TrainGrafigi`ne sembol veren HER
 *          Train çağrısı `kisaAd(…)` ya da kalıbın taban alanı (`k.taban`) — `nobet.sh sk_train` aynı kuralı kaynakta tarar.
 *   X186 · kapalı birincil tuş (iOS K29 `SKTusHali.kapali`): dolgu yok, yazı + düz çerçeve SOLUK rolünde, opaklık düşmez.
 *          Kontrast her palette ≥ 4,5:1 (eskisi %40 opaklıkla 2,43–3,13:1).
 */
import React from 'react';
// X218: süre sınırlı alt süreç (120 sn + SIGKILL; girdisizde stdin kapalı).
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import * as fs from 'fs';
import * as path from 'path';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { StyleSheet } from 'react-native';
import { kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import { kisaAd } from '../defter/sunum';
import { SkAksiyonTusu } from '../../../ekran/SkYuzey';
import { PALETLER, karisim, skRolDegeri } from '../../../ekran/tema';

const D = path.resolve(__dirname, '..');
const IOS = kardesKaynak('IOS');
const SERVER = kardesKaynak('Server');
const git = (k: { kok: string; ref: string }, yol: string): string | null => {
  const r = spawnSync('git', ['-C', k.kok, 'show', `${k.ref}:${yol}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return r.status === 0 ? r.stdout : null;
};
const iosVar = spawnSync('git', ['-C', IOS.kok, 'rev-parse', '--git-dir']).status === 0;
const serverVar = spawnSync('git', ['-C', SERVER.kok, 'rev-parse', '--git-dir']).status === 0;
const olcumlu = (kosul: boolean, ad: string) => (baslik: string, f: () => void) =>
  (kosul ? it : it.skip)(`${baslik}${kosul ? '' : ` — ⚪ ölçülemedi (${ad} yok)`}`, f);

const kaynaklar = (dizin: string): string[] =>
  fs.readdirSync(dizin, { withFileTypes: true }).flatMap(e => {
    const y = path.join(dizin, e.name);
    if (e.isDirectory()) return e.name === '__tests__' ? [] : kaynaklar(y);
    return /\.tsx?$/.test(e.name) ? [y] : [];
  });
/** Her `<TrainGrafigi …/>` çağrısının `sembol={…}` ifadesi (dosya → ifadeler). */
export const grafikSembolleri = (): Array<{ dosya: string; ifade: string | null; taban: boolean }> =>
  kaynaklar(D).flatMap(y => {
    const s = fs.readFileSync(y, 'utf8').replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
    return [...s.matchAll(/<TrainGrafigi\b([\s\S]*?)\/>/g)].map(m => {
      const ifade = /\bsembol=\{([^}]*)\}/.exec(m[1])?.[1].trim() ?? null;
      // Taban (nobet.sh X199 ile aynı kural): `kisaAd(…)` / `kisaSembol(…)` · `k.taban` · aynı dosyada tanımı bunlardan geçen ad
      // (`const X = …kisaAd(…)…` ya da gövdesi `kisaAd` uygulayan aynı dosyadaki işlevin çağrısı).
      const tabanMi = (x: string) => /(?:kisaAd|kisaSembol)\(/.test(x);
      let taban = ifade !== null && (/^(?:\w+\.)?(?:kisaAd|kisaSembol)\(/.test(ifade) || ifade === 'k.taban');
      const tanim = ifade !== null && /^\w+$/.test(ifade) ? new RegExp(`const ${ifade} = ([^\\n]*)`).exec(s) : null;
      if (!taban && tanim) {
        const fn = /^(\w+)\(/.exec(tanim[1])?.[1];
        const govde = fn ? new RegExp(`const ${fn} = ([\\s\\S]*?)\\n\\};`).exec(s) : null;
        taban = tabanMi(tanim[1]) || (govde !== null && tabanMi(govde[1]));
      }
      return { dosya: path.relative(D, y), ifade, taban };
    });
  });

describe('X199 · grafik taban sembol alır', () => {
  it('her Train grafik çağrısı kisaAd(…) ya da k.taban geçirir (ham ders sabiti yok)', () => {
    const c = grafikSembolleri();
    expect(c.length).toBeGreaterThanOrEqual(12);
    for (const x of c) expect([x.dosya, x.ifade, x.taban]).toEqual([x.dosya, x.ifade, true]);
    expect(c.map(x => x.dosya)).toEqual(expect.arrayContaining(['kalip/KalipBolge.tsx', 'kalip/KalipCagri.tsx', 'kalip/tpSlTur/P01.tsx', 'kalip/KalipSinyal.tsx', 'kalip/KalipItki.tsx', 'kalip/KalipAkis.tsx']));
    expect([kisaAd('BTCUSDT'), kisaAd('PAXGUSDT'), kisaAd('BTC'), kisaAd('USDT')]).toEqual(['BTC', 'PAXG', 'BTC', 'USDT']);
  });
  olcumlu(serverVar, 'Server')('Server: klines sembolü ILAN_EDILEN_COINLER (taban); P01/P03/P04 ders sabitleri ham (kısaltılmadan 400)', () => {
    const sema = git(SERVER, 'src/features/market/klines.schema.ts')!;
    expect(sema).toMatch(/symbol: z\s*\.string\(\)\s*\.trim\(\)\s*\.transform\(\(s\) => s\.toUpperCase\(\)\)\s*\.pipe\(z\.enum\(ILAN_EDILEN_COINLER/);
    const coinler = /ILAN_EDILEN_COINLER = \[([^\]]*)\]/.exec(git(SERVER, 'src/features/market/coin-kapsami.ts')!)![1].split(',').map(x => x.trim().replace(/'/g, ''));
    expect(coinler).toContain('BTC');
    expect(coinler).not.toContain('BTCUSDT');
    const ham: Record<string, string> = {};
    for (const [p, a] of [['p01', 'SEMBOL'], ['p03', 'SYMS'], ['p04', 'SYM']]) {
      ham[p] = (JSON.parse(git(SERVER, `src/content/sk/train/dersler/${p}.json`)!) as { sabitler: Record<string, { deger: string }> }).sabitler[a].deger;
    }
    expect(ham).toEqual({ p01: 'BTCUSDT', p03: 'BTCUSDT,ETHUSDT,SOLUSDT', p04: 'BTCUSDT' });
    for (const s of ham.p03.split(',').concat(ham.p01, ham.p04)) expect([s, coinler.includes(kisaAd(s)), coinler.includes(s)]).toEqual([s, true, false]);
  });
  olcumlu(iosVar, 'iOS')('iOS: P04 · P03 · P01 grafiği temizle(…) ile çizer', () => {
    const k = (y: string) => git(IOS, `CryptoHighway/SK/Train/Kalip/${y}`)!;
    expect(k('SKKalipBolge.swift')).toContain('return SKTerminalBeslemeSaati.temizle(s)');
    expect(k('SKKalipCagri.swift')).toContain('.map { SKTerminalBeslemeSaati.temizle(String($0)) }');
    expect(k('SKKalipTpSlTur.swift')).toContain('SKTrainGrafigi(sembol: SKTerminalBeslemeSaati.temizle(s)');
  });
});

// ── X186 ─────────────────────────────────────────────────────────────────

const hexRgb = (h: string) => [1, 3, 5].map(i => parseInt(h.replace('#', '').padEnd(7, '0').slice(i - 1, i + 1), 16) / 255);
const lum = (h: string) => {
  const f = (v: number) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const [r, g, b] = hexRgb(h).map(f);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const kontrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

describe('X186 · kapalı birincil tuş (iOS K29)', () => {
  const ciz = (acik: boolean) => {
    let r!: ReactTestRenderer.ReactTestRenderer;
    act(() => { r = ReactTestRenderer.create(<SkAksiyonTusu testID="t" bicim="birincil" etiket="3 TAHMİN GİR" acik={acik} basildi={() => undefined} />); });
    const tus = r.root.findAll(n => n.props.testID === 't' && n.props.style !== undefined)[0];
    const yazi = r.root.findAll(n => (n.type as unknown) === 'Text')[0];
    return { stil: StyleSheet.flatten(tus.props.style), yazi: StyleSheet.flatten(yazi.props.style), a11y: tus.props.accessibilityState };
  };
  it('kapalı: dolgu yok, yazı ve 1 px çerçeve soluk, opaklık düşmez; açık: dolu vurgu, yazı vurguÜstü', () => {
    const k = ciz(false);
    expect(k.stil.opacity ?? 1).toBe(1);
    expect(k.stil.backgroundColor).toBe('transparent');
    expect(k.stil.borderWidth).toBe(1);
    expect([k.stil.borderColor, k.yazi.color]).toEqual([skRolDegeri('default', 'soluk', ''), skRolDegeri('default', 'soluk', '')]);
    expect(k.a11y).toEqual({ disabled: true });
    const a = ciz(true);
    expect([a.stil.backgroundColor, a.yazi.color, a.stil.opacity ?? 1]).toEqual([skRolDegeri('default', 'vurgu', ''), skRolDegeri('default', 'vurguUstu', ''), 1]);
  });
  it('her palette kapalı yazı (soluk) zeminde ve kartta ≥ 4,5:1; açık tuş ≥ 4,5:1', () => {
    const satir: Array<[string, number, number, number]> = [];
    for (const [ad, p] of Object.entries(PALETLER)) {
      const kart = `#${karisim(p.zemin, p.kart, p.kartOpaklik)}`;
      satir.push([ad, kontrast(`#${p.soluk}`, `#${p.zemin}`), kontrast(`#${p.soluk}`, kart), kontrast(`#${p.vurguUstu}`, `#${p.vurgu}`)]);
    }
    for (const [ad, z, k, a] of satir) expect([ad, z >= 4.5, k >= 4.5, a >= 4.5]).toEqual([ad, true, true, true]);
    expect(satir.length).toBe(9);
  });
  olcumlu(iosVar, 'iOS')('iOS kuralı kaynakta: kapalı = soluk yazı + düz soluk çerçeve, dolgu yalnız açıkta', () => {
    const s = git(IOS, 'CryptoHighway/SK/Bilesen/SKPiyasaParcalari.swift')!;
    expect(s).toContain('.foregroundStyle(hal == .acik ? Color.rdlVurguUstu : (hal == .mesgul ? Color.rdlVurgu : Color.rdlSoluk))');
    expect(s).toContain('.background(hal == .acik ? Color.rdlVurgu : Color.clear, in: kose)');
    expect(s).toContain('if hal == .kapali { kose.stroke(Color.rdlSoluk, style: SKTusHali.kapaliCizgisi) }');
  });
});
