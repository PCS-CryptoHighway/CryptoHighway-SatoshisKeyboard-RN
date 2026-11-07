/**
 * BOARDS kulvar tablosu ve metinleri (Blok 110) — iOS `SKTahtaKulvari` ·
 * `SKTahtaOdulu` · `SKKesimMetni` · `SKKesimOzeti` birebir; EN + TR.
 */
import {
  KULVARLAR,
  kesimGunu,
  kesimHalMetni,
  kokDurumMetni,
  kesimKulvarAdi,
  kesimOzeti,
  kesimSatiri,
  katilmaIpucu,
  kulvarEtiketi,
  kulvarCozumu,
  kulvarDegeri,
  kulvarDonemli,
  kulvarGrubu,
  kulvarYonu,
  odulMetni,
  sayacMetni,
  siradaMetni,
  sunucuKulvari,
  tahtaHalMetni,
  DONEMLER,
} from '../kulvar';
import type { KesimKaydi } from '../tipler';

const mockDil = { language: 'en' };
jest.mock('i18next', () => ({
  get language() {
    return mockDil.language;
  },
  t: (k: string) => k,
}));

const kayit = (keyUnits: string, h2o: number, goldPaid: number, lines: KesimKaydi['lines'] = []): KesimKaydi => ({
  windowStart: '2026-10-07T00:00:00.000Z',
  cutoffAt: '2026-10-08T00:00:00.000Z',
  lines,
  totalKeyUnits: keyUnits,
  h2o,
  goldPaid,
});

afterEach(() => {
  mockDil.language = 'en';
});

describe('kulvar · grup · dönem (web `Leaderboards.tsx` LANES · iOS `SKTahtaKulvari`)', () => {
  it('sıra ve gruplar iOS `allCases` ile aynı', () => {
    expect(KULVARLAR).toEqual(['tradeAvg', 'account', 'team', 'play', 'arcade', 'manip', 'lfa', 'mergeFall', 'arena', 'volume', 'winRate']);
    expect(KULVARLAR.filter(k => kulvarGrubu(k) === 'ranked')).toEqual(['tradeAvg', 'account', 'team']);
    expect(KULVARLAR.filter(k => kulvarGrubu(k) === 'odulsuz')).toEqual(['volume', 'winRate']);
    expect(KULVARLAR.filter(kulvarDonemli)).toEqual(['tradeAvg', 'account']);
    expect(DONEMLER).toEqual(['gunluk', 'haftalik', 'aylik', 'tumZamanlar']);
  });

  it('sunucu kulvarı: iki Craft kulvarı dönemli; Volume · Win rate · ALL TIME → istek YOK (null)', () => {
    expect(DONEMLER.map(d => sunucuKulvari('tradeAvg', d))).toEqual(['tradeAvg', 'weeklyTradeAvg', 'monthlyTradeAvg', null]);
    expect(DONEMLER.map(d => sunucuKulvari('account', d))).toEqual(['account', 'weeklyAccount', 'monthlyAccount', null]);
    expect(DONEMLER.map(d => sunucuKulvari('volume', d))).toEqual([null, null, null, null]);
    expect(DONEMLER.map(d => sunucuKulvari('winRate', d))).toEqual([null, null, null, null]);
    expect(sunucuKulvari('arena', 'aylik')).toBe('arena');
  });

  it('sunucunun seçtiği kulvar → çip', () => {
    expect(kulvarCozumu('weeklyAccount')).toEqual({ kulvar: 'account', donem: 'haftalik' });
    expect(kulvarCozumu('play')).toEqual({ kulvar: 'play', donem: 'gunluk' });
    expect(kulvarCozumu('yok')).toBeNull();
  });

  it('katılma ipucu yalnız satırı olan kulvarda (team · volume · winRate yok)', () => {
    expect(katilmaIpucu('tradeAvg')).toBe('Close a Ranked trade to appear here.');
    expect(katilmaIpucu('team')).toBeNull();
    mockDil.language = 'tr';
    expect(katilmaIpucu('play')).toBe("Burada görünmek için Fun'da işlem yap.");
  });

  it('Fun kulvarının adı (Server Blok 127, DENETIM A #7): TR "Kripto piyasası" (kesimKayit kardeşi), EN değişmedi', () => {
    mockDil.language = 'tr';
    expect(kulvarEtiketi('play')).toBe('Kripto piyasası');
    mockDil.language = 'en';
    expect(kulvarEtiketi('play')).toBe('Cryptomarket');
  });
});

