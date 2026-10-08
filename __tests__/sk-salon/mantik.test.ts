/**
 * A-21 · oyun salonunun saf kuralları: yerel hakem, MERDİVEN YASASI, kuşak
 * tablosu (yokluk sıfır gibi görünmez), slotlar, ZERO LAW, kimlik merdiveni ve
 * rütbeler, kuşanma çözümü, duruş kilidi, vitrin tavanı, kart tablosu, biçim.
 */
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));

import {
  YerelHakem,
  komboAfisi,
  kapiEtiketi,
  kusakSatirlari,
  slotDurumAnahtari,
  slotHucreleri,
  gunlukSatir,
  torenTusu,
  durusAcikMi,
  durusUstaMi,
  durusParcaSayisi,
} from '../../src/sk/ekranlar/salon/dovus';
import {
  HAT_KODLARI,
  RUTBE,
  basamakAcik,
  hatDurumu,
  hatTamamMi,
  sahiplenilen,
  yururlugeCozumle,
} from '../../src/sk/ekranlar/salon/kimlik';
import { salonKartlari, M4_OYUNLARI } from '../../src/sk/ekranlar/salon/oyunlar';
import { bicimle, salonT, tamSayi } from '../../src/sk/ekranlar/salon/dil';
import { vitrinTavani, VITRIN_TABANI } from '../../src/sk/ekranlar/salon/durum';
import type { SalonEsyasi } from '../../src/sk/ekranlar/salon/tipler';

let sira = 0;
const esya = (itemCode: string, ek: Partial<SalonEsyasi> = {}): SalonEsyasi => ({
  id: `ue-${++sira}`,
  itemId: `i-${itemCode}`,
  itemCode,
  quantity: 1,
  availableQuantity: 1,
  name: itemCode,
  imageUrl: '',
  ...ek,
});

describe('yerel hakem (sunucu kata.sim aynası)', () => {
  const olaylar = [
    { atMs: 1000, verb: 'STRIKE' as const },
    { atMs: 1100, verb: 'STRIKE' as const },
    { atMs: 2000, verb: 'PARRY' as const },
  ];

  it('±60 ms PERFECT, ±150 ms HIT, dışı ya da yanlış fiil WHIFF', () => {
    const h = new YerelHakem(olaylar);
    expect(h.yargila('STRIKE', 1040)).toEqual({ yargi: 'perfect', olay: 0 });
    expect(h.yargila('PARRY', 2150)).toEqual({ yargi: 'hit', olay: 2 });
    expect(h.yargila('PARRY', 2000)).toEqual({ yargi: 'whiff', olay: null }); // tüketildi
    expect(h.yargila('ART', 1100)).toEqual({ yargi: 'whiff', olay: null }); // fiil yok
    expect(h.yargila('STRIKE', 1251)).toEqual({ yargi: 'whiff', olay: null }); // pencere dışı
    expect(h.eslesen).toBe(2);
  });

  it('en YAKIN tüketilmemiş olay eşlenir; sınır değerleri dahil', () => {
    const h = new YerelHakem(olaylar);
    expect(h.yargila('STRIKE', 1090).olay).toBe(1);
    expect(h.yargila('STRIKE', 1090).olay).toBe(0); // 1 tüketildi → kalan en yakın
    const s = new YerelHakem([{ atMs: 500, verb: 'ART' }]);
    expect(s.yargila('ART', 650).yargi).toBe('hit'); // tam 150
    const p = new YerelHakem([{ atMs: 500, verb: 'ART' }]);
    expect(p.yargila('ART', 440).yargi).toBe('perfect'); // tam 60
  });

  it('kombo afişi 5 / 12 / 20 eşiklerinde', () => {
    expect(komboAfisi(4)).toBeNull();
    expect(komboAfisi(5)).toBe('ZANSHIN 5x'); // KARAR 62 c
    expect(komboAfisi(12)).toBe('STORMBREAK 12x');
    expect(komboAfisi(20)).toBe('ŌMEGATSU 20x');
  });
});

describe('MERDİVEN YASASI', () => {
  const acilan = { id: 'kata_02', index: 2, title: 'twin gates' };
  it('1 · yenilgi merdiven açmaz — kapı gelse bile', () => {
    expect(torenTusu(true, acilan)).toEqual({ tur: 'yenidenSaldir' });
  });
  it('2 · kapı yoksa tekrar hakkı', () => {
    expect(torenTusu(false, null)).toEqual({ tur: 'birDaha' });
    expect(torenTusu(false, undefined)).toEqual({ tur: 'birDaha' });
  });
  it('3 · kapı varsa birincil: adıyla ve hedefiyle', () => {
    expect(torenTusu(false, acilan)).toEqual({ tur: 'kapi', kataId: 'kata_02', etiket: 'KATA 02 · TWIN GATES ›' });
    expect(kapiEtiketi(12, 'iron')).toBe('KATA 12 · IRON ›');
  });
});

