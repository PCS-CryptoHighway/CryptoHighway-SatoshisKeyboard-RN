/**
 * A-17 · THE RECORD HALL (`recordHall`) — iOS `RecordHallReading` + `RecordHallKaynak`
 * + `RecordHallView`.
 * Ölçülen: kanonik ondalık (iOS `Decimal` → `stringValue`), katı ISO tarih,
 * kaynak çevirisi (düşen satır SAYILIR), desen kapısı (dosya → gün → okuma),
 * beş desenin okuma kuralları, mühür (ilk uyan, geri alınamaz), ikinci geçiş,
 * tel sözleşmesi, iki okumanın birbirinden bağımsız düşmesi ve ekranın
 * veri · boş · hata hâlleri. Ham anahtar basılmaz.
 */
import React from 'react';
import { Text } from 'react-native';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('i18next', () => ({
  language: 'en',
  t: (k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? k,
}));
const mockGeri = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ goBack: mockGeri, navigate: jest.fn() }),
}));
const mockGet = jest.fn();
jest.mock('../../src/services/apiClient', () => ({ apiClient: { get: (...a: unknown[]) => mockGet(...a) } }));

import ReactTestRenderer, { act } from 'react-test-renderer';
import { dt, dtf, dtVarMi } from '../../src/sk/ekranlar/defterler/ortak/metin';
import {
  acikSure,
  atamaAni,
  cogunlukSembolu,
  desenAnahtari,
  desenOku,
  dersOku,
  dosyalar,
  dususMu,
  gunAnahtari,
  gunler,
  ikinciGecis,
  iosTarih,
  kapanisMi,
  kapanisSebebi,
  kapiGorunumu,
  medyan,
  ondalikOku,
  ucluAyniGuc,
  type Desen,
  type KayitPozisyonu,
  type PozisyonTel,
} from '../../src/sk/ekranlar/defterler/kayitSalonu/kayitSalonu.cekirdek';
import {
  KAPALI_SAYFA,
  kapaliPozisyonlariOku,
  pozisyonListesiMi,
  pozisyonTelMi,
  seriOku,
  seriTelMi,
  useKayitDeposu,
  useSeriDeposu,
} from '../../src/sk/ekranlar/defterler/kayitSalonu/kayitSalonu.servis';
import { DOSYA_TAVANI, KayitSalonuEkrani } from '../../src/sk/ekranlar/defterler/kayitSalonu/KayitSalonuEkrani';
import { useTema } from '../../src/sk/tema';

// ── Kurgu ────────────────────────────────────────────────────────────────

/** `2026-09-{gun}T{saat}:00:00.000Z` — sunucunun `Date.toJSON` biçimi. */
const an = (gun: number, saat = 8) =>
  `2026-09-${String(gun).padStart(2, '0')}T${String(saat).padStart(2, '0')}:00:00.000Z`;

const tel = (o: Record<string, unknown> = {}): PozisyonTel =>
  ({
    id: 'p',
    symbol: 'BTCUSDT',
    leverage: 10,
    entryPrice: '60000.50',
    liquidationPrice: '54000.00',
    stopLossPrice: null,
    takeProfitPrice: null,
    closePrice: '53990.5000',
    closeReason: 'LIQUIDATION',
    openedAt: an(10, 8),
    closedAt: an(10, 18),
    ...o,
  }) as PozisyonTel;

/** Çekirdek tipinde dosya (tarih/fiyat çevrilmiş). */
const dosya = (o: Partial<KayitPozisyonu> = {}): KayitPozisyonu => ({
  id: 'd',
  symbol: 'BTCUSDT',
  power: 10,
  entry: '60000.5',
  liquidationLine: '54000',
  targetLine: null,
  stopLine: null,
  closePrice: '53990.5',
  closeReason: 'LIQUIDATION',
  openedAt: new Date(an(10, 8)),
  closedAt: new Date(an(10, 18)),
  ...o,
});

/** Yedi düşüş: gün 10..16, 10 saat açık, güç 20; BTC dört farklı günde (10·12·14·16). */
const yediDusus = (o: (i: number) => Partial<PozisyonTel> = () => ({})): PozisyonTel[] =>
  [10, 11, 12, 13, 14, 15, 16].map((g, i) =>
    tel({
      id: `f${g}`,
      symbol: g % 2 === 0 ? 'BTCUSDT' : 'ETHUSDT',
      leverage: 20,
      openedAt: an(g, 8),
      closedAt: an(g, 18),
      takeProfitPrice: g <= 11 ? '70000' : null,
      ...o(i),
    }),
  );

/**
 * Atamadan (yedinci düşüşün kapanışı: 16. gün 18:00) SONRA açılan iki kapanış:
 *  · 17. gün MANUAL, ETH, stop var, hedef yok, güç 5, 1 saat
 *  · 18. gün TAKE_PROFIT, BTC, stop yok, hedef var, güç 5, 1 saat
 */