describe('değer ve yön (iOS `deger` · `renk`)', () => {
  it('EN', () => {
    expect(kulvarDegeri('arcade', 12.5, 'en')).toBe('+$12.50');
    expect(kulvarDegeri('arcade', -3, 'en')).toBe('-$3.00');
    expect(kulvarDegeri('arcade', 0.004, 'en')).toBe('$0.00');
    expect(kulvarDegeri('volume', 1234.5, 'en')).toBe('$1,234.50');
    expect(kulvarDegeri('lfa', 1234, 'en')).toBe('1,234 pts');
    // RN Blok 179 ← iOS 178/185 `AppLocale.plural("sk.boards.puan", metin, Int(v.rounded()))`: tekil "pt".
    expect(kulvarDegeri('arena', 1, 'en')).toBe('1 pt');
    expect(kulvarDegeri('lfa', 0.6, 'en')).toBe('1 pt');
    expect(kulvarDegeri('lfa', 0, 'en')).toBe('0 pts');
    expect(kulvarDegeri('lfa', 1.5, 'en')).toBe('2 pts');
    expect(kulvarDegeri('tradeAvg', 5.2, 'en')).toBe('+5.20%');
  });

  it('TR', () => {
    mockDil.language = 'tr';
    expect(kulvarDegeri('arcade', 12.5, 'tr')).toBe('+$12,50');
    expect(kulvarDegeri('volume', 1234.5, 'tr')).toBe('$1.234,50');
    expect(kulvarDegeri('mergeFall', 1234, 'tr')).toBe('1.234 puan');
    expect(kulvarDegeri('arena', 1, 'tr')).toBe('1 puan'); // TR one = other
    expect(kulvarDegeri('account', -1.2, 'tr')).toBe('-%1,20');
  });

  it('yön yuvarlanmış değerden; puan ve hacim yönsüz', () => {
    expect(kulvarYonu('arcade', 0.004)).toBe(0);
    expect(kulvarYonu('arcade', -0.01)).toBe(-1);
    expect(kulvarYonu('tradeAvg', 0.006)).toBe(1);
    expect(kulvarYonu('lfa', 99)).toBeNull();
    expect(kulvarYonu('volume', 99)).toBeNull();
  });
});

describe('ödül hücresi YALNIZ sunucunun `reward`ı (iOS `SKTahtaOdulu.metin`)', () => {
  it('KEYS kulvarı 4 hane (KARAR 52 i / 79 a)', () => {
    expect(odulMetni({ key: 12048190000, h2o: 0, gold: 0 }, 'en')).toBe('120.4819 KEYS');
    expect(odulMetni({ key: 12048190000, h2o: 0, gold: 0 }, 'tr')).toBe('120,4819 KEYS');
  });

  it('Fun kulvarı H2O · gold iki hane; ikisi 0 ya da ödül yoksa hücre YOK', () => {
    expect(odulMetni({ key: 0, h2o: 2.5, gold: 1.25 }, 'en')).toBe('2.50 H2O · 1.25 gold');
    expect(odulMetni({ key: 0, h2o: 2.5, gold: 0 }, 'en')).toBe('2.50 H2O · 0.00 gold');
    mockDil.language = 'tr';
    expect(odulMetni({ key: 0, h2o: 2.5, gold: 1.25 }, 'tr')).toBe('2,50 H2O · 1,25 gold');
    expect(odulMetni({ key: 0, h2o: 0, gold: 0 }, 'tr')).toBeNull();
    expect(odulMetni(undefined, 'tr')).toBeNull();
  });
});