describe('kapı sunumu', () => {
  it('kuşaklar SUNUCUNUN anahtarlarından; bilinmeyen sona; boşsa hiç', () => {
    expect(kusakSatirlari({ C: 20, S: 120, A: 80, B: 50 }).map(k => k.ad)).toEqual(['S', 'A', 'B', 'C']);
    expect(kusakSatirlari({ S: 120, Z: 5, D: 0 })).toEqual([
      { ad: 'S', altin: 120 },
      { ad: 'D', altin: 0 },
      { ad: 'Z', altin: 5 },
    ]);
    expect(kusakSatirlari({})).toEqual([]);
    expect(kusakSatirlari(undefined)).toEqual([]);
    // Gönderilmeyen kuşak "0g" olarak UYDURULMAZ.
    expect(kusakSatirlari({ S: 120 }).find(k => k.ad === 'A')).toBeUndefined();
  });

  it('slot hücreleri: 3 tam + 3 yarım, kullanılanlar baştan', () => {
    const h = slotHucreleri({ fullSlotsUsed: 2, fullSlots: 3, halfSlots: 3, nextRewardPercent: 100 });
    expect(h.map(x => x.tam)).toEqual([true, true, true, false, false, false]);
    expect(h.map(x => x.kullanildi)).toEqual([true, true, false, false, false, false]);
    expect(slotDurumAnahtari({ fullSlotsUsed: 3, fullSlots: 3, halfSlots: 3, nextRewardPercent: 50 })).toBe('fight.dojo.nextHalf');
    expect(slotDurumAnahtari({ fullSlotsUsed: 6, fullSlots: 3, halfSlots: 3, nextRewardPercent: 0 })).toBe('fight.dojo.trainingMode');
  });

  it('ZERO LAW: sıfır kullanımda "hepsi açık", sayı uydurulmaz', () => {
    expect(gunlukSatir({ fullSlotsUsed: 0, fullSlots: 3, halfSlots: 3, nextRewardPercent: 100 })).toEqual({
      anahtar: 'games.bouts.allOpen',
      argumanlar: ['3'],
    });
    expect(gunlukSatir({ fullSlotsUsed: 5, fullSlots: 3, halfSlots: 3, nextRewardPercent: 50 })).toEqual({
      anahtar: 'games.bouts.used',
      argumanlar: ['3', '3'],
    });
    expect(salonT('games.bouts.allOpen', '3')).toBe('TODAY ALL 3 FULL-REWARD BOUTS OPEN');
  });
});

describe('kimlik', () => {
  it('sahiplik quantity > 0 ile; tükenmiş parça sayılmaz (iOS 21.6 süzgeci)', () => {
    const e = [esya('BUSHIDO_ZANSHIN_BLADE'), esya('BUSHIDO_ENSO_BRUSH', { quantity: 0 }), esya('GOLD')];
    expect(sahiplenilen('bushido', e)).toBe(1);
    expect(hatTamamMi('bushido', HAT_KODLARI.bushido.map(k => esya(k)))).toBe(true);
    expect(hatTamamMi('bushido', HAT_KODLARI.bushido.slice(0, 4).map(k => esya(k)))).toBe(false);
  });

  it('merdiven: 2/5 cevap, 3/5 duruş, 5/5 ad', () => {
    expect(basamakAcik('cevap', 1, 5)).toBe(false);
    expect(basamakAcik('cevap', 2, 5)).toBe(true);
    expect(basamakAcik('durus', 2, 5)).toBe(false);
    expect(basamakAcik('durus', 3, 5)).toBe(true);
    expect(basamakAcik('ad', 4, 5)).toBe(false);
    expect(basamakAcik('ad', 5, 5)).toBe(true);
  });

  it('rütbe: <3 kilitli · yaldız usta · hepsi EARNED kanıtlı · gerisi açık; zincir = en yüksek ustalık', () => {
    const k = HAT_KODLARI.tempest;
    expect(hatDurumu('tempest', [esya(k[0]), esya(k[1])]).rutbe).toBe(RUTBE.kilitli);
    expect(hatDurumu('tempest', [esya(k[0], { origin: 'EARNED' }), esya(k[1], { origin: 'EARNED' }), esya(k[2], { origin: 'EARNED' })]).rutbe).toBe(RUTBE.kanitli);
    expect(hatDurumu('tempest', [esya(k[0], { origin: 'EARNED' }), esya(k[1], { origin: 'PURCHASE' }), esya(k[2], { origin: 'EARNED' })]).rutbe).toBe(RUTBE.acik);
    const usta = hatDurumu('tempest', [esya(k[0], { gildedAt: '2026-09-01', masteryCount: 7 }), esya(k[1], { masteryCount: 30 }), esya(k[2])]);
    expect(usta.rutbe).toBe(RUTBE.usta);
    expect(usta.zincir).toBe(30);
    expect(usta.acikMi).toBe(true);
  });

  it('yürürlük: açık seçim > otomatik; kilitli seçim düşer', () => {
    expect(yururlugeCozumle('bushido', 'tetsu', new Set(['bushido']))).toBe('bushido');
    expect(yururlugeCozumle('bushido', 'tetsu', new Set(['tetsu']))).toBe('tetsu');
    expect(yururlugeCozumle('', null, new Set(['tetsu']))).toBeNull();
    expect(yururlugeCozumle('uydurma', null, new Set(['uydurma']))).toBeNull();
  });

  it('duruş: RONIN herkese açık; hat duruşu bir parçayla açılır, 5/5 usta', () => {
    expect(durusAcikMi('ronin', [])).toBe(true);
    expect(durusAcikMi('tetsu', [])).toBe(false);
    expect(durusAcikMi('tetsu', [esya('TETSU_CORE')])).toBe(true);
    expect(durusUstaMi('tetsu', HAT_KODLARI.tetsu.map(k => esya(k)))).toBe(true);
    expect(durusParcaSayisi('tetsu', [esya('TETSU_CORE')])).toEqual([1, 5]);
    expect(durusParcaSayisi('ronin', [])).toEqual([0, 0]);
  });
});