const ikiKapanis = (): PozisyonTel[] => [
  tel({ id: 'c17', symbol: 'ETHUSDT', leverage: 5, closeReason: 'MANUAL', stopLossPrice: '2900', openedAt: an(17, 8), closedAt: an(17, 9) }),
  tel({ id: 'c18', symbol: 'BTCUSDT', leverage: 5, closeReason: 'TAKE_PROFIT', takeProfitPrice: '70000', openedAt: an(18, 8), closedAt: an(18, 9) }),
];

const zengin = () => [...yediDusus(), ...ikiKapanis()];

// ── ① Ondalık ve tarih ───────────────────────────────────────────────────

describe('ondalikOku (iOS Decimal(string:) → NSDecimalNumber.stringValue)', () => {
  it.each([
    ['54000.00', '54000'],
    ['0.50', '0.5'],
    ['60000.50', '60000.5'],
    ['007.10', '7.1'],
    ['.5', '0.5'],
    ['1.', '1'],
    ['1e-7', '0.0000001'],
    ['1.5e3', '1500'],
    ['-1.250', '-1.25'],
    ['-0', '0'],
    ['0.000', '0'],
    [' 3.5', '3.5'],
    ['100', '100'],
    ['60000.123456789012345678', '60000.123456789012345678'],
    // iOS Scanner ÖNEKTEN okur: kuyruktaki çöp atılır (sunucu `String(Decimal)` gönderir).
    ['12abc', '12'],
  ])('%s → %s', (ham, beklenen) => expect(ondalikOku(ham)).toBe(beklenen));

  it.each([['abc'], [''], ['.'], ['-'], ['e5'], ['1e999']])('%s → null (sıfır DÖNMEZ)', ham =>
    expect(ondalikOku(ham)).toBeNull(),
  );

  it('dize olmayan değer çözülmez', () => {
    expect(ondalikOku(null)).toBeNull();
    expect(ondalikOku(undefined)).toBeNull();
    expect(ondalikOku(5)).toBeNull();
  });
});

describe('iosTarih (ISO8601DateFormatter, internet tarih-saati)', () => {
  it('kesirli, kesirsiz ve saat dilimli biçimler', () => {
    expect(iosTarih('2026-09-20T08:00:00.000Z')!.toISOString()).toBe('2026-09-20T08:00:00.000Z');
    expect(iosTarih('2026-09-20T08:00:00Z')!.toISOString()).toBe('2026-09-20T08:00:00.000Z');
    expect(iosTarih('2026-09-20T11:00:00+03:00')!.toISOString()).toBe('2026-09-20T08:00:00.000Z');
  });
  it('internet tarih-saati olmayan dize çözülmez (new Date hoşgörüsü yok)', () => {
    expect(iosTarih('2026-09-20')).toBeNull();
    expect(iosTarih('Sep 20 2026')).toBeNull();
    expect(iosTarih('2026-09-20 08:00:00')).toBeNull();
    expect(iosTarih('')).toBeNull();
    expect(iosTarih(null)).toBeNull();
    expect(iosTarih(1700000000)).toBeNull();
  });
});

// ── ② Kaynak çevirisi ────────────────────────────────────────────────────

