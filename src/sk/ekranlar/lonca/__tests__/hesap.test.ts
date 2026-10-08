/**
 * A-20 · saf hesaplar — iOS `OrderHubView` / `ZeroLaw` / `formatToShortNumber` /
 * `TimeWindow` / `StarfieldBackdrop` ile birebir (sınır değerleri iOS
 * kaynağındaki yorumlardan ve formüllerden).
 */
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));

import { SifirYasasi, defterSuresi, goreliKisa, kisaSayi } from '../bicim';
import {
  cubukOrani,
  donusFarki,
  kalanRozeti,
  kapanisAni,
  kapanisMetni,
  kapanisPenceresi,
  kisiBasiMetni,
  kotaSatiri,
  nufusKanitli,
  taniklikSatiri,
  takvimGunuFarki,
  vanguardKomsulari,
  vanguardSolo,
  yakinYaris,
  yukumlulukSatiri,
} from '../orders/hesap';
import { yildizRastgele, yildizlar } from '../orders/hareket';
import { halk, halkBasligi, aksan, doktrin, KIMLIK_AKSANI } from '../kimlik';

const o = (order: string, perCapita: number, points = perCapita * 10, members = 10) => ({ order, perCapita, points, members });

describe('ZeroLaw · kısa sayı · süre', () => {
  test('yokluk sıfır gibi görünmez', () => {
    expect(SifirYasasi.reported(undefined)).toBe('—');
    expect(SifirYasasi.reported(null)).toBe('—');
    expect(SifirYasasi.reported(0)).toBe('0'); // ölçülmüş sıfır sıfırdır
    expect(SifirYasasi.rank(null)).toBe('UNSEALED');
    expect(SifirYasasi.rank(0)).toBe('UNSEALED');
    expect(SifirYasasi.rank(3)).toBe('#3');
  });
  test('isWord iOS tanımıyla: ilk karakter rakam değilse kelime ("#3" dahil)', () => {
    expect(SifirYasasi.kelimeMi('UNSEALED')).toBe(true);
    expect(SifirYasasi.kelimeMi('#3')).toBe(true);
    expect(SifirYasasi.kelimeMi('12K')).toBe(false);
  });
  test('formatToShortNumber (aşağı yuvarlar, oyuncunun lehine değil)', () => {
    expect(kisaSayi(0, 'en')).toBe('0');
    expect(kisaSayi(999, 'en')).toBe('999');
    expect(kisaSayi(12.340000000000002, 'en')).toBe('12.34');
    expect(kisaSayi(1000, 'en')).toBe('1K');
    expect(kisaSayi(1299, 'en')).toBe('1.2K');
    expect(kisaSayi(1999, 'en')).toBe('1.9K'); // floor, 2K değil
    expect(kisaSayi(999_999, 'en')).toBe('999.9K'); // kademe atlamaz (kayıp yolu)
    expect(kisaSayi(1_500_000, 'en')).toBe('1.5M');
    expect(kisaSayi(-1299, 'en')).toBe('-1.3K'); // −∞'a doğru
    // TR (KARAR 52 i): aynı rakam, TR ayraç ve kademe harfi (sanal $ `kisa` ile aynı).
    expect(kisaSayi(1299, 'tr')).toBe('1,2\u00A0B');
    expect(kisaSayi(999_999, 'tr')).toBe('999,9\u00A0B');
    expect(kisaSayi(1_500_000, 'tr')).toBe('1,5\u00A0Mn');
    expect(kisaSayi(12.340000000000002, 'tr')).toBe('12,34');
    expect(kisaSayi(NaN, 'en')).toBe('0');
  });
  test('TimeWindow.ledger', () => {
    expect(defterSuresi(2 * 86400 + 6 * 3600 + 59)).toBe('2d 6h');
    expect(defterSuresi(2 * 3600 + 11 * 60)).toBe('2h 11m');
    expect(defterSuresi(-5)).toBe('0h 0m');
  });
  test('relativeShort', () => {
    const simdi = Date.parse('2026-10-01T12:00:00.000Z');
    expect(goreliKisa('2026-10-01T11:59:30.000Z', simdi)).toBe('now');
    expect(goreliKisa('2026-10-01T11:55:00Z', simdi)).toBe('5m');
    expect(goreliKisa('2026-10-01T09:00:00Z', simdi)).toBe('3h');
    expect(goreliKisa('2026-09-29T12:00:00Z', simdi)).toBe('2d');
    expect(goreliKisa('dün', simdi)).toBe('');
  });
});

