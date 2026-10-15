/**
 * Büyük harf metnin kendi diliyle (RN-tr-bicim; iOS BuyukHarf.swift + web caps.ts).
 * Android yerel `textTransform` cihaz yerelini kullanır; SK `Text` büyütmeyi JS'te yapar.
 */
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { StyleSheet, Text as RNText } from 'react-native';

const dil = { language: 'en' };
jest.mock('i18next', () => dil);

import { buyukHarf, buyukHarfDilde, metinDili } from '../harf';
import { Text } from '../Metin';
import { gunlukTorenUstu } from '../../ekranlar/ilerleme/durum';
import { buyuk as rehberBuyuk } from '../../ekranlar/rehber/dil';

const ciz = (el: React.ReactElement) => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => { r = ReactTestRenderer.create(el); });
  return r;
};
const yazilar = (r: ReactTestRenderer.ReactTestRenderer): string[] =>
  r.root.findAllByType(RNText).map(n => {
    const c = n.props.children;
    return (Array.isArray(c) ? c : [c]).filter(x => typeof x === 'string').join('');
  });
const BUYUK = StyleSheet.create({ s: { textTransform: 'uppercase' } }).s;

afterEach(() => { dil.language = 'en'; });

describe('metinDili · buyukHarf', () => {
  it('uygulama EN: her metin EN, i → I', () => {
    expect(metinDili('Günlük Operasyon Tamam')).toBe('en');
    expect(buyukHarf('daily streak', 'dil')).toBe('DAILY STREAK');
  });
  it('uygulama TR: Türkçe metin noktalı İ alır', () => {
    dil.language = 'tr';
    expect(buyukHarf('Günlük Operasyon Tamam', 'dil')).toBe('GÜNLÜK OPERASYON TAMAM');
    expect(buyukHarf('seviye ılık', 'dil')).toBe('SEVİYE ILIK');
  });
  it('uygulama TR: bilerek İngilizce kalan katalog satırı İ almaz', () => {
    dil.language = 'tr';
    expect(metinDili('Laser Focus Again')).toBe('en');
    expect(buyukHarf('Laser Focus Again', 'dil')).toBe('LASER FOCUS AGAIN');
    expect(buyukHarf('Signal', 'dil')).toBe('SIGNAL');
    expect(buyukHarf('trailing stop', 'dil')).toBe('TRAILING STOP');
  });
  it("'kod' kipi her dilde yerelsiz", () => {
    dil.language = 'tr';
    expect(buyukHarf('bitcoin', 'kod')).toBe('BITCOIN');
  });
  it('açık dil', () => {
    expect(buyukHarfDilde('iç', 'tr')).toBe('İÇ');
    expect(buyukHarfDilde('iç', 'en')).toBe('IÇ');
  });
});