describe('kesim kaydı satırı — `summary` DEĞİL, kaydın sayılarından seçili dille', () => {
  it('EN + TR', () => {
    expect(kesimSatiri(kayit('12048000000', 24.1, 12), 'en')).toBe('+120.4800 KEYS · +24.10 H2O · +12 gold');
    mockDil.language = 'tr';
    expect(kesimSatiri(kayit('12048000000', 24.1, 12), 'tr')).toBe('+120,4800 KEYS · +24,10 H2O · +12 gold');
    expect(kesimSatiri(kayit('0', 0, 0), 'tr')).toBe("Bu kez ödüllü bir ilk 100'de sıran yok.");
  });

  it('yalnız sıfır olmayan parçalar', () => {
    expect(kesimSatiri(kayit('0', 3, 0), 'en')).toBe('+3.00 H2O');
    expect(kesimSatiri(kayit('0', 0, 0), 'en')).toBe('No rank in a paid top 100 this time.');
  });

  it('özet: üç toplam + en iyi sıra (sırası olan satırlar içinde en küçük)', () => {
    const o = kesimOzeti([
      kayit('100000000', 1.5, 2, [{ lane: 'play', label: 'Fun', rank: 7 }, { lane: 'arcade', label: 'Fun · Arcade' }]),
      kayit('50000000', 0.25, 0, [{ lane: 'weeklyAccount', label: 'Weekly', rank: 3 }]),
    ]);
    expect(o).toEqual({ keyUnits: 150000000, h2o: 1.75, gold: 2, enIyi: { lane: 'weeklyAccount', label: 'Weekly', rank: 3 } });
    expect(kesimOzeti([]).enIyi).toBeUndefined();
  });

  it('kulvar adı 13 sabit anahtardan; bilinmeyen kimlik → sunucunun `label`ı', () => {
    expect(kesimKulvarAdi({ lane: 'weeklyAccount', label: 'x' })).toBe('Weekly · account %');
    mockDil.language = 'tr';
    expect(kesimKulvarAdi({ lane: 'monthlyTradeAvg', label: 'x' })).toBe('Aylık · işlem PnL ortalaması');
    expect(kesimKulvarAdi({ lane: 'yeniKulvar', label: 'New lane' })).toBe('New lane');
  });

  it('kesim günü UTC `YYYY-MM-DD`', () => {
    expect(kesimGunu('2026-10-08T00:00:00.000Z')).toBe('2026-10-08');
  });
});

describe('hâl ve sayaç metinleri', () => {
  it('TR hâller (KARAR 59 n/o: board = tablo)', () => {
    mockDil.language = 'tr';
    expect(tahtaHalMetni({ tur: 'kurulmamis' })).toBe('BU KULVAR BU SUNUCUDA ÇALIŞMIYOR');
    expect(tahtaHalMetni({ tur: 'tahtaYok' })).toBe('SUNUCU BU KULVAR İÇİN TABLO TUTMUYOR');
    expect(tahtaHalMetni({ tur: 'okunamadi' })).toBe('SUNUCUNUN CEVABI OKUNAMADI');
    expect(tahtaHalMetni({ tur: 'offline' })).toBe('ÇEVRİMDIŞI · BAĞLI DEĞİL');
    expect(tahtaHalMetni({ tur: 'kapali' })).toBe('BU SUNUCUDA AÇIK DEĞİL');
    expect(kesimHalMetni({ tur: 'soruluyor' })).toBe('BAĞLANIYOR…');
    expect(kesimHalMetni({ tur: 'kayitlar', kayitlar: [] })).toBeNull();
    // X47 (iOS `SKM3KokDurumu.hesap / .istekReddi / .sinirli`): onaylı baytlar, piyasa X45 ile aynı.
    expect(tahtaHalMetni({ tur: 'hesap' })).toBe('Önce hesabını Apple ya da Google ile bağla.');
    expect(tahtaHalMetni({ tur: 'istekReddi' })).toBe('İSTEK KABUL EDİLMEDİ');
    expect(tahtaHalMetni({ tur: 'sinirli' })).toBe('ÇOK FAZLA İSTEK · BİR DAKİKA BEKLE');
    expect(kesimHalMetni({ tur: 'hesap' })).toBe(tahtaHalMetni({ tur: 'hesap' }));
    expect(kokDurumMetni('sinirli')).toBe('ÇOK FAZLA İSTEK · BİR DAKİKA BEKLE');
    expect(kokDurumMetni('hesap')).not.toBe(kokDurumMetni('offline'));
    // Server Blok 127 (da66ca27, DENETIM A #20): "{{p1}} SIRALANDI"; sayı RN hane biçimleyicisiyle (TR nokta binlik).
    expect(siradaMetni(1234, 'tr')).toBe('1.234 SIRALANDI');
    expect(siradaMetni(1, 'tr')).toBe('1 SIRALANDI');
    expect(siradaMetni(1234567, 'tr')).toBe('1.234.567 SIRALANDI');
    mockDil.language = 'en';
    expect(siradaMetni(1234, 'en')).toBe('1,234 RANKED');
  });

  it('kesime sayaç (iOS `Text(timerInterval:)`): saat varsa H:MM:SS, yoksa M:SS', () => {
    expect(sayacMetni(3723000)).toBe('1:02:03');
    expect(sayacMetni(59000)).toBe('0:59');
    expect(sayacMetni(-5)).toBe('0:00');
  });
});