describe('kaynak çevirisi (iOS RecordHallKaynak)', () => {
  it('kapanış sebebi yerelsiz büyük harfle; bilinmeyen kod null', () => {
    expect(kapanisSebebi('liquidation')).toBe('LIQUIDATION');
    expect(kapanisSebebi('Signal_Close')).toBe('SIGNAL_CLOSE');
    expect(kapanisSebebi('USER')).toBeNull();
    expect(kapanisSebebi(null)).toBeNull();
    expect(kapanisSebebi(3)).toBeNull();
  });

  it('düşen satır SAYILIR: tarihsiz, açık, okunamayan giriş', () => {
    const s = dosyalar([
      tel({ id: 'ok' }),
      tel({ id: 'acik', closedAt: null }),
      tel({ id: 'kotuTarih', openedAt: '2026-09-10' }),
      tel({ id: 'kotuGiris', entryPrice: 'n/a' }),
    ]);
    expect(s.dosyalar.map(d => d.id)).toEqual(['ok']);
    expect(s.atlanan).toBe(3);
  });

  it('fiyatlar kanonik dize; boş fiyat null ("NONE SET"), uydurma 0 yok', () => {
    const [d] = dosyalar([tel({ stopLossPrice: '58000.0', takeProfitPrice: '', closePrice: null })]).dosyalar;
    expect(d.entry).toBe('60000.5');
    expect(d.liquidationLine).toBe('54000');
    expect(d.stopLine).toBe('58000');
    expect(d.targetLine).toBeNull();
    expect(d.closePrice).toBeNull();
  });

  it('güç: leverage yoksa ya da 1 altıysa 1', () => {
    const ds = dosyalar([tel({ id: 'a', leverage: null }), tel({ id: 'b', leverage: 0 }), tel({ id: 'c', leverage: undefined }), tel({ id: 'd', leverage: 25 })]).dosyalar;
    expect(Object.fromEntries(ds.map(d => [d.id, d.power]))).toEqual({ a: 1, b: 1, c: 1, d: 25 });
  });

  it('yeni dosya üstte; eşit anlar gelen sırayı korur', () => {
    const ds = dosyalar([
      tel({ id: 'eski', closedAt: an(10, 18) }),
      tel({ id: 'yeni', closedAt: an(12, 18) }),
      tel({ id: 'esA', closedAt: an(11, 18) }),
      tel({ id: 'esB', closedAt: an(11, 18) }),
    ]).dosyalar;
    expect(ds.map(d => d.id)).toEqual(['yeni', 'esA', 'esB', 'eski']);
  });

  it('kapsam: yalnız LIQUIDATION düşüştür; MANUAL bir kapanıştır; sebebi bilinmeyen ikisi de değil', () => {
    const [l, m, b] = dosyalar([
      tel({ id: 'l', openedAt: an(12, 8), closedAt: an(12, 18) }),
      tel({ id: 'm', closeReason: 'MANUAL', closedAt: an(11, 18) }),
      tel({ id: 'b', closeReason: 'USER', closedAt: an(10, 18) }),
    ]).dosyalar;
    expect([dususMu(l), kapanisMi(l)]).toEqual([true, false]);
    expect([dususMu(m), kapanisMi(m)]).toEqual([false, true]);
    expect([dususMu(b), kapanisMi(b)]).toEqual([false, false]);
    expect(acikSure(l)).toBe(36000);
    expect(acikSure({ ...l, closedAt: null })).toBeNull();
  });

  it('atama anı: yedinci (en eskiden) düşüşün kapanışı; yedi yoksa yok', () => {
    expect(atamaAni(dosyalar(yediDusus().slice(0, 6)).dosyalar)).toBeNull();
    const dokuz = [...yediDusus(), tel({ id: 'f17', openedAt: an(17, 8), closedAt: an(17, 18) }), tel({ id: 'f18', openedAt: an(18, 8), closedAt: an(18, 18) })];
    expect(atamaAni(dosyalar(dokuz).dosyalar)!.toISOString()).toBe(an(16, 18));
    // MANUAL kapanış sayılmaz.
    const manuelle = [...yediDusus().slice(0, 6), tel({ id: 'm', closeReason: 'MANUAL', openedAt: an(17, 8), closedAt: an(17, 18) })];
    expect(atamaAni(dosyalar(manuelle).dosyalar)).toBeNull();
  });
});

// ── ③ Desen ──────────────────────────────────────────────────────────────

const turler = (k: ReturnType<typeof desenOku>) => (k.tur === 'read' ? k.desenler.map(d => d.tur) : k);

