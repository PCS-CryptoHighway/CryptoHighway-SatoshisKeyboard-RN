import {
  noktalaraCevir,
  canliNoktaUygula,
  mumlaraCevir,
  mumKovaBoyu,
  veridenKovaSn,
} from '../grafikVerisi';
import { araligiCoz, canliKovaSn, EKRAN_ARALIKLARI } from '../araliklar';

describe('noktalaraCevir', () => {
  it('[ms, fiyat] → saniyeli, sıralı; bozuk satır atılır; aynı saniyede son değer', () => {
    expect(
      noktalaraCevir([
        [3000, 12],
        [1000, 10],
        ['x', 5],
        [2000, -1],
        [1500, 11],
        [4000],
        null,
      ]),
    ).toEqual([
      { time: 1, value: 11 },
      { time: 3, value: 12 },
    ]);
    expect(noktalaraCevir({})).toEqual([]);
  });
});

describe('canliNoktaUygula', () => {
  const baz = [
    { time: 60, value: 1 },
    { time: 120, value: 2 },
  ];
  it('aynı kovada son noktayı günceller (zamanı korur)', () => {
    expect(canliNoktaUygula(baz, 150_000, 3, 60)).toEqual([baz[0], { time: 120, value: 3 }]);
  });
  it('yeni kovada nokta ekler', () => {
    expect(canliNoktaUygula(baz, 181_000, 4, 60).slice(-1)).toEqual([{ time: 181, value: 4 }]);
  });
  it('geriye giden zaman yok sayılır', () => {
    expect(canliNoktaUygula(baz, 10_000, 9, 60)).toBe(baz);
  });
  it('boş geçmişte ilk noktayı açar', () => {
    expect(canliNoktaUygula([], 5_000, 7, 1)).toEqual([{ time: 5, value: 7 }]);
  });
});

describe('mumlar gerçek noktalardan', () => {
  const n = [5, 7, 4, 6, 8, 3].map((v, i) => ({ time: i * 10, value: v }));
  it('kova 3: açılış ilk, kapanış son, tepe/dip grup içinden', () => {
    expect(mumlaraCevir(n, 3)).toEqual([
      { time: 0, open: 5, high: 7, low: 4, close: 4 },
      { time: 30, open: 6, high: 8, low: 3, close: 3 },
    ]);
  });
  it('kova boyu ≈ 60 mum hedefler', () => {
    expect(mumKovaBoyu(1200)).toBe(20);
    expect(mumKovaBoyu(10)).toBe(1);
  });
  it('veriden kova ≥ 60 sn', () => {
    expect(veridenKovaSn([{ time: 0, value: 1 }, { time: 300, value: 1 }])).toBe(300);
    expect(veridenKovaSn([{ time: 0, value: 1 }, { time: 1, value: 1 }])).toBe(60);
  });
});

describe('aralıklar', () => {
  it("1.3'ün kayıtlı adları sunucu adına çevrilir", () => {
    expect(['1d', '1w', 'All', '15m', '1m', '1M', null].map(araligiCoz)).toEqual([
      '1D', '7D', 'ALL', '1h', '1m', '1M', '1h',
    ]);
  });
  it('tick kovaları', () => {
    expect(['1s', '1m', '1h', '1D'].map(a => canliKovaSn(a as any))).toEqual([1, 60, 3600, null]);
  });
  it('ekranda altı düğme', () => {
    expect(EKRAN_ARALIKLARI).toEqual(['1s', '1m', '1h', '1D', '7D', 'ALL']);
  });
});
