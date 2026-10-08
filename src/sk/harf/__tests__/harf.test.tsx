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
