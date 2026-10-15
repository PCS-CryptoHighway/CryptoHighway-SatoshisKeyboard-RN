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
// `src/sk/harf/ingilizce-sozler.json` (`tools/nobet/ingilizce_soz.py --yaz`;
// iOS 323 `IngilizceSozler` ile bayt bayt aynı).
const LISTE: { katalog: string[]; karar: string[] } = require('../ingilizce-sozler.json');
const KUCUK = new Set([...LISTE.katalog, ...LISTE.karar].map(s => s.toLowerCase()));
const listede = (s: string): boolean => {
  const k = s.replace(/İ/g, 'I').toLowerCase();
  return KUCUK.has(k) || (k.length > 2 && k.endsWith('s') && KUCUK.has(k.slice(0, -1)));
};

describe('İngilizce kalan söz kelime düzeyinde (KARAR 110 e eki)', () => {
  it('«🔥 FIRE YIĞINI» — FİRE değil, YIĞINI Türkçe', () => {
    dil.language = 'tr';
    expect(buyukHarfDilde('🔥 Fire yığını', 'tr')).toBe('🔥 FIRE YIĞINI');
    expect(buyukHarf('Fire yığını', 'dil')).toBe('FIRE YIĞINI');
    expect(buyukHarfDilde('fire yığını', 'tr')).toBe('FIRE YIĞINI');
  });
  // iOS 323 `ingilizce_soz_323_guard.py` P1 çapaları (RN'de çarpan x küçük kalır, KARAR 62 b).
  it('iOS çapaları: katalog adı + kesmeli ek · kademe · çoğul · rakamlı söz · Türkçe söz İ alır', () => {
    expect(buyukHarfDilde("Refine Master'ın seviyesi", 'tr')).toBe("REFINE MASTER'IN SEVİYESİ");
    expect(buyukHarfDilde('Omegatsu düşüşü', 'tr')).toBe('OMEGATSU DÜŞÜŞÜ');
    expect(buyukHarfDilde('Primal Ancient kademe', 'tr')).toBe('PRIMAL ANCIENT KADEME');
    expect(buyukHarfDilde('Kadim Terminal', 'tr')).toBe('KADİM TERMİNAL');
    expect(buyukHarfDilde("Satoshi's Keyboard", 'tr')).toBe("SATOSHI'S KEYBOARD");
    expect(buyukHarfDilde('Coins · Bitcoin', 'tr')).toBe('COINS · BITCOIN');
    expect(buyukHarfDilde('Critical Overdrive +3 · vesting bitti', 'tr')).toBe('CRITICAL OVERDRIVE +3 · VESTING BİTTİ');
    expect(buyukHarfDilde('Daily Streak serin: ilk gün', 'tr')).toBe('DAILY STREAK SERİN: İLK GÜN');
    expect(buyukHarfDilde("H2O'su", 'tr')).toBe("H2O'SU");
    expect(buyukHarfDilde('DÜŞÜŞ · %@ · %@', 'tr')).toBe('DÜŞÜŞ · %@ · %@');
    expect(buyukHarfDilde('', 'tr')).toBe('');
  });
  // Blok 327 (iOS c57542e9; KARAR 57 c · 60 e · 110 e eki): KARAR 57 "İngilizce kalanlar"ın bütün sözleri listede.
  it('KARAR 57 İngilizce kalanlar: First Strike · anti-sniper · Laser Focus Again · trailing stop', () => {
    expect(buyukHarfDilde('First Strike · anti-sniper', 'tr')).toBe('FIRST STRIKE · ANTI-SNIPER');
    expect(buyukHarfDilde('Laser Focus Again düşüş oranları', 'tr')).toBe('LASER FOCUS AGAIN DÜŞÜŞ ORANLARI');
    expect(buyukHarfDilde('trailing stop ve take-profit emri', 'tr')).toBe('TRAILING STOP VE TAKE-PROFIT EMRİ');
    expect(buyukHarfDilde("Bonding curve'de satıyor", 'tr')).toBe("BONDING CURVE'DE SATIYOR");
    expect(buyukHarfDilde('LUCKY STRIKE kilidi', 'tr')).toBe('LUCKY STRIKE KİLİDİ');
    expect(buyukHarfDilde('VIRTUAL $ · SK·AI ipucu', 'tr')).toBe('VIRTUAL $ · SK·AI İPUCU');
    // Türkçe sözler Türkçe kuralla kalır (listedeki ON · SOL · DEV i taşımaz; çevresi İ alır)
    expect(buyukHarfDilde('Sol tarafta on dev işlem', 'tr')).toBe('SOL TARAFTA ON DEV İŞLEM');
    expect(LISTE.karar).toEqual(expect.arrayContaining(['First', 'Strike', 'sniper', 'Again', 'anti', 'trailing']));
  });
  it('söz sınırı: tam söz; listede olmayan söz Türkçe büyür', () => {
    expect(buyukHarfDilde('Firestorm iz', 'tr')).toBe('FİRESTORM İZ');
    expect(buyukHarfDilde('Fireyi', 'tr')).toBe('FİREYİ');
  });
  it('EN ve .kod değişmez; çarpan x kuralı aynen', () => {
    expect(buyukHarfDilde('fire stack · trial', 'en')).toBe('FIRE STACK · TRIAL');
    expect(buyukHarfDilde("Refine Master's gate", 'en')).toBe("REFINE MASTER'S GATE");
    dil.language = 'tr';
    expect(buyukHarf('seviye', 'kod')).toBe('SEVIYE');
    expect(buyukHarfDilde('Fire yığını 2,5x', 'tr')).toBe('FIRE YIĞINI 2,5x');
  });
  it('listenin her sözü TR büyütmede yerelsiz (olduğu gibi · küçük · kesmeli ek · çoğul)', () => {
    expect(LISTE.katalog.length).toBeGreaterThanOrEqual(40);
    expect(LISTE.karar.length).toBeGreaterThanOrEqual(10);
    const sapan: string[] = [];
    for (const w of [...LISTE.katalog, ...LISTE.karar]) {
      const u = w.toUpperCase();
      const ciftler: Array<[string, string]> = [[w, u], [w.toLowerCase(), u], [`${w}'ın`, `${u}'IN`], [`${w}s`, `${u}S`]];
      for (const [g, b] of ciftler) if (buyukHarfDilde(g, 'tr') !== b) sapan.push(`${g} → ${buyukHarfDilde(g, 'tr')}`);
    }
    expect(sapan).toEqual([]);
  });
  it('her TR katalog metni: İngilizce sözde noktalı İ 0, yalnız İ→I değişir', () => {
    const fs = require('fs');
    const path = require('path');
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
    const fark: string[] = [];
    let ingilizceSoz = 0;
    let degisen = 0;
    for (const m of metinler) {
      const yeni = buyukHarfDilde(m, 'tr');
      // eski kural: bütün metin Türkçe (i → İ) — kelime düzeyi ondan yalnız İ→I kadar ayrılır
      const eski = m.replace(/i/g, 'İ').replace(/ı/g, 'I').toUpperCase().replace(/(?<![\p{L}\p{N}])(\d(?:[\d.,]*\d)?)X(?![\p{L}\p{N}])/gu, '$1x');
      if (yeni !== eski) degisen += 1;
      if (yeni.replace(/İ/g, 'I') !== eski.replace(/İ/g, 'I')) fark.push(m.slice(0, 60));
      for (const s of yeni.match(/[\p{L}\p{N}]+/gu) ?? []) {
        if (!listede(s)) continue;
        ingilizceSoz += 1;
        if (s.includes('İ')) isabet.push(s);
      }
    }
    expect(ingilizceSoz).toBeGreaterThan(200); // vakum değil: TR kataloglarında İngilizce söz gerçekten var
    expect(degisen).toBeGreaterThan(50); // kural gerçekten iş görüyor
    expect(fark).toEqual([]);
    expect(isabet).toEqual([]);
  });
});