describe('SK Text', () => {
  it('uppercase stil: dize JS te büyür, yerel dönüşüm kapanır', () => {
    dil.language = 'tr';
    const r = ciz(<Text style={BUYUK}>günlük iş</Text>);
    expect(yazilar(r)).toEqual(['GÜNLÜK İŞ']);
    const stil = StyleSheet.flatten(r.root.findByType(RNText).props.style);
    expect(stil.textTransform).toBe('none');
  });
  it('TR uygulamada İngilizce kalan satır İ almaz (web "WAKE İT" bulgusunun RN ikizi)', () => {
    dil.language = 'tr';
    expect(yazilar(ciz(<Text style={BUYUK}>Laser Focus Again</Text>))).toEqual(['LASER FOCUS AGAIN']);
  });
  it('EN uygulamada i → I (TR telefonda "DAİLY" çıkmaz)', () => {
    expect(yazilar(ciz(<Text style={[{ fontSize: 12 }, BUYUK]}>{'daily '}{'claim'}</Text>))).toEqual(['DAILY CLAIM']);
  });
  it('iç içe yazı üstün büyüklüğünü miras alır; none diyen iç yazı keser', () => {
    dil.language = 'tr';
    const r = ciz(
      <Text style={BUYUK}>
        {'seri '}
        <Text>ilk gün</Text>
        <Text style={{ textTransform: 'none' }}>{' kalır'}</Text>
      </Text>,
    );
    expect(yazilar(r)).toEqual(['SERİ ', 'İLK GÜN', ' kalır']);
  });
  it('harfDili açık verilirse katalog sorulmaz', () => {
    dil.language = 'tr';
    expect(yazilar(ciz(<Text style={BUYUK} harfDili="en">primal</Text>))).toEqual(['PRIMAL']);
  });
  // KARAR 62 (b): kaldıraç/çarpan sonda KÜÇÜK ASCII x — büyük rolde de (iOS `RDLKasa.buyut`).
  it('büyük rolde çarpan x küçük kalır (EN 50.0x · TR 1,0x · 250x)', () => {
    expect(yazilar(ciz(<Text style={BUYUK}>{'50.0x · $500.00'}</Text>))).toEqual(['50.0x · $500.00']);
    expect(yazilar(ciz(<Text style={BUYUK}>{'combo 12.5x'}</Text>))).toEqual(['COMBO 12.5x']);
    dil.language = 'tr';
    expect(yazilar(ciz(<Text style={BUYUK}>{'kombo 1,0x · 250x'}</Text>))).toEqual(['KOMBO 1,0x · 250x']);
  });
  it('çarpan olmayan x büyür (MAX · 0X1F · 4X4 · X2 · B2X)', () => {
    expect(yazilar(ciz(<Text style={BUYUK}>{'max 0x1f 4x4 x2 box b2x'}</Text>))).toEqual(['MAX 0X1F 4X4 X2 BOX B2X']);
  });
  it('tek yardımcı: buyukHarf da aynı kuralla (kod kipi dahil)', () => {
    expect(buyukHarf('3x boost scroll', 'dil')).toBe('3x BOOST SCROLL');
    expect(buyukHarfDilde('kaldıraç 2,5x', 'tr')).toBe('KALDIRAÇ 2,5x');
    expect(buyukHarf('lev 10x', 'kod')).toBe('LEV 10x');
  });
  it('büyük harf yoksa dokunulmaz', () => {
    dil.language = 'tr';
    const r = ciz(<Text style={{ fontSize: 10 }}>ilk</Text>);
    expect(yazilar(r)).toEqual(['ilk']);
  });
});

describe('tüketiciler', () => {
  it('Daily tören satırı metnin dilinde', () => {
    dil.language = 'tr';
    expect(gunlukTorenUstu(false)).toBe('◇  GÜNLÜK OPERASYON TAMAM  ◇');
    dil.language = 'en';
    expect(gunlukTorenUstu(false)).toBe('◇  DAILY OPERATION COMPLETE  ◇');
  });
  it('rehber bölüm büyütmesi tek yardımcıdan', () => {
    dil.language = 'tr';
    expect(rehberBuyuk('ilk adım')).toBe('İLK ADIM');
    expect(rehberBuyuk('Laser Focus Again')).toBe('LASER FOCUS AGAIN');
  });
});

