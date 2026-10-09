/**
 * BOARDS kökü — render (Blok 110; iOS tur 18 `SKKulvarTahtasi` + tur 19
 * `SKKesimKayitlari` · `SKBoardsKoku`). Sunucu ikiziyle gerçek bileşen ağacı:
 * kök kapısı, satır + sunucunun ödülü, ilk 100 dışındaki satırın, katılma
 * ipucu, istek atmayan seçim, WINNER RECORDS koşulu, kesim kartı, TR, hata-durur.
 */
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { SkBoardsKoku } from '../SkBoardsKoku';
import type { KesimHali, KokDurumu, TahtaHali } from '../servis';
import type { KesimKaydi, KulvarTahtasi, TahtaSatiri } from '../tipler';

const mockDil = { language: 'en' };
jest.mock('i18next', () => ({
  get language() {
    return mockDil.language;
  },
  t: (k: string) => k,
}));
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn() }),
}));

const mockTahtaOku = jest.fn<Promise<TahtaHali>, [string | undefined]>();
const mockKesimOku = jest.fn<Promise<KesimHali>, []>();
const mockKapi = jest.fn<Promise<KokDurumu>, []>();
jest.mock('../servis', () => ({
  ...jest.requireActual('../servis'),
  tahtaOku: (lane?: string) => mockTahtaOku(lane),
  kesimGecmisiOku: () => mockKesimOku(),
  kokKapisiOku: () => mockKapi(),
}));

const satir = (rank: number, ek: Partial<TahtaSatiri> = {}): TahtaSatiri => ({
  rank,
  userId: `u${rank}`,
  handle: `oyuncu${rank}`,
  score: 5 - rank,
  you: false,
  reward: { key: 0, h2o: 2.5, gold: 1.25 },
  ...ek,
});
const tahta = (ek: Partial<KulvarTahtasi> = {}): TahtaHali => ({
  tur: 'tahta',
  veri: {
    lane: 'tradeAvg',
    lanes: ['tradeAvg', 'play'],
    cutoffAt: new Date(Date.now() + 3_600_000).toISOString(),
    frozen: false,
    players: 2,
    rows: [satir(1, { reward: { key: 12048190000, h2o: 0, gold: 0 } }), satir(2, { reward: { key: 0, h2o: 0, gold: 0 } })],
    ...ek,
  },
});
const kayit = (ek: Partial<KesimKaydi> = {}): KesimKaydi => ({
  windowStart: '2026-10-07T00:00:00.000Z',
  cutoffAt: '2026-10-08T00:00:00.000Z',
  lines: [{ lane: 'weeklyAccount', label: 'Weekly · account %', rank: 3 }],
  totalKeyUnits: '12048000000',
  h2o: 24.1,
  goldPaid: 12,
  ...ek,
});

let son: ReactTestRenderer.ReactTestRenderer | undefined;
beforeEach(() => {
  mockTahtaOku.mockReset();
  mockKesimOku.mockReset();
  mockKapi.mockReset();
  mockKapi.mockResolvedValue('acik');
  mockTahtaOku.mockResolvedValue(tahta());
  mockKesimOku.mockResolvedValue({ tur: 'kayitlar', kayitlar: [kayit()] });
});
afterEach(() => {
  act(() => son?.unmount());
  son = undefined;
  mockDil.language = 'en';
  jest.useRealTimers();
});

const bekle = async () => {
  await act(async () => {
    await new Promise(res => setImmediate(res));
  });
};
const ciz = async () => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(<SkBoardsKoku />);
  });
  await bekle();
  await bekle();
  son = r;
  return r;
};
const bul = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => n.props.testID === id && typeof n.type === 'string');
const var_ = (r: ReactTestRenderer.ReactTestRenderer, id: string) => bul(r, id).length > 0;
const metin = (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  const n = bul(r, id)[0];
  const topla = (x: unknown): string =>
    typeof x === 'string' || typeof x === 'number' ? String(x) : Array.isArray(x) ? x.map(topla).join('') : '';
  return n ? topla(n.props.children) : undefined;
};
const bas = async (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  const n = bul(r, id)[0];
  expect(n).toBeDefined();
  await act(async () => {
    n.props.onClick ? n.props.onClick() : n.props.onPress?.();
  });
  await bekle();
};

