/**
 * X173 · para yön rengi rol kuralı — iOS `skParaYonRengi` eşlemesine çivili (RN Train'de yön rengi `kazanc` idi).
 *   Y1 eşleme iOS kaynağından okunur (`SKPiyasaParcalari.swift › skParaYonRengi`: yön 1 / −1 / 0 → rdl rolü) ve RN'nin iki
 *      kapısı (`bicim.pnlRolu` P1X · `defter/sunum.yonRolu` sayı) her işarette, sente yuvarlanınca sıfırda aynısını verir
 *   Y2 iOS'ta bu rengi alan satırlar RN'de aynı kapıdan: karne tur sonucu (brüt · funding · net) · sefer NET · açık turun canlı
 *      sonucu (brüt · net · R) · P05 «AFTER YOU LET GO» · P01 / P05 karne ortalamaları (render)
 *   Y3 iOS'un bilerek ayrı tuttuğu roller: P02 önizleme SL / TP satırı seviye rolü (zarar / amber, `SKTrainRolSunum.renk`) ·
 *      P05 karne GREEN sütunu `rdlKazanc`
 *   Y4 doktrin: Train altında yanlış rollü elle yön rengi (`> 0 ? 'kazanc'` · sıfırda `'metin'`) yok
 */
import React from 'react';
import fs from 'fs';
import path from 'path';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import TestRenderer, { act } from 'react-test-renderer';
import { kardesKaynak, kosullu } from '../../../../../tools/jest/kardesDepo';

jest.mock('i18next', () => ({ language: 'en', exists: () => false, t: (k: string) => k }));

import { pnlRolu } from '../bicim';
import { yonRolu } from '../defter/sunum';
import { seferSatirlari, turSonucuSatirlari, KarneSatiri } from '../karne/TrainKarne';
import { AcikTurSatirlari, CanliSonucSatirlari } from '../kalip/tpSlTur/ortak';
import { P05Karnesi, p05KarneSatirlari } from '../kalip/tpSlTur/P05Parcalar';
import { P01Karnesi } from '../kalip/tpSlTur/P01Parcalar';
import type { Sefer, Tur } from '../tipler';