describe('desen kapısı (iOS readPattern)', () => {
  it('dosya kapısı ÖNCE: altı düşüş + uzun seri = needFiles(6); MANUAL dosya sayılmaz', () => {
    expect(desenOku(dosyalar(yediDusus().slice(0, 6)).dosyalar, 100)).toEqual({ tur: 'needFiles', have: 6 });
    const manuelle = [...yediDusus().slice(0, 6), tel({ id: 'm', closeReason: 'MANUAL' })];
    expect(desenOku(dosyalar(manuelle).dosyalar, 100)).toEqual({ tur: 'needFiles', have: 6 });
    expect(desenOku([], 0)).toEqual({ tur: 'needFiles', have: 0 });
  });

  it('gün kapısı: yedi dosya, altı günlük seri = needDays(6); negatif seri 0', () => {
    const ds = dosyalar(yediDusus()).dosyalar;
    expect(desenOku(ds, 6)).toEqual({ tur: 'needDays', have: 6 });
    expect(desenOku(ds, -3)).toEqual({ tur: 'needDays', have: 0 });
  });

  it('beş desen birden, iOS sırasıyla', () => {
    expect(turler(desenOku(dosyalar(zengin()).dosyalar, 7))).toEqual(['noLine', 'noTarget', 'heldTooLong', 'heavyHand', 'samePair']);
    const k = desenOku(dosyalar(zengin()).dosyalar, 7);
    expect(k.tur === 'read' && k.desenler[4]).toEqual({ tur: 'samePair', symbol: 'BTCUSDT' });
  });

  it('çoğunluk yedinin dördü: üç çizgisiz düşüş desen değildir, dört desendir', () => {
    const uc = yediDusus(i => ({ stopLossPrice: i < 4 ? '1' : null, takeProfitPrice: '1' }));
    expect(turler(desenOku(dosyalar(uc).dosyalar, 7))).not.toContain('noLine');
    const dort = yediDusus(i => ({ stopLossPrice: i < 3 ? '1' : null, takeProfitPrice: '1' }));
    expect(turler(desenOku(dosyalar(dort).dosyalar, 7))).toContain('noLine');
  });

  it('pencere en son YEDİ düşüştür: daha eski düşüş sayılmaz', () => {
    // 8 düşüş: en eskisi (gün 9) çizgisiz, son yedinin yalnız üçü çizgisiz → desen YOK.
    const sekiz = [
      tel({ id: 'f9', openedAt: an(9, 8), closedAt: an(9, 18), stopLossPrice: null, takeProfitPrice: '1' }),
      ...yediDusus(i => ({ stopLossPrice: i < 4 ? '1' : null, takeProfitPrice: '1' })),
    ];
    expect(turler(desenOku(dosyalar(sekiz).dosyalar, 7))).not.toContain('noLine');
  });

  it('kıyas kapanışı yoksa süre ve güç desenleri OKUNMAZ', () => {
    expect(turler(desenOku(dosyalar(yediDusus()).dosyalar, 7))).toEqual(['noLine', 'noTarget', 'samePair']);
  });

  it('eşitlik desen değildir (düşüş medyanı kapanışınkinden BÜYÜK olmalı)', () => {
    const esit = [...yediDusus(), tel({ id: 'c', closeReason: 'STOP_LOSS', leverage: 20, openedAt: an(17, 8), closedAt: an(17, 18) })];
    const t = turler(desenOku(dosyalar(esit).dosyalar, 7));
    expect(t).not.toContain('heldTooLong');
    expect(t).not.toContain('heavyHand');
  });

  it('aynı parite tek günde ise desen değildir (en az iki UTC günü)', () => {
    const tekGun = yediDusus(i => ({ symbol: 'SOLUSDT', openedAt: an(20, 1 + i), closedAt: an(20, 2 + i) }));
    expect(turler(desenOku(dosyalar(tekGun).dosyalar, 7))).not.toContain('samePair');
  });

  it('medyan ve çoğunluk yardımcıları', () => {
    expect(medyan([])).toBeNull();
    expect(medyan([3, 1, 2])).toBe(2);
    expect(medyan([4, 1, 3, 2])).toBe(2.5);
    const ds = dosyalar(yediDusus()).dosyalar;
    expect(cogunlukSembolu(ds, 4)).toBe('BTCUSDT');
    expect(cogunlukSembolu(ds, 5)).toBeNull();
    expect(gunAnahtari(new Date('2026-09-20T23:59:59.999Z'))).toBe('2026-09-20');
    expect(gunAnahtari(new Date('2026-09-21T01:00:00+03:00'))).toBe('2026-09-20');
  });

  it('desen anahtarı tabloda var (title · body · session)', () => {
    const hepsi: Desen[] = [{ tur: 'noLine' }, { tur: 'noTarget' }, { tur: 'heldTooLong' }, { tur: 'heavyHand' }, { tur: 'samePair', symbol: 'X' }];
    for (const d of hepsi) for (const s of ['title', 'body', 'session']) expect(dtVarMi(`${desenAnahtari(d)}.${s}`)).toBe(true);
  });
});

// ── ④ Seans ve mühür ─────────────────────────────────────────────────────