describe('kök kapısı (`GET /sk/boards/me`)', () => {
  it('kapalı → iskelet tek satır; tablo ve kayıt istenmez', async () => {
    mockKapi.mockResolvedValue('kapali');
    const r = await ciz();
    expect(metin(r, 'sk-boards-durum')).toBe('NOT OPEN ON THIS SERVER');
    expect(mockTahtaOku).not.toHaveBeenCalled();
    expect(mockKesimOku).not.toHaveBeenCalled();
  });

  it('OFFLINE → iskelet; TR başlık çekmecenin kendi adı', async () => {
    mockDil.language = 'tr';
    mockKapi.mockResolvedValue('offline');
    const r = await ciz();
    expect(metin(r, 'sk-boards-durum')).toBe('ÇEVRİMDIŞI · BAĞLI DEĞİL');
    expect(metin(r, 'sk-boards-baslik')).toBe('TABLOLAR');
  });
});

describe('kulvar tablosu (`GET /sk/boards`)', () => {
  it('ilk açılış sunucunun kulvarı; satır + ödül yalnız `reward`tan; sıfır ödülde hücre yok', async () => {
    const r = await ciz();
    expect(mockTahtaOku).toHaveBeenCalledWith(undefined);
    expect(metin(r, 'sk-tahta-sirada')).toBe('2 RANKED');
    expect(metin(r, 'sk-tahta-ad-1')).toBe('oyuncu1');
    expect(metin(r, 'sk-tahta-deger-1')).toBe('+4.00%');
    expect(metin(r, 'sk-tahta-odul-1')).toBe('120.4819 KEYS');
    expect(var_(r, 'sk-tahta-odul-2')).toBe(false);
    expect(var_(r, 'sk-tahta-tac')).toBe(true);
    expect(metin(r, 'sk-tahta-kesim')).toMatch(/^cutoff in$/);
    // Dönem çipleri yalnız iki Craft kulvarında (sunucu tradeAvg seçti).
    expect(var_(r, 'sk-tahta-donem-haftalik')).toBe(true);
  });

  it('ilk 100 dışındaki oyuncu satırı altta; `me` varken katılma ipucu yok', async () => {
    mockTahtaOku.mockResolvedValue(tahta({ me: satir(140, { you: true, handle: 'ben' }) }));
    const r = await ciz();
    expect(metin(r, 'sk-tahta-ad-140')).toBe('ben');
    expect(var_(r, 'sk-tahta-katil')).toBe(false);
  });

  it('sırada değilsen katılma ipucu; boş tabloda BOŞ satırı', async () => {
    mockTahtaOku.mockResolvedValue(tahta({ rows: [], players: 0 }));
    const r = await ciz();
    expect(metin(r, 'sk-tahta-bos')).toBe('EMPTY · NO ENTRIES YET');
    expect(metin(r, 'sk-tahta-katil')).toBe('Close a Ranked trade to appear here.');
    expect(var_(r, 'sk-tahta-sirada')).toBe(false);
  });

  it('Volume çipi: sunucu tablo tutmuyor → İSTEK YOK, tek satır', async () => {
    const r = await ciz();
    mockTahtaOku.mockClear();
    await bas(r, 'sk-tahta-cip-volume');
    expect(mockTahtaOku).not.toHaveBeenCalled();
    expect(metin(r, 'sk-tahta-durum')).toBe('THE SERVER KEEPS NO BOARD FOR THIS LANE');
    expect(var_(r, 'sk-tahta-donem-haftalik')).toBe(false);
  });

  it('dönem çipi sunucu kulvarını seçer (Account · WEEKLY → weeklyAccount); ALL TIME istek atmaz', async () => {
    const r = await ciz();
    await bas(r, 'sk-tahta-cip-account');
    await bas(r, 'sk-tahta-donem-haftalik');
    expect(mockTahtaOku).toHaveBeenLastCalledWith('weeklyAccount');
    mockTahtaOku.mockClear();
    await bas(r, 'sk-tahta-donem-tumZamanlar');
    expect(mockTahtaOku).not.toHaveBeenCalled();
    expect(metin(r, 'sk-tahta-durum')).toBe('THE SERVER KEEPS NO BOARD FOR THIS LANE');
  });

  it('kurulmamış kulvar ve okunamayan cevap dürüst satır', async () => {
    mockTahtaOku.mockResolvedValue({ tur: 'kurulmamis' });
    const r = await ciz();
    expect(metin(r, 'sk-tahta-durum')).toBe("THIS LANE ISN'T RUNNING ON THIS SERVER");
  });
});