const IOS = kardesKaynak('IOS');
const iosOku = (yol: string): string | null => {
  const r = spawnSync('git', ['-C', IOS.kok, 'show', `${IOS.ref}:${yol}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return r.status === 0 ? r.stdout : null;
};
const PIYASA = 'CryptoHighway/SK/Bilesen/SKPiyasaParcalari.swift';
const iosVar = iosOku(PIYASA) !== null;
const KOK = path.resolve(__dirname, '..');
const RDL: Record<string, string> = { rdlVeri: 'veri', rdlZarar: 'zarar', rdlSoluk: 'soluk', rdlKazanc: 'kazanc', rdlAmber: 'amber', rdlMetin: 'metin' };

/** iOS `skParaYonRengi` gövdesinden yön → rol tablosu. */
const iosEsleme = (): Record<'1' | '-1' | '0', string> => {
  const src = iosOku(PIYASA) ?? '';
  const g = /func skParaYonRengi\(_ usd: Double\) -> Color \{([\s\S]*?)\n\}/.exec(src)?.[1] ?? '';
  const c = (k: string) => RDL[new RegExp(`case ${k}: return \\.(\\w+)`).exec(g)?.[1] ?? ''];
  return { '1': c('1'), '-1': c('-1'), '0': RDL[/default: return \.(\w+)/.exec(g)?.[1] ?? ''] };
};

const cizilen: TestRenderer.ReactTestRenderer[] = [];
const ciz = (el: React.ReactElement) => {
  let r: TestRenderer.ReactTestRenderer | undefined;
  act(() => { r = TestRenderer.create(el); });
  cizilen.push(r as TestRenderer.ReactTestRenderer);
  return r as TestRenderer.ReactTestRenderer;
};
afterEach(() => { act(() => { cizilen.splice(0).forEach(r => r.unmount()); }); });
/** Çizilen `KarneSatiri`lerin etiket → rol tablosu. */
const roller = (r: TestRenderer.ReactTestRenderer): Record<string, string> =>
  Object.fromEntries(r.root.findAllByType(KarneSatiri).map(x => [x.props.etiket as string, x.props.rol as string]));

describe('Y1 eşleme = iOS skParaYonRengi', () => {
  kosullu(iosVar, 'IOS')(`yön 1 / −1 / 0 (iOS ${IOS.ref})`, () => {
    const e = iosEsleme();
    expect(e).toEqual({ '1': 'veri', '-1': 'zarar', '0': 'soluk' });
    // P1X kapısı: $1 = 100 P1X; sente yuvarlanınca sıfır (karne ortalaması ondalıklı) soluk
    for (const [p1x, yon] of [[350, '1'], [-25, '-1'], [0, '0'], [0.3, '0'], [-0.4, '0'], [0.6, '1'], [-0.6, '-1']] as const) expect([p1x, pnlRolu(p1x)]).toEqual([p1x, e[yon]]);
    // sayı kapısı (R · ATR katı · $): aynı kural
    for (const [x, yon] of [[0.25, '1'], [-0.55, '-1'], [0, '0'], [0.004, '0'], [1.99, '1']] as const) expect([x, yonRolu(x)]).toEqual([x, e[yon]]);
  });
  kosullu(iosVar, 'IOS')('iOS bu satırları skParaYonRengi ile boyar', () => {
    expect(iosOku('CryptoHighway/SK/Train/SKKarne.swift')).toMatch(/static func renk\(_ p1x: Int\) -> Color \{\s*skParaYonRengi\(dolar\(p1x\)\)/);
    expect(iosOku('CryptoHighway/SK/Train/Kalip/SKTrainCanliSatirlari.swift')).toMatch(/SKSayi\.sayi\(r, hane: 2\.\.\.2, dil: AppLocale\.paraDili, isaretli: true\),\s*degerRengi: skParaYonRengi\(r\)/);
    expect(iosOku('CryptoHighway/SK/Train/Kalip/SKKalipTpSlTur.swift')).toMatch(/" ATR", degerRengi: skParaYonRengi\(a\)/);
  });
});

describe('Y2 iOS rengini alan satırlar RN\'de aynı kapıdan', () => {
  it('karne: tur sonucu ve sefer NET', () => {
    expect(turSonucuSatirlari({ sonuc: { brutP1x: 420, funding: { netP1x: -25 } }, ucretP1x: 70 }, 325).map(s => s.rol)).toEqual(['veri', 'soluk', 'zarar', 'veri']);
    expect(seferSatirlari({ baslangicP1x: 0, bakiyeP1x: -12, karne: null } as unknown as Sefer)[0].rol).toBe('zarar');
    expect(seferSatirlari({ baslangicP1x: 0, bakiyeP1x: 0, karne: null } as unknown as Sefer)[0].rol).toBe('soluk');
  });
  it('açık tur: canlı sonuç brüt · net · R ve P05 «AFTER YOU LET GO»', () => {
    expect(roller(ciz(<CanliSonucSatirlari acik={{ brutP1x: 210, ucretP1x: 200, netP1x: -11, R: 0.01 }} />))).toMatchObject({ 'GROSS RESULT': 'veri', 'NET RESULT': 'zarar', R: 'veri' });
    const g = { ders: 'P05', faz: 'birak', sembol: 'BTCUSDT', yon: 'SHORT', atr: 1, giris: null, girisMs: null, tp: null, sl: null, bitisMs: null, pencereBitisMs: null, baslangic: null, iz: null, plan: null, canli: { fiyat: 1, zamanMs: 1, acik: null, simdiGirersen: null, birakSonrasiAtr: -1.99 }, iv: null, ucretOrani: null, kapatIstegiMs: null, olay: null };
    const tur = { id: 't', sira: 1, kalip: 'tp-sl-tur', durum: 'ACIK', sembol: 'BTCUSDT', aralik: '15m', karar: {}, sonuc: null, netP1x: null, ucretP1x: 0, dolumlar: [], gorunurDurum: g } as unknown as Tur;
    expect(roller(ciz(<AcikTurSatirlari tur={tur} atrN={null} />))['AFTER YOU LET GO']).toBe('zarar');
  });
  it('karne ortalamaları (P01 · P05): artı veri, eksi zarar, sente sıfır soluk', () => {
    const p05 = p05KarneSatirlari({ n: 2, brutP1x: 0.3, netP1x: -1237 });
    expect([p05.satirlar[4].rol, p05.satirlar[6].rol]).toEqual(['soluk', 'zarar']);
    const ders = { id: 'P05', kalip: 'tp-sl-tur' as const };
    expect(roller(ciz(<P05Karnesi ders={ders} sefer={{} as Sefer} karne={{ n: 1, brutP1x: 438, netP1x: -5 }} />))).toMatchObject({ GROSS: 'veri', NET: 'zarar' });
    const p01 = roller(ciz(<P01Karnesi ders={{ id: 'P01', kalip: 'tp-sl-tur' }} sefer={{} as Sefer} karne={{ n: 2, w: 1, brutP1x: 420, aw: 350, al: -120 }} />));
    expect(Object.values(p01).filter(r => r === 'kazanc')).toEqual([]);
    expect(Object.values(p01)).toEqual(expect.arrayContaining(['veri', 'zarar']));
  });
});

describe('Y3 iOS\'un ayrı tuttuğu roller', () => {
  kosullu(iosVar, 'IOS')('P02 SL / TP seviye rolü · P05 GREEN rdlKazanc', () => {
    const sinyal = iosOku('CryptoHighway/SK/Train/Kalip/SKKalipSinyal.swift') ?? '';
    expect(sinyal).toMatch(/Self\.pnl\(s\.stopNetP1x, dil\),\s*degerRengi: SKTrainRolSunum\.renk\(\.sl\)/);
    expect(sinyal).toMatch(/Self\.pnl\(s\.hedefNetP1x, dil\),\s*degerRengi: SKTrainRolSunum\.renk\(\.tp\)/);
    const rn = fs.readFileSync(path.join(KOK, 'kalip/KalipSinyal.tsx'), 'utf8');
    expect(rn).toMatch(/pnl\(o\.stopNetP1x\)\}`\} rol=\{r\.zarar\}/);
    expect(rn).toMatch(/pnl\(o\.hedefNetP1x\)\}`\} rol=\{r\.amber\}/);
    const karne = iosOku('CryptoHighway/SK/Train/SKKalipKarnesi.swift') ?? '';
    const yesil = /p05\.yesil[\s\S]*?renkler: \[([^\]]+)\]/.exec(karne)?.[1].split(',').map(x => RDL[x.trim().slice(1)]);
    expect(yesil).toEqual(['soluk', 'kazanc', 'kazanc']);
    expect(p05KarneSatirlari({ n: 1 }).tablo[2].roller).toEqual(yesil);
  });
});

describe('Y4 doktrin', () => {
  it('Train altında elle yazılmış yön rengi yok', () => {
    const dosyalar: string[] = [];
    const gez = (d: string) => fs.readdirSync(d, { withFileTypes: true }).forEach(e => {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== '__tests__') gez(p); } else if (/\.tsx?$/.test(e.name)) dosyalar.push(p);
    });
    gez(KOK);
    const ihlal = dosyalar.filter(f => /[<>]=? ?0 \? 'kazanc' : [\w.]+ ?[<>]=? ?0 \? 'zarar'|\? 'zarar' : 'metin'/.test(fs.readFileSync(f, 'utf8'))).map(f => path.relative(KOK, f));
    expect(ihlal).toEqual([]);
  });
});