describe('seans ve mühür (iOS lesson)', () => {
  const ds = dosyalar(zengin()).dosyalar;
  const atama = atamaAni(ds)!;
  const ders = (d: Desen) => dersOku(d, atama, ds).durum;

  it('her desen kendi kuralıyla: ilk uyan pozisyonda alınır', () => {
    expect(ders({ tur: 'noLine' })).toEqual({ tur: 'taken', at: new Date(an(17, 9)), onAttempt: 1 });
    expect(ders({ tur: 'noTarget' })).toEqual({ tur: 'taken', at: new Date(an(18, 9)), onAttempt: 2 });
    expect(ders({ tur: 'samePair', symbol: 'BTCUSDT' })).toEqual({ tur: 'taken', at: new Date(an(17, 9)), onAttempt: 1 });
    // MANUAL erken kapanış da "early" sayılır.
    expect(ders({ tur: 'heldTooLong' })).toEqual({ tur: 'taken', at: new Date(an(17, 9)), onAttempt: 1 });
    // Üçlü aynı güç için iki pozisyon yetmez.
    expect(ders({ tur: 'heavyHand' })).toEqual({ tur: 'open', positionsSince: 2 });
  });

  it('atamadan ÖNCE ya da TAM atama anında açılan pozisyon seansa girmez', () => {
    const tam = dosya({ id: 'tam', closeReason: 'MANUAL', stopLine: '1', openedAt: atama, closedAt: new Date(atama.getTime() + 1000) });
    expect(dersOku({ tur: 'noLine' }, atama, [tam]).durum).toEqual({ tur: 'open', positionsSince: 0 });
  });

  it('LIQUIDATION ile kapanan pozisyon "held too long" seansını kapatmaz', () => {
    const sonra = [dosya({ id: 'l', openedAt: new Date(an(20, 8)), closedAt: new Date(an(20, 9)) })];
    expect(dersOku({ tur: 'heldTooLong' }, atama, sonra).durum).toEqual({ tur: 'open', positionsSince: 1 });
  });

  it('mühür geri alınamaz: sonraki pozisyonlar ilk uyanı değiştiremez; sıra openedAt', () => {
    const sonra = [
      dosya({ id: 'b', stopLine: null, openedAt: new Date(an(21, 8)), closedAt: new Date(an(21, 9)) }),
      dosya({ id: 'a', stopLine: '1', openedAt: new Date(an(20, 8)), closedAt: new Date(an(20, 9)) }),
    ];
    expect(dersOku({ tur: 'noLine' }, atama, sonra).durum).toEqual({ tur: 'taken', at: new Date(an(20, 9)), onAttempt: 1 });
  });

  it('üçlü aynı güç: üçüncünün AÇILIŞINDA; araya giren farklı güç zinciri bozar', () => {
    const p = (g: number, power: number) => dosya({ id: `${g}`, power, openedAt: new Date(an(g, 8)), closedAt: new Date(an(g, 9)) });
    expect(ucluAyniGuc([p(20, 5), p(21, 5), p(22, 7), p(23, 7), p(24, 7)])).toEqual({ tur: 'taken', at: new Date(an(24, 8)), onAttempt: 5 });
    expect(ucluAyniGuc([p(20, 5), p(21, 5), p(22, 7)])).toEqual({ tur: 'open', positionsSince: 3 });
    expect(ucluAyniGuc([])).toEqual({ tur: 'open', positionsSince: 0 });
  });
});

// ── ⑤ Zincir satırları ve ikinci geçiş (çağıranı yok — kural taşınır) ─────

describe('gün gruplama ve ikinci geçiş (iOS days / secondPass)', () => {
  const kosu = (id: string, iso: string, score: number, peakAps: number) => ({ id, scoredAt: new Date(iso), score, peakAps });
  it('UTC güne gruplar; yeni gün ve yeni zincir üstte; en iyi ve tepe', () => {
    const g = gunler([
      kosu('a', '2026-09-20T01:00:00Z', 40, 5.5),
      kosu('b', '2026-09-21T10:00:00Z', 12, 3),
      kosu('c', '2026-09-20T22:00:00Z', 55, 4.25),
    ]);
    expect(g.map(x => x.dayKey)).toEqual(['2026-09-21', '2026-09-20']);
    expect(g[1].runs.map(r => r.id)).toEqual(['c', 'a']);
    expect([g[1].chains, g[1].bestScore, g[1].peakAps]).toEqual([2, 55, 5.5]);
  });
  it('hedef sunucudan; yoksa ya da 0 ise bilinmiyor (uydurulmaz)', () => {
    const [gun] = gunler([kosu('a', '2026-09-20T01:00:00Z', 1, 1), kosu('b', '2026-09-20T02:00:00Z', 1, 1), kosu('c', '2026-09-20T03:00:00Z', 1, 1)]);
    expect(ikinciGecis(gun, null)).toEqual({ tur: 'targetUnknown', chains: 3 });
    expect(ikinciGecis(gun, 0)).toEqual({ tur: 'targetUnknown', chains: 3 });
    expect(ikinciGecis(gun, 5)).toEqual({ tur: 'notFinished', chains: 3, target: 5 });
    expect(ikinciGecis(gun, 2)).toEqual({ tur: 'finished', chains: 3, target: 2, extra: 1 });
  });
});

// ── ⑥ Android dürüstlük kapısı ───────────────────────────────────────────

describe('kapı görünümü (okunamayan şey "yok" diye basılmaz)', () => {
  const yedi = dosyalar(yediDusus()).dosyalar;
  const alti = yedi.slice(0, 6);
  it.each([
    ['pozisyon hatası her şeyden önce', undefined, 'p-hata', 10, undefined, { tur: 'hata', mesaj: 'p-hata' }],
    ['pozisyon okunuyor', undefined, undefined, 10, undefined, { tur: 'bekleniyor' }],
    ['yedi yoksa seri beklenmez', 'alti', undefined, undefined, 's-hata', { tur: 'kapi', kapi: { tur: 'needFiles', have: 6 } }],
    ['yedi var, seri hatası', 'yedi', undefined, undefined, 's-hata', { tur: 'hata', mesaj: 's-hata' }],
    ['yedi var, seri okunuyor', 'yedi', undefined, undefined, undefined, { tur: 'bekleniyor' }],
    ['yedi var, seri 3', 'yedi', undefined, 3, undefined, { tur: 'kapi', kapi: { tur: 'needDays', have: 3 } }],
  ] as const)('%s', (_ad, ds, dh, seri, sh, beklenen) => {
    const liste = ds === 'yedi' ? yedi : ds === 'alti' ? alti : undefined;
    expect(kapiGorunumu(liste, dh, seri, sh)).toEqual(beklenen);
  });
});