describe('WINNER RECORDS satırı + kesim kartı (`GET /sk/cutoff/history`)', () => {
  it('son kayıt VAR ve kulvar Craft → satır ⓘ ile; kart üç toplam + en iyi sıra + son kayıtlar', async () => {
    const r = await ciz();
    expect(metin(r, 'sk-tahta-kayitlar')).toBe('· WINNER RECORDS OPEN AFTER EACH CUTOFF');
    expect(metin(r, 'sk-kesim-baslik')).toBe('CUTOFF REWARDS');
    expect(metin(r, 'sk-kesim-toplam-keys')).toBe('120.4800 KEYS');
    expect(metin(r, 'sk-kesim-toplam-h2o')).toBe('24.10 H2O');
    expect(metin(r, 'sk-kesim-toplam-gold')).toBe('12 gold');
    expect(metin(r, 'sk-kesim-enIyi')).toBe('#3 · Weekly · account %');
    expect(metin(r, 'sk-kesim-gun-0')).toBe('2026-10-08');
    expect(metin(r, 'sk-kesim-satir-0')).toBe('+120.4800 KEYS · +24.10 H2O · +12 gold');
  });

  it('Fun kulvarında WINNER RECORDS satırı YOK; kayıt yoksa da YOK', async () => {
    mockTahtaOku.mockResolvedValue(tahta({ lane: 'play' }));
    const r = await ciz();
    expect(var_(r, 'sk-tahta-kayitlar')).toBe(false);
    act(() => r.unmount());
    son = undefined;
    mockTahtaOku.mockResolvedValue(tahta());
    mockKesimOku.mockResolvedValue({ tur: 'kayitlar', kayitlar: [] });
    const r2 = await ciz();
    expect(var_(r2, 'sk-tahta-kayitlar')).toBe(false);
    expect(metin(r2, 'sk-kesim-enIyi')).toBe('no cutoff yet');
  });

  it('kart en çok 6 kayıt çizer', async () => {
    mockKesimOku.mockResolvedValue({
      tur: 'kayitlar',
      kayitlar: Array.from({ length: 8 }, (_, i) => kayit({ windowStart: `2026-10-0${i + 1}T00:00:00.000Z` })),
    });
    const r = await ciz();
    expect(var_(r, 'sk-kesim-satir-5')).toBe(true);
    expect(var_(r, 'sk-kesim-satir-6')).toBe(false);
  });

  it('TR: başlık, toplamlar, satır kaydın sayılarından', async () => {
    mockDil.language = 'tr';
    const r = await ciz();
    expect(metin(r, 'sk-tahta-sirada')).toBe('2 SIRALANDI');
    expect(metin(r, 'sk-tahta-kayitlar')).toBe('· KAZANAN KAYITLARI HER KESİMDEN SONRA AÇILIR');
    expect(metin(r, 'sk-kesim-baslik')).toBe('KESİM ÖDÜLLERİ');
    expect(metin(r, 'sk-kesim-toplam-keys')).toBe('120,4800 KEYS');
    expect(metin(r, 'sk-kesim-enIyi')).toBe('#3 · Haftalık · hesap %');
    expect(metin(r, 'sk-kesim-satir-0')).toBe('+120,4800 KEYS · +24,10 H2O · +12 gold');
  });

  it('kayıt bayrağı kapalıysa kart tek satır KAPALI', async () => {
    mockKesimOku.mockResolvedValue({ tur: 'kapali' });
    const r = await ciz();
    expect(metin(r, 'sk-kesim-durum')).toBe('NOT OPEN ON THIS SERVER');
  });
});

describe('yenileme 60 sn, hata-durur', () => {
  it('tablo geldikçe 60 sn\'de bir; gelmezse döngü biter', async () => {
    jest.useFakeTimers({ doNotFake: ['setImmediate'] });
    mockTahtaOku.mockResolvedValueOnce(tahta()).mockResolvedValueOnce({ tur: 'offline' }).mockResolvedValue(tahta());
    mockKesimOku.mockResolvedValueOnce({ tur: 'kayitlar', kayitlar: [] }).mockResolvedValue({ tur: 'offline' });
    await ciz();
    expect(mockTahtaOku).toHaveBeenCalledTimes(1);
    expect(mockKesimOku).toHaveBeenCalledTimes(1);
    await act(async () => {
      jest.advanceTimersByTime(60_000);
    });
    await bekle();
    expect(mockTahtaOku).toHaveBeenCalledTimes(2);
    expect(mockKesimOku).toHaveBeenCalledTimes(2);
    await act(async () => {
      jest.advanceTimersByTime(180_000);
    });
    await bekle();
    expect(mockTahtaOku).toHaveBeenCalledTimes(2);
    expect(mockKesimOku).toHaveBeenCalledTimes(2);
  });
});
