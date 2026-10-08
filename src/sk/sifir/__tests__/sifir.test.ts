/**
 * R-durum — ZERO LAW durum sözleri ekranın dilinde (iOS `ZeroLaw.swift`, KARAR 58 b · 61 a).
 *
 * Bir örnek (TR'de "NOT YET", "UNMARKED") → aynı roldeki HER kopya: sözlüğün bütün
 * tüketicileri TR'de TR sözü basar. Sözler `ayna.json`dan (iOS'tan üretilir); burada
 * literal yalnız beklenen değer olarak durur.
 */
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));

import ayna from '../ayna.json';
import { SifirYasasi } from '../sifir';
import { ZeroLaw, katilimMetni, rekoraKalan } from '../../ekranlar/ilerleme/kurallar';
import { SIFIR as AYAR_SIFIR, sira as ayarSira, sayiYaDa } from '../../ekranlar/ayarlar/kurallar';
import { SifirYasasi as LoncaSifir } from '../../ekranlar/lonca/bicim';
import { kisiBasiMetni } from '../../ekranlar/lonca/orders/hesap';
import { ZERO_LAW, zeroSira } from '../../ekranlar/sezon/bicim';
import { SIFIR_YASASI } from '../../ekranlar/defterler/kanit/kanitKozmetikleri';
import { SIFIR as SALON_SIFIR } from '../../ekranlar/salon/dil';

const i18n = jest.requireMock('i18next') as { language: string };
const dilde = (dil: 'en' | 'tr', f: () => void) => {
  i18n.language = dil;
  try {
    f();
  } finally {
    i18n.language = 'en';
  }
};

const BEKLENEN = {
  en: { dayOne: 'DAY ONE', notYet: 'NOT YET', unsealed: 'UNSEALED', unmarked: 'UNMARKED', unmeasured: 'UNMEASURED', unknown: 'UNKNOWN', hedef3: 'TO 3' },
  tr: { dayOne: 'İLK GÜN', notYet: 'HENÜZ DEĞİL', unsealed: 'MÜHÜRSÜZ', unmarked: 'İŞARETSİZ', unmeasured: 'ÖLÇÜLMEDİ', unknown: 'BİLİNMİYOR', hedef3: 'HEDEF 3' },
} as const;

describe('ayna (iOS ZeroLaw.swift)', () => {
  it('altı söz iki dilli; TR ≠ EN (tek dilli söz yok)', () => {
    const adlar = Object.keys(ayna.sozluk);
    expect(adlar.sort()).toEqual(['dayOne', 'notYet', 'unknown', 'unmarked', 'unmeasured', 'unsealed']);
    for (const ad of adlar) {
      const s = ayna.sozluk[ad as keyof typeof ayna.sozluk];
      expect(s.tr).not.toBe(s.en);
    }
    expect(ayna.toTarget.en).toContain('%d');
    expect(ayna.toTarget.tr).toContain('%d');
  });
});