// ── ⑦ Tel sözleşmesi + servis ────────────────────────────────────────────

describe('tel sözleşmesi', () => {
  it('sunucu biçimini kabul eder (opsiyonel alanlar yok/null olabilir)', () => {
    expect(pozisyonTelMi(tel())).toBe(true);
    expect(pozisyonTelMi({ id: 'a', symbol: 'X', entryPrice: '1', openedAt: an(1) })).toBe(true);
    expect(pozisyonListesiMi([])).toBe(true);
    expect(pozisyonListesiMi([tel(), tel({ id: 'b' })])).toBe(true);
  });
  it.each([
    ['id sayı', { id: 1 }],
    ['fiyat sayı', { entryPrice: 60000 }],
    ['kapanış fiyatı sayı', { closePrice: 1.5 }],
    ['kesirli güç', { leverage: 2.5 }],
    ['açılış yok', { openedAt: undefined }],
    ['sebep sayı', { closeReason: 7 }],
  ])('biçimsiz satır reddedilir: %s', (_ad, o) => {
    expect(pozisyonTelMi(tel(o))).toBe(false);
    // iOS: tek satırın tipi bozuksa TÜM liste çözülemez.
    expect(pozisyonListesiMi([tel(), tel(o)])).toBe(false);
  });
  it('liste olmayan yanıt reddedilir', () => {
    expect(pozisyonListesiMi({ data: [] })).toBe(false);
    expect(pozisyonListesiMi(null)).toBe(false);
  });
  it('seri: tam sayı longestStreak', () => {
    expect(seriTelMi({ longestStreak: 7, currentStreak: 2 })).toBe(true);
    expect(seriTelMi({ longestStreak: '7' })).toBe(false);
    expect(seriTelMi({ longestStreak: 1.5 })).toBe(false);
    expect(seriTelMi({})).toBe(false);
    expect(seriTelMi([])).toBe(false);
  });
});

describe('servis okumaları', () => {
  beforeEach(() => mockGet.mockReset());
  it('kapanmış pozisyonlar iOS sorgusuyla: limit 20 · status==CLOSED · mode==MARKET', async () => {
    mockGet.mockResolvedValue({ data: [tel(), tel({ id: 'x', closedAt: null })] });
    const o = await kapaliPozisyonlariOku();
    expect(mockGet).toHaveBeenCalledWith('/active-intel', { params: { limit: 20, query: ['status==CLOSED', 'mode==MARKET'] } });
    expect(KAPALI_SAYFA).toBe(20);
    expect(o.veri?.dosyalar.length).toBe(1);
    expect(o.veri?.atlanan).toBe(1);
  });
  it('biçimsiz yanıt HATA, boş defter değil', async () => {
    mockGet.mockResolvedValue({ data: [{ id: 3 }] });
    const o = await kapaliPozisyonlariOku();
    expect(o.veri).toBeUndefined();
    expect(typeof o.hata).toBe('string');
  });
  it('seri /intel/progress', async () => {
    mockGet.mockResolvedValue({ data: { longestStreak: 12 } });
    expect(await seriOku()).toEqual({ veri: 12 });
    expect(mockGet).toHaveBeenCalledWith('/intel/progress');
  });
});

// ── ⑧ Ekran ──────────────────────────────────────────────────────────────

const metinler = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAllByType(Text).map(t => [t.props.children].flat().join(''));
const bul = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => typeof n.type === 'string' && n.props?.testID === id);
const idVar = (r: ReactTestRenderer.ReactTestRenderer, id: string) => bul(r, id).length > 0;
const satirlar = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll(n => n.props?.testID === 'kayit-dosya-satir' && !!n.props.onPress);

const yanit = (pozisyon: unknown, seri: unknown) => {
  mockGet.mockImplementation((yol: string) => {
    const v = yol === '/active-intel' ? pozisyon : seri;
    return v instanceof Error ? Promise.reject(v) : Promise.resolve(v);
  });
};

let renk: ReturnType<typeof useTema>['renk'];
const TemaOku = () => {
  renk = useTema().renk;
  return null;
};

/** Her testin ağacı sökülür: modül düzeyindeki depo sıfırlanınca eski ağaç act dışında güncellenmesin. */
const acik: ReactTestRenderer.ReactTestRenderer[] = [];
afterEach(() => act(() => acik.splice(0).forEach(a => a.unmount())));