// KARAR 110 (e) eki (RN Blok 324): karışık Türkçe cümlede İngilizce kalan söz
// (KARAR 57 "İngilizce kalanlar" + KARAR 105 Server katalog adları) KELİME
// düzeyinde yerelsiz büyür; Türkçe sözler Türkçe kuralla. Liste tek kaynak:
// `src/sk/harf/ingilizce-sozler.json` (`tools/nobet/ingilizce_soz.py --yaz`).
describe('İngilizce kalan söz kelime düzeyinde (KARAR 110 e eki)', () => {
  it('«🔥 FIRE YIĞINI» — FİRE değil, YIĞINI Türkçe', () => {
    dil.language = 'tr';
    expect(buyukHarfDilde('🔥 Fire yığını', 'tr')).toBe('🔥 FIRE YIĞINI');
    expect(buyukHarf('Fire yığını', 'dil')).toBe('FIRE YIĞINI');
    expect(buyukHarfDilde('fire yığını', 'tr')).toBe('FIRE YIĞINI');
  });
  it('katalog adı + Türkçe ek (kesmeyle) · kademe adı · Türkçe söz İ alır', () => {
    expect(buyukHarfDilde("Omegatsu Master'ın zinciri", 'tr')).toBe("OMEGATSU MASTER'IN ZİNCİRİ");
    expect(buyukHarfDilde('Primal Ancient Legendary sahibi', 'tr')).toBe('PRIMAL ANCIENT LEGENDARY SAHİBİ');
    expect(buyukHarfDilde('Boost Scroll ile Refine Master', 'tr')).toBe('BOOST SCROLL İLE REFINE MASTER');
    expect(buyukHarfDilde('Daily Streak serin: ilk gün', 'tr')).toBe('DAILY STREAK SERİN: İLK GÜN');
  });
  it('söz sınırı: listede olmayan Türkçe söz Türkçe büyür (ek kesmesiz yapışırsa söz değildir)', () => {
    expect(buyukHarfDilde('Fireyi', 'tr')).toBe('FİREYİ');
    expect(buyukHarfDilde('terminal limiti', 'tr')).toBe('TERMİNAL LİMİTİ');
  });
  it('EN değişmez; çarpan x kuralı aynen', () => {
    expect(buyukHarfDilde('fire stacks', 'en')).toBe('FIRE STACKS');
    expect(buyukHarfDilde('Fire yığını 2,5x', 'tr')).toBe('FIRE YIĞINI 2,5x');
  });
  it('listenin her sözü TR büyütmede yerelsiz (tek kaynak)', () => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const liste: string[] = require('../ingilizce-sozler.json');
    expect(liste.length).toBeGreaterThan(50);
    const sapan = liste.filter(s => buyukHarfDilde(s, 'tr') !== s.toUpperCase());
    expect(sapan).toEqual([]);
  });
  it('her TR katalog metni büyütülünce İngilizce sözde noktalı İ 0', () => {
    /* eslint-disable @typescript-eslint/no-var-requires */
    const fs = require('fs');
    const path = require('path');
    const liste = new Set<string>(require('../ingilizce-sozler.json'));
    /* eslint-enable @typescript-eslint/no-var-requires */
    const kok = path.resolve(__dirname, '../../..');
    const dosyalar: string[] = [];
    const gez = (d: string) => {
      for (const ad of fs.readdirSync(d)) {
        const p = path.join(d, ad);
        if (fs.statSync(p).isDirectory()) { if (ad !== '__tests__' && ad !== 'node_modules') gez(p); }
        else if (/(^|[/.])tr\.json$/.test(ad) || (p.includes(`${path.sep}icerik-tr${path.sep}`) && ad.endsWith('.json'))) dosyalar.push(p);
      }
    };
    gez(kok);
    const metinler: string[] = [];
    const topla = (o: unknown) => {
      if (typeof o === 'string') metinler.push(o);
      else if (o && typeof o === 'object') Object.values(o).forEach(topla);
    };
    dosyalar.forEach(p => topla(JSON.parse(fs.readFileSync(p, 'utf8'))));
    expect(dosyalar.length).toBeGreaterThan(20);
    expect(metinler.length).toBeGreaterThan(3000);
    const isabet: string[] = [];
    let ingilizceSoz = 0;
    for (const m of metinler) {
      for (const s of buyukHarfDilde(m, 'tr').match(/\p{L}+/gu) ?? []) {
        const duz = s.replace(/İ/g, 'I').toLowerCase();
        if (!liste.has(duz)) continue;
        ingilizceSoz += 1;
        if (s.includes('İ')) isabet.push(s);
      }
    }
    expect(ingilizceSoz).toBeGreaterThan(200); // vakum değil: TR kataloglarında İngilizce söz gerçekten var
    expect(isabet).toEqual([]);
  });
});