describe.each(['en', 'tr'] as const)('%s', dil => {
  const b = BEKLENEN[dil];
  it('tek kaynak: söz · sayaç → metin', () =>
    dilde(dil, () => {
      expect(SifirYasasi.dayOne).toBe(b.dayOne);
      expect(SifirYasasi.notYet).toBe(b.notYet);
      expect(SifirYasasi.unsealed).toBe(b.unsealed);
      expect(SifirYasasi.unmarked).toBe(b.unmarked);
      expect(SifirYasasi.unmeasured).toBe(b.unmeasured);
      expect(SifirYasasi.unknown).toBe(b.unknown);
      expect(SifirYasasi.toTarget(3)).toBe(b.hedef3);
      expect(SifirYasasi.days(0)).toBe(b.dayOne);
      expect(SifirYasasi.days(4)).toBe('4');
      expect(SifirYasasi.count(0)).toBe(b.notYet);
      expect(SifirYasasi.countFormatted('0.0')).toBe(b.notYet);
      expect(SifirYasasi.record(0)).toBe(b.unmarked);
      expect(SifirYasasi.measure(0)).toBe(b.unmeasured);
      expect(SifirYasasi.measure(12.5)).toBe('13');
      expect(SifirYasasi.rank(null)).toBe(b.unsealed);
      expect(SifirYasasi.rank(7)).toBe('#7');
      expect(SifirYasasi.reported(undefined)).toBe('—');
      expect(SifirYasasi.reported(0)).toBe('0');
      expect(SifirYasasi.dayOneTight).toBe('D1');
    }));

  it('ilerleme (Streak Hub · Daily · Achievements · Rewards)', () =>
    dilde(dil, () => {
      expect(ZeroLaw.dayOne).toBe(b.dayOne);
      expect(ZeroLaw.notYet).toBe(b.notYet);
      expect(ZeroLaw.unmarked).toBe(b.unmarked);
      expect(ZeroLaw.unmeasured).toBe(b.unmeasured);
      expect(ZeroLaw.unsealed).toBe(b.unsealed);
      expect(ZeroLaw.unknown).toBe(b.unknown);
      expect(ZeroLaw.toTarget(3)).toBe(b.hedef3);
      expect(ZeroLaw.days(0)).toBe(b.dayOne);
      expect(ZeroLaw.count(0)).toBe(b.notYet);
      expect(ZeroLaw.record(0)).toBe(b.unmarked);
      expect(ZeroLaw.measure(0)).toBe(b.unmeasured);
      expect(typeof ZeroLaw.daysVoice).toBe('function');
      expect(katilimMetni(3, 0)).toBe(b.hedef3);
      expect(rekoraKalan(0, 0)).toBe(b.notYet);
    }));

  it('ayarlar (STATS · grafik)', () =>
    dilde(dil, () => {
      expect(AYAR_SIFIR.unmarked).toBe(b.unmarked);
      expect(AYAR_SIFIR.unsealed).toBe(b.unsealed);
      expect(AYAR_SIFIR.unmeasured).toBe(b.unmeasured);
      expect(ayarSira(0)).toBe(b.unsealed);
      expect(sayiYaDa('0', AYAR_SIFIR.unmarked)).toBe(b.unmarked);
    }));

  it('lonca (Orders · Clash)', () =>
    dilde(dil, () => {
      expect(LoncaSifir.notYet).toBe(b.notYet);
      expect(LoncaSifir.unsealed).toBe(b.unsealed);
      expect(LoncaSifir.rank(0)).toBe(b.unsealed);
      expect(LoncaSifir.kelimeMi(LoncaSifir.rank(0))).toBe(true);
      expect(LoncaSifir.reported(null)).toBe('—');
      expect(kisiBasiMetni(0)).toBe(`${b.notYet} / member`);
    }));

  it('sezon (Etkinlik · VIP · Highway Pass)', () =>
    dilde(dil, () => {
      expect(ZERO_LAW.henuz).toBe(b.notYet);
      expect(ZERO_LAW.muhursuz).toBe(b.unsealed);
      expect(zeroSira(undefined)).toBe(b.unsealed);
      expect(zeroSira(2)).toBe('#2');
    }));

  it('defterler (Kanıt rafı)', () =>
    dilde(dil, () => {
      expect(SIFIR_YASASI.notYet).toBe(b.notYet);
      expect(SIFIR_YASASI.toTarget(3)).toBe(b.hedef3);
    }));

  it('salon (Dojo · Vitrin · Dövüş)', () =>
    dilde(dil, () => {
      expect(SALON_SIFIR.henuzDegil).toBe(b.notYet);
      expect(SALON_SIFIR.isaretlenmedi).toBe(b.unmarked);
      expect(SALON_SIFIR.hedefe(3)).toBe(b.hedef3);
    }));
});

it('söz modül yüklenirken DONMAZ: aynı nesne dil değişince yeni sözü verir', () => {
  const eskiler = [SifirYasasi.notYet, ZeroLaw.notYet, LoncaSifir.notYet, ZERO_LAW.henuz, SIFIR_YASASI.notYet, SALON_SIFIR.henuzDegil, AYAR_SIFIR.unmarked];
  expect(eskiler).toEqual(['NOT YET', 'NOT YET', 'NOT YET', 'NOT YET', 'NOT YET', 'NOT YET', 'UNMARKED']);
  dilde('tr', () => {
    expect([SifirYasasi.notYet, ZeroLaw.notYet, LoncaSifir.notYet, ZERO_LAW.henuz, SIFIR_YASASI.notYet, SALON_SIFIR.henuzDegil, AYAR_SIFIR.unmarked]).toEqual([
      'HENÜZ DEĞİL', 'HENÜZ DEĞİL', 'HENÜZ DEĞİL', 'HENÜZ DEĞİL', 'HENÜZ DEĞİL', 'HENÜZ DEĞİL', 'İŞARETSİZ',
    ]);
  });
});