describe('kimlik', () => {
  test('halk adları ve aksan (tanınmayan → brandCyan)', () => {
    expect(halk('TEMPEST')).toBe('the Stormborn');
    expect(halk('BUSHIDO')).toBe('the Still Hand');
    expect(halk('TETSU')).toBe('the Unbroken');
    expect(halk('X')).toBe('the Nameless');
    expect(halkBasligi('TETSU')).toBe('The Unbroken');
    expect(doktrin('tempest')).toBe('tempest');
    expect(aksan('TETSU', '#00FFFF')).toBe(KIMLIK_AKSANI.tetsu);
    expect(aksan(null, '#00FFFF')).toBe('#00FFFF');
  });
});

describe('Convergence', () => {
  test('yükümlülük: lider → "Leading by", ikinci → komşuya fark; fark yoksa satır YOK', () => {
    const orders = [o('TEMPEST', 120), o('BUSHIDO', 100), o('TETSU', 100)];
    expect(yukumlulukSatiri(orders, 'TEMPEST')).toEqual({ metin: 'Leading by 20 / member. Hold the line.', onde: true });
    expect(yukumlulukSatiri(orders, 'BUSHIDO')).toEqual({
      metin: 'The Still Hand sit #2 · 20 / member behind the Stormborn. Close it.',
      onde: false,
    });
    expect(yukumlulukSatiri(orders, 'TETSU')).toBeNull(); // komşuyla eşit → uydurma baskı yok
    expect(yukumlulukSatiri(orders, null)).toBeNull();
    expect(yukumlulukSatiri([o('TEMPEST', 5)], 'TEMPEST')).toBeNull();
  });
  test('yakın yarış yalnız ≤ %15', () => {
    expect(yakinYaris([o('TEMPEST', 100), o('BUSHIDO', 90)], 'BUSHIDO')).toEqual({ geride: true, farkYuzde: 10, rakipOrder: 'TEMPEST' });
    expect(yakinYaris([o('TEMPEST', 100), o('BUSHIDO', 80)], 'BUSHIDO')).toBeNull();
    expect(yakinYaris([o('TEMPEST', 100), o('BUSHIDO', 99)], 'TEMPEST')).toEqual({ geride: false, farkYuzde: 1, rakipOrder: 'BUSHIDO' });
    expect(yakinYaris([o('TEMPEST', 100)], 'TEMPEST')).toBeNull();
  });
  test('kapanış: haftanın Pazartesi-UTC anahtarı + 7 gün; geçmişse metin yok', () => {
    expect(kapanisAni('2026-09-28')).toBe(Date.UTC(2026, 9, 5));
    expect(kapanisAni('bozuk')).toBeNull();
    const simdi = Date.UTC(2026, 9, 2, 18, 0, 0); // Cuma 18:00 UTC
    expect(kapanisMetni('2026-09-28', simdi)).toBe('CLOSES IN 2d 6h');
    expect(kapanisMetni('2026-09-21', simdi)).toBeNull();
    expect(kapanisMetni(null, simdi)).toBeNull();
  });
  test('kapanış penceresi yalnız sunucunun gerçek anından, ≤ 48 sa', () => {
    const simdi = Date.parse('2026-10-01T00:00:00Z');
    expect(kapanisPenceresi('2026-10-01T09:00:00Z', simdi)).toBe('9H');
    expect(kapanisPenceresi('2026-10-01T00:30:00.000Z', simdi)).toBe('UNDER 1H');
    expect(kapanisPenceresi('2026-10-04T00:00:00Z', simdi)).toBeNull();
    expect(kapanisPenceresi('2026-09-30T00:00:00Z', simdi)).toBeNull();
  });
  test('kişi başı ve çubuk', () => {
    expect(kisiBasiMetni(0)).toBe('NOT YET / member');
    expect(kisiBasiMetni(1500)).toBe('1.5K / member');
    expect(cubukOrani(50, 100)).toBe(0.5);
    expect(cubukOrani(0, 0)).toBe(0);
  });
  test('nüfus iddiası yalnız members ≥ 2', () => {
    expect([0, 1, 2, null].map(n => nufusKanitli(n))).toEqual([false, false, true, false]);
  });
});