describe('vitrin tavanı TEK kaynaktan', () => {
  it('katalog yoksa taban 3; varsa sunucunun sayısı', () => {
    expect(vitrinTavani(undefined)).toBe(VITRIN_TABANI);
    expect(
      vitrinTavani({ showcase: { slots: 5, bonus: 2, maxBonus: 3, nextPriceGold: 1000 }, nameColor: { current: null, palette: [], priceGold: 500 } }),
    ).toBe(5);
  });
});

describe('oyun salonu kart tablosu', () => {
  const ac = (...acik: string[]) => (k: string) => acik.includes(k);

  it('bayraklar kapalıyken: iOS dövülüyor kartları, canlı kart yok; DŌJŌ yalnız sunucu açarsa', () => {
    expect(salonKartlari({ arenaAcik: false, bayrak: ac() }).map(k => `${k.tur}:${'kimlik' in k ? k.kimlik : ''}`)).toEqual([
      'dovuluyor:mergefall',
      'dovuluyor:minerift',
    ]);
    expect(salonKartlari({ arenaAcik: true, bayrak: ac() })[0]).toEqual({ tur: 'dojo' });
  });

  it('açık bayraklar: CLASH, BTC FALL (MERGEFALL kartının yerinde), MINERIFT, sonra M4 sırası', () => {
    const k = salonKartlari({
      arenaAcik: true,
      bayrak: ac('CLASH_ENABLED', 'PHOTON_ENABLED', 'SK_BTC_FALL_ENABLED', 'SK_LFK_ENABLED', 'SK_MERGE_FALL_ENABLED', 'SK_ARENA_ENABLED'),
    });
    expect(k.map(x => ('kimlik' in x ? x.kimlik : x.tur))).toEqual(['dojo', 'clash', 'btcFall', 'rift', 'lsa', 'mergeFall', 'laser', 'arena']);
    expect(k.filter(x => x.tur === 'dovuluyor')).toEqual([]);
    expect(k.find(x => 'kimlik' in x && x.kimlik === 'arena')).toMatchObject({ yol: 'arenaDuel' });
  });

  it('M4 kartı yalnız KENDİ bayrağıyla: LFK açık → LSA + LASER, başkası yok', () => {
    const k = salonKartlari({ arenaAcik: false, bayrak: ac('SK_LFK_ENABLED') }).filter(x => x.tur === 'canli');
    expect(k.map(x => ('yol' in x ? x.yol : ''))).toEqual(['lsa', 'laser']);
    expect(M4_OYUNLARI.map(o => o.yol)).toEqual(['lsa', 'mergeFall', 'laser', 'arenaDuel']);
  });
});

describe('dil biçimi (iOS String(format:) alt kümesi)', () => {
  it('%@ %d %1$@ %%; argümansız metin aynen', () => {
    expect(bicimle('A %@ B %d', ['x', 3.9])).toBe('A x B 3');
    expect(bicimle('%2$d/%1$d', [1, 2])).toBe('2/1');
    expect(bicimle('SLOT %d · %d%% YIELD', [4, 50])).toBe('SLOT 4 · 50% YIELD');
    expect(bicimle('NEXT BOUT · 50% REWARD', [])).toBe('NEXT BOUT · 50% REWARD');
  });
  it('TrueScale.exact: her dilde en_US gruplama, aşağı yuvarlama', () => {
    expect(tamSayi(1234567, 'en')).toBe('1,234,567');
    expect(tamSayi(999.9, 'en')).toBe('999');
    expect(tamSayi(0, 'en')).toBe('0');
    expect(tamSayi(1234567, 'tr')).toBe('1.234.567');
  });
  it('tablo iOS metnini taşır (EN)', () => {
    expect(salonT('fight.dojo.kataLine', 24, 20)).toBe('24 STRIKES · 20s');
    expect(salonT('identity.ladder.remain.many', 3, 5, 2)).toBe('3/5 · 2 MORE PIECES');
  });
});