const kur = async () => {
  act(() => acik.splice(0).forEach(a => a.unmount()));
  useKayitDeposu.getState().sifirla();
  useSeriDeposu.getState().sifirla();
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(
      <>
        <TemaOku />
        <KayitSalonuEkrani />
      </>,
    );
  });
  acik.push(r);
  return r;
};

describe('KayitSalonuEkrani', () => {
  beforeEach(() => mockGet.mockReset());

  it('iki ucu iOS sorgularıyla okur', async () => {
    yanit({ data: [] }, { data: { longestStreak: 0 } });
    await kur();
    expect(mockGet).toHaveBeenCalledWith('/active-intel', { params: { limit: 20, query: ['status==CLOSED', 'mode==MARKET'] } });
    expect(mockGet).toHaveBeenCalledWith('/intel/progress');
  });

  it('veri: başlık, düşüş dosyaları (yeni üstte), beş desen, mühürler altın, lore', async () => {
    yanit({ data: zengin() }, { data: { longestStreak: 9 } });
    const r = await kur();
    const m = metinler(r);
    expect(m).toContain(dt('recordhall.title'));
    expect(m).toContain(dt('recordhall.intro'));
    // Giriş cümlesi TEK kez (iOS: subtitle intro'nun ilk cümlesiydi, ikisi üst üste basılmaz).
    expect(m.filter(x => x === dt('recordhall.intro')).length).toBe(1);
    expect(m).toContain(dt('recordhall.file.header'));
    expect(m).toContain(dt('recordhall.file.pricePath'));
    expect(m).toContain(dt('recordhall.lore'));
    // Yalnız düşüşler dosyadır (MANUAL ve TAKE_PROFIT değil).
    expect(satirlar(r).length).toBe(7);
    expect(m).toContain(`${dt('recordhall.file.power')} 20x`); // KARAR 62 (c, f): sonda x, CH 1.3 tam kaldıraç aynen
    expect(m).toContain('Sep 16, 2026');
    expect(m.filter(x => x === dt('recordhall.file.none')).length).toBe(7);
    // Beş desen kartı + başlıkları.
    expect(bul(r, 'kayit-desen-karti').length).toBe(5);
    for (const k of ['noLine', 'noTarget', 'heldTooLong', 'heavyHand', 'samePair']) {
      expect(m).toContain(dt(`recordhall.pattern.${k}.title`));
      expect(m).toContain(dt(`recordhall.pattern.${k}.session`));
    }
    // Dört mühür alındı, biri açık ("2 POSITIONS SINCE").
    expect(bul(r, 'kayit-ders-alindi').length).toBe(4);
    expect(m).toContain(dtf('recordhall.lesson.takenOn', 1));
    expect(m).toContain(dtf('recordhall.lesson.takenOn', 2));
    expect(m).toContain(dtf('recordhall.lesson.open.since', 2));
    const [muhur] = bul(r, 'kayit-muhur-baslik');
    expect([muhur.props.style].flat(3)).toContainEqual({ color: renk.altinMetin });
    // Okunan sayfa: çözülemeyen satır yok → DEBUG satırı yok.
    expect(idVar(r, 'kayit-atlanan')).toBe(false);
  });

  it('dosya açılır/kapanır; aynı anda EN FAZLA BİR dosya açık; değerler tam basılır', async () => {
    yanit({ data: zengin() }, { data: { longestStreak: 9 } });
    const r = await kur();
    expect(idVar(r, 'kayit-dosya-govde')).toBe(false);
    act(() => satirlar(r)[0].props.onPress());
    expect(bul(r, 'kayit-dosya-govde').length).toBe(1);
    const m = metinler(r);
    for (const k of ['entry', 'liquidationLine', 'yourLine', 'yourTarget', 'closingTick', 'howItEnded']) {
      expect(m).toContain(dt(`recordhall.file.${k}`));
    }
    expect(m).toContain('60000.5');
    expect(m).toContain('54000');
    expect(m).toContain('53990.5');
    expect(m).toContain(dt('recordhall.file.ended.liquidation'));
    act(() => satirlar(r)[1].props.onPress());
    expect(bul(r, 'kayit-dosya-govde').length).toBe(1);
    act(() => satirlar(r)[1].props.onPress());
    expect(idVar(r, 'kayit-dosya-govde')).toBe(false);
    expect(satirlar(r)[0].props.accessibilityLabel).toBe(
      dtf('recordhall.a11y.file', 'BTCUSDT', 20, dt('recordhall.file.ended.liquidation')),
    );
  });

  it(`en fazla ${DOSYA_TAVANI} dosya çizilir`, async () => {
    const onUc = Array.from({ length: 13 }, (_, i) => tel({ id: `f${i}`, openedAt: an(i + 1, 8), closedAt: an(i + 1, 18) }));
    yanit({ data: onUc }, { data: { longestStreak: 9 } });
    const r = await kur();
    expect(satirlar(r).length).toBe(12);
  });

  it('boş: düşüş yok → "NO FALL YET" + "0 OF 7 FILES"; MANUAL dosya değildir', async () => {
    yanit({ data: ikiKapanis() }, { data: { longestStreak: 30 } });
    const r = await kur();
    expect(idVar(r, 'kayit-dosya-bos')).toBe(true);
    const m = metinler(r);
    expect(m).toContain(dt('recordhall.file.empty.title'));
    expect(m).toContain(dt('recordhall.pattern.empty.files.title'));
    expect(m).toContain(dtf('recordhall.pattern.empty.files.count', 0));
    expect(satirlar(r).length).toBe(0);
  });

  it('gün kapısı: yedi dosya, seri 3 → "3 OF 7 DAYS" (kilit demez, mesafe söyler)', async () => {
    yanit({ data: yediDusus() }, { data: { longestStreak: 3 } });
    const r = await kur();
    expect(idVar(r, 'kayit-kapi-gun')).toBe(true);
    expect(metinler(r)).toContain(dtf('recordhall.pattern.empty.days.count', 3));
    expect(idVar(r, 'kayit-desen-karti')).toBe(false);
  });

  it('desen yok: yedi dağınık dosya → "NO PATTERN IN THESE"', async () => {
    const dagnik = yediDusus(i => ({ symbol: `S${i}USDT`, stopLossPrice: '1', takeProfitPrice: '1' }));
    yanit({ data: dagnik }, { data: { longestStreak: 7 } });
    const r = await kur();
    expect(idVar(r, 'kayit-desen-yok')).toBe(true);
    expect(metinler(r)).toContain(dt('recordhall.pattern.none.title'));
  });

  it('pozisyon okuması düşer: iki bölüm de HATA söyler; "NO FALL YET" ve "0 OF 7" DENMEZ', async () => {
    yanit({ data: undefined, error: { status: 503, message: 'down' } }, { data: { longestStreak: 9 } });
    const r = await kur();
    expect(bul(r, 'kayit-dosya-hata').length).toBe(1);
    expect(bul(r, 'kayit-desen-hata').length).toBe(1);
    expect(metinler(r).filter(x => x === 'down').length).toBe(2);
    expect(idVar(r, 'kayit-dosya-bos')).toBe(false);
    expect(idVar(r, 'kayit-kapi-dosya')).toBe(false);
    const [h] = bul(r, 'kayit-dosya-hata');
    expect([h.props.style].flat(3)).toContainEqual({ color: renk.zarar });
    // Sabit metinler okumaya bağlı değil.
    expect(metinler(r)).toContain(dt('recordhall.lore'));
  });

  it('seri okuması düşer: dosyalar YAŞAR, desen bölümü hata söyler ("0 OF 7 DAYS" denmez)', async () => {
    yanit({ data: yediDusus() }, new Error('ağ yok'));
    const r = await kur();
    expect(satirlar(r).length).toBe(7);
    expect(idVar(r, 'kayit-desen-hata')).toBe(true);
    expect(idVar(r, 'kayit-kapi-gun')).toBe(false);
    expect(metinler(r)).toContain('ağ yok');
  });

  it('seri düşse de yedi dosya yoksa dosya mesafesi söylenir', async () => {
    yanit({ data: yediDusus().slice(0, 2) }, new Error('ağ yok'));
    const r = await kur();
    expect(idVar(r, 'kayit-desen-hata')).toBe(false);
    expect(metinler(r)).toContain(dtf('recordhall.pattern.empty.files.count', 2));
  });

  it('çözülemeyen satır geliştirme koşusunda SAYILIR (iOS #if DEBUG)', async () => {
    yanit({ data: [...yediDusus(), tel({ id: 'kotu', openedAt: 'dün' })] }, { data: { longestStreak: 9 } });
    const r = await kur();
    expect(metinler(r)).toContain('DEBUG · 1 satır çözülemedi');
  });

  it('hiçbir hâlde ham anahtar basılmaz', async () => {
    for (const [p, s] of [
      [{ data: zengin() }, { data: { longestStreak: 9 } }],
      [{ data: yediDusus() }, { data: { longestStreak: 2 } }],
      [{ data: [] }, { data: { longestStreak: 0 } }],
      [{ data: undefined, error: { message: 'x' } }, new Error('y')],
    ] as const) {
      yanit(p, s);
      const r = await kur();
      act(() => satirlar(r)[0]?.props.onPress());
      expect(metinler(r).filter(x => /^recordhall\.[a-z]/.test(x))).toEqual([]);
    }
  });

  it('geri tuşu yığından çıkar', async () => {
    yanit({ data: [] }, { data: { longestStreak: 0 } });
    const r = await kur();
    act(() => r.root.find(n => n.props?.testID === 'sk-defter-recordhall-geri' && !!n.props.onPress).props.onPress());
    expect(mockGeri).toHaveBeenCalled();
  });
});