describe('Vanguard', () => {
  const v = (rank: number, points: number, isMe = false) => ({ rank, name: `p${rank}`, points, isMe });
  test('solo: tek giriş ve o giriş ben', () => {
    expect(vanguardSolo([v(1, 5, true)])).toBe(true);
    expect(vanguardSolo([v(1, 5, false)])).toBe(false);
    expect(vanguardSolo([v(1, 5, true), v(2, 3)])).toBe(false);
  });
  test('komşular yalnız pozitif farkla', () => {
    expect(vanguardKomsulari([v(1, 10), v(2, 7, true), v(3, 7)])).toEqual([
      { ikon: 'yukari', metin: 'p1 is 3 ahead — close the gap.' },
    ]);
    expect(vanguardKomsulari([v(1, 10, true), v(2, 4)])).toEqual([
      { ikon: 'kalkan', metin: 'p2 is 6 behind you — hold your rank.' },
    ]);
    expect(vanguardKomsulari([v(1, 10), v(2, 4)])).toEqual([]);
  });
});

describe('SALUTE metinleri', () => {
  test('sebep hep aynı kapıya çıkar; sıfır tanık satırı basılmaz', () => {
    expect(kotaSatiri(0)).toMatch(/earned in LFA/);
    expect(kotaSatiri(2)).toMatch(/Another LFA run/);
    expect(kalanRozeti(1)).toBe('1 SALUTE LEFT');
    expect(kalanRozeti(3)).toBe('3 SALUTES LEFT');
    expect(kalanRozeti(0)).toBe('EARNED IN LFA');
    expect(taniklikSatiri(0)).toBeNull();
    expect(taniklikSatiri(1)).toBe('1 of your people saw your mark');
    expect(taniklikSatiri(4)).toBe('4 of your people saw your marks');
  });
});

describe('THE RETURN', () => {
  const simdi = Date.parse('2026-10-04T12:00:00Z');
  const girdi = { kolektifPuan: 5000, uyeler: 12, haftaAnahtari: '2026-09-28', crestler: 2, siram: 5 };
  const onceki = { gorulme: simdi - 3 * 86400_000, puan: 3800, uye: 10, hafta: '2026-09-21', crest: 1, sira: 3 };
  test('ilk ziyaret ve aynı gün → anlatı yok', () => {
    expect(donusFarki({ ...onceki, gorulme: null }, girdi, simdi).satirlar).toEqual([]);
    expect(donusFarki({ ...onceki, gorulme: simdi - 3600_000 }, girdi, simdi).satirlar).toEqual([]);
    expect(takvimGunuFarki(simdi - 23 * 3600_000, simdi)).toBe(0);
  });
  test('gerçek deltalar, en çok 3 satır, sıra iOS ile aynı', () => {
    const r = donusFarki(onceki, girdi, simdi);
    expect(r.gunUzak).toBe(3);
    expect(r.satirlar).toEqual([
      'A new Convergence began while you were away.',
      'The collective pressed on — +1.2K discipline earned without you.',
      '+2 more took the doctrine while you were gone.',
    ]);
  });
  test('değişim yoksa uydurma yok', () => {
    const ayni = { gorulme: simdi - 2 * 86400_000, puan: 5000, uye: 12, hafta: '2026-09-28', crest: 2, sira: 5 };
    expect(donusFarki(ayni, girdi, simdi)).toEqual({ satirlar: [], gunUzak: 0 });
  });
  test('boş hafta anahtarı yanlış "new Convergence" doğurmaz; sıra düşüşü yazılır', () => {
    const r = donusFarki({ ...onceki, puan: 5000, uye: 12, crest: 2, hafta: '' }, { ...girdi, siram: 9 }, simdi);
    expect(r.satirlar).toEqual(['Others pressed on — you slipped to #9. Reclaim your standing.']);
  });
});

describe('StarfieldBackdrop tohumu', () => {
  // Beklenen değerler BAĞIMSIZ bir Python uygulamasıyla üretildi (iOS formülü, 64-bit taşmalı çarpım).
  test.each([
    [0, [0.611519186, 0.372973369, 0.028343169, 0.745946738]],
    [1, [0.043399656, 0.74239162, 0.878872744, 0.621379481]],
    [7, [0.56398235, 0.781462562, 0.148568659, 0.641050218]],
    [49, [0.245017255, 0.530136745, 0.628237994, 0.845365278]],
  ])('yıldız %i', (i, beklenen) => {
    beklenen.forEach((b, k) => expect(yildizRastgele(i, k + 1)).toBeCloseTo(b, 8));
  });
  test('50 yıldız: boy 0,6–2,4 · opaklık 0,4–0,9', () => {
    const y = yildizlar(50);
    expect(y).toHaveLength(50);
    for (const s of y) {
      expect(s.boy).toBeGreaterThanOrEqual(0.6);
      expect(s.boy).toBeLessThanOrEqual(2.4);
      expect(s.opaklik).toBeGreaterThanOrEqual(0.4);
      expect(s.opaklik).toBeLessThanOrEqual(0.9);
    }
  });
});
