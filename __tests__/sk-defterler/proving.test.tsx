/**
 * A-17 · THE PROVING (`honestPart`) + defterlerin ortak katmanı.
 * Ölçülen: iOS `String(format:)` eşi, `TrueScale` eşi (dize, floor), okuma zarfı,
 * 60 sn kapısı, tel sözleşmesi, düşüş köprüsü (kapsam çekirdeğin), merdiven
 * cümlesi sunucudan, ekranın üç hâli (veri · boş · hata) ve iki yarının
 * birbirinden bağımsız düşmesi.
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
import { iosBicim, dt, dtf } from '../../src/sk/ekranlar/defterler/ortak/metin';
import { kesinMiktar, kesinPara, gunYazisi } from '../../src/sk/ekranlar/defterler/ortak/bicim';
import { oku, nesneMi } from '../../src/sk/ekranlar/defterler/ortak/okuma';
import { defterDeposu } from '../../src/sk/ekranlar/defterler/ortak/depo';
import {
  dususSatirlari,
  ilandanMesafe,
  provingCoz,
  provingTelMi,
  sonucOku,
  useDususDeposu,
  useProvingDeposu,
  type ProvingOkumasiTel,
} from '../../src/sk/ekranlar/defterler/proving/proving.servis';
import { ProvingEkrani, kademeCumlesi, oranYazisi } from '../../src/sk/ekranlar/defterler/proving/ProvingEkrani';
import en from '../../src/sk/ekranlar/defterler/dil/en.json';
import { useTema } from '../../src/sk/tema';

// ── Ortak: metin ─────────────────────────────────────────────────────────

describe('iosBicim (iOS String(format:))', () => {
  it('konumlu, konumsuz, %% ve %.2f', () => {
    expect(iosBicim('%1$d · %2$@ · %%', [7, 'x'])).toBe('7 · x · %');
    expect(iosBicim('%2$d önce %1$d', [1, 2])).toBe('2 önce 1');
    expect(iosBicim('%@ ve %@', ['a', 'b'])).toBe('a ve b');
    expect(iosBicim('%.2f%%', [3.14159])).toBe('3.14%');
    expect(iosBicim('%d', [7.9])).toBe('7');
    // Eksik argüman uydurulmaz: belirteç olduğu gibi kalır.
    expect(iosBicim('%1$d %2$d', [1])).toBe('1 %2$d');
  });

  it('iOS kalıbı "%%%2$d" (TR yüzde öneki)', () => {
    expect(iosBicim('gösterilen %%%2$d', ['t', 25])).toBe('gösterilen %25');
  });

  it('dt yedek sırası: dil → EN → anahtar', () => {
    expect(dt('proving.title')).toBe((en as Record<string, string>)['proving.title']);
    expect(dt('yok.boyle.anahtar')).toBe('yok.boyle.anahtar');
  });
});

// ── Ortak: biçim ─────────────────────────────────────────────────────────

describe('kesinPara / kesinMiktar (iOS TrueScale, floor, Double yok)', () => {
  it.each([
    ['12.340000000000002', '12.34'],
    ['1234567.899', '1,234,567.89'],
    ['0', '0.00'],
    ['5', '5.00'],
    ['-1.005', '-1.01'],
    ['-0.001', '-0.01'],
    ['-0.00', '0.00'],
    ['4067990958340273.7', '4,067,990,958,340,273.70'],
    ['1e-7', '0.00'],
    ['1.5e3', '1,500.00'],
    ['abc', '0.00'],
    ['', '0.00'],
  ])('kesinPara(%s) = %s', (ham, beklenen) => {
    expect(kesinPara(ham, 'en')).toBe(beklenen);
  });
  it('TR: aynı rakam, TR ayraç (KARAR 52 i)', () => {
    expect(kesinPara('1234567.899', 'tr')).toBe('1.234.567,89');
    expect(kesinPara('-0.001', 'tr')).toBe('-0,01');
    expect(kesinPara(null, 'tr')).toBe('0,00');
    expect(kesinMiktar('1240.509', 'tr')).toBe('1.240,5');
  });
  it('null/undefined → 0.00', () => {
    expect(kesinPara(null, 'en')).toBe('0.00');
    expect(kesinPara(undefined, 'en')).toBe('0.00');
  });
  it.each([
    ['5200', '5,200'],
    ['1240.5', '1,240.5'],
    ['1240.509', '1,240.5'],
    ['x12', 'x12'],
  ])('kesinMiktar(%s) = %s', (ham, beklenen) => {
    expect(kesinMiktar(ham, 'en')).toBe(beklenen);
  });
  it('gunYazisi EN orta stil', () => {
    expect(gunYazisi(new Date('2026-10-01T12:00:00Z'))).toBe('Oct 1, 2026');
  });
});

// ── Ortak: okuma zarfı + depo ────────────────────────────────────────────

describe('okuma zarfı', () => {
  it('veri · HTTP hatası · fırlayan istek · biçimsiz yanıt — dördü ayrı', async () => {
    expect(await oku(Promise.resolve({ data: { a: 1 } }), nesneMi)).toEqual({ veri: { a: 1 } });
    const h = await oku(Promise.resolve({ data: undefined, error: { status: 500, message: 'boom' } }), nesneMi);
    expect(h.hata).toBe('boom');
    const f = await oku(Promise.reject(new Error('ağ yok')), nesneMi);
    expect(f.hata).toBe('ağ yok');
    const b = await oku(Promise.resolve({ data: [1, 2] as unknown }), nesneMi);
    expect(b.veri).toBeUndefined();
    expect(typeof b.hata).toBe('string');
  });
});

describe('defter deposu (iOS okuIfStale 60 sn)', () => {
  it('pencere içinde ikinci okuma yok; pencere geçince var; hata eski veriyi silmez', async () => {
    let simdi = 1_000_000;
    const okuyucu = jest
      .fn()
      .mockResolvedValueOnce({ veri: 1 })
      .mockResolvedValueOnce({ hata: 'düştü' });
    const depo = defterDeposu<number>(okuyucu, () => simdi);
    await act(async () => depo.getState().okuIfStale());
    simdi += 59_000;
    await act(async () => depo.getState().okuIfStale());
    expect(okuyucu).toHaveBeenCalledTimes(1);
    simdi += 2_000;
    await act(async () => depo.getState().okuIfStale());
    expect(okuyucu).toHaveBeenCalledTimes(2);
    expect(depo.getState().veri).toBe(1);
    expect(depo.getState().hata).toBe('düştü');
  });
});

// ── Proving: tel sözleşmesi + çekirdek ───────────────────────────────────

const KADEME = (kimlik: string, yuzdeGoster: boolean, kanitDili = false) => ({
  kimlik,
  enAzDeneme: 0,
  bantPuan: 0,
  yuzdeGoster,
  kanitDili,
  token: 'x',
});

const tel = (o: Partial<ProvingOkumasiTel> = {}): ProvingOkumasiTel => ({
  deneme: 2,
  karsilik: 1,
  gosterilen: 25.5,
  senin: 50,
  bantPuan: 69.3,
  yuzdeGoster: false,
  kanitDili: false,
  kademe: KADEME('sayim.ham', false),
  acilisTarihi: '2026-09-12T10:00:00.000Z',
  tavan: 1000,
  kirpildi: false,
  satirlar: [
    { tarih: '2026-09-13T10:00:00.000Z', itemCode: 'A', seviye: 5, gosterilenOran: '25.0000', parsomen: 0, esitSeviyeKurbani: false, tuttu: true },
    { tarih: '2026-09-12T10:00:00Z', itemCode: 'A', seviye: 4, gosterilenOran: '26.1250', parsomen: 2, esitSeviyeKurbani: true, tuttu: false },
  ],
  ...o,
});

describe('proving tel sözleşmesi', () => {
  it('sunucu biçimini kabul eder; null sayılar null kalır (0 olmaz)', () => {
    const bos = tel({ deneme: 0, karsilik: 0, gosterilen: null, senin: null, bantPuan: null, acilisTarihi: null, satirlar: [] });
    expect(provingTelMi(bos)).toBe(true);
    const c = provingCoz(bos)!;
    expect(c.gosterilen).toBeNull();
    expect(c.acilisTarihi).toBeNull();
  });
  it('biçimsiz yanıtı reddeder', () => {
    expect(provingTelMi({ ...tel(), deneme: '2' })).toBe(false);
    expect(provingTelMi({ ...tel(), gosterilen: '25' })).toBe(false);
    expect(provingTelMi({ ...tel(), satirlar: [{ tarih: 1 }] })).toBe(false);
    expect(provingTelMi(null)).toBe(false);
  });
  it('kesirli ve kesirsiz ISO tarihleri çözülür; okunamayan tarih biçim hatasıdır', () => {
    expect(provingCoz(tel())!.satirlar.map(s => s.tarih.toISOString())).toEqual([
      '2026-09-13T10:00:00.000Z',
      '2026-09-12T10:00:00.000Z',
    ]);
    const kotu = tel();
    kotu.satirlar[0].tarih = 'dün';
    expect(provingCoz(kotu)).toBeNull();
  });
});

describe('merdiven cümlesi SUNUCUNUN kademesinden', () => {
  it('yüzde basılmayan kademe ham sayı basar', () => {
    const o = provingCoz(tel())!;
    expect(kademeCumlesi(o)).toBe(dtf('proving.foot.ham', 2, 1));
    expect(kademeCumlesi(o)).not.toMatch(/%/);
  });
  it.each(['okuma', 'daraltilmis', 'kanit', 'sicil'])('sayim.%s → proving.foot.%s, sayılar yuvarlanır', son => {
    const o = provingCoz(tel({ yuzdeGoster: true, kademe: KADEME(`sayim.${son}`, true) }))!;
    expect(kademeCumlesi(o)).toBe(dtf(`proving.foot.${son}`, 26, 50, 2, 69));
    expect(dt(`proving.foot.${son}`)).not.toBe(`proving.foot.${son}`);
  });
});

describe('oran olduğu gibi; % yeri ve ayraç dilden (KARAR 52 i)', () => {
  it.each([
    ['98.9250', '98.925%', '%98,925'],
    ['100.0000', '100%', '%100'],
    ['25', '25%', '%25'],
    ['0.5000', '0.5%', '%0,5'],
  ])('%s → %s · %s', (ham, beklenenEn, beklenenTr) => {
    expect(oranYazisi(ham, 'en')).toBe(beklenenEn);
    expect(oranYazisi(ham, 'tr')).toBe(beklenenTr);
  });
});

describe('düşüş köprüsü (iOS ReckoningCore + ProvingDususKopru)', () => {
  const poz = (o: Record<string, unknown> = {}) => ({
    id: 'p1',
    symbol: 'BTCUSDT',
    leverage: 10,
    direction: 'LONG',
    closeReason: 'LIQUIDATION',
    closedAt: '2026-09-20T08:00:00.000Z',
    entryPrice: '60000',
    closePrice: '53990.5',
    marginUsd: '100',
    liquidationPrice: '54000',
    stopLossPrice: null,
    ...o,
  });
  it('kapsam: MANUAL ve bilinmeyen kapanış düşüş değildir', () => {
    expect(sonucOku('MANUAL')).toBeNull();
    expect(sonucOku('take_profit')).toBeNull();
    expect(sonucOku('liquidation')).toBe('market');
    expect(dususSatirlari([poz({ closeReason: 'MANUAL' })])).toEqual([]);
  });
  it('ilan edilen seviye kapanışın türüne göre (likidasyon ↔ stop)', () => {
    const [l] = dususSatirlari([poz()]);
    expect(l.declaredLevel).toBe('54000');
    expect(l.hasStop).toBe(false);
    const [s] = dususSatirlari([poz({ closeReason: 'STOP_LOSS', stopLossPrice: '58000', closePrice: '57990' })]);
    expect(s.outcome).toBe('stop');
    expect(s.declaredLevel).toBe('58000');
    expect(s.hasStop).toBe(true);
  });
  it('yarım satır doğmaz: eksik fiyat, eksik seviye, okunamayan tarih', () => {
    expect(dususSatirlari([poz({ closePrice: null })])).toEqual([]);
    expect(dususSatirlari([poz({ liquidationPrice: undefined })])).toEqual([]);
    expect(dususSatirlari([poz({ closeReason: 'STOP_LOSS' })])).toEqual([]); // stop'suz stop kapanışı
    expect(dususSatirlari([poz({ closedAt: 'x' })])).toEqual([]);
    expect(dususSatirlari([null, 3, 'a'])).toEqual([]);
  });
  it('yön: yalnız SHORT kısa; mesafe |kapanış−ilan|/ilan', () => {
    expect(dususSatirlari([poz({ direction: 'short' })])[0].isLong).toBe(false);
    expect(dususSatirlari([poz({ direction: undefined })])[0].isLong).toBe(true);
    const [l] = dususSatirlari([poz()]);
    expect(ilandanMesafe(l)).toBeCloseTo(9.5 / 54000, 12);
    expect(ilandanMesafe({ ...l, declaredLevel: '0' })).toBeNull();
  });
});

// ── Ekran ────────────────────────────────────────────────────────────────

const metinler = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAllByType(Text).map(t => [t.props.children].flat().join(''));
/** Yalnız host düğümler (bileşen + host çift sayılmasın). */
const bul = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => typeof n.type === 'string' && n.props?.testID === id);
const idVar = (r: ReactTestRenderer.ReactTestRenderer, id: string) => bul(r, id).length > 0;

const yanit = (proving: unknown, dusus: unknown) => {
  mockGet.mockImplementation((yol: string) => {
    const v = yol === '/refinement/proving' ? proving : dusus;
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
  useProvingDeposu.getState().sifirla();
  useDususDeposu.getState().sifirla();
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(
      <>
        <TemaOku />
        <ProvingEkrani />
      </>,
    );
  });
  acik.push(r);
  return r;
};

describe('ProvingEkrani', () => {
  beforeEach(() => mockGet.mockReset());

  it('iki ucu doğru sorgularla okur (kimlik gövdeden geçmez; düşüş = CLOSED, 50)', async () => {
    yanit({ data: tel() }, { data: [] });
    await kur();
    expect(mockGet).toHaveBeenCalledWith('/refinement/proving');
    expect(mockGet).toHaveBeenCalledWith('/active-intel', { params: { limit: 50, query: ['status==CLOSED'] } });
  });

  it('veri: açılış tarihi, alt toplam, kapsam, küçük-n, satırlar; altın yok', async () => {
    yanit({ data: tel() }, { data: [] });
    const r = await kur();
    const m = metinler(r);
    expect(m).toContain(dt('proving.title'));
    expect(m).toContain(dtf('proving.opened.on', 'Sep 12, 2026'));
    expect(m).toContain(dtf('proving.foot.ham', 2, 1));
    expect(m).toContain(dt('proving.foot.scope'));
    expect(m).toContain(dtf('proving.why.small', 25));
    // KARAR 52 i: EN `%` sonda (aynı ekranın cümlesi de "25%" der), TR önde.
    expect(m).toContain('25%');
    expect(m).toContain('26.125%');
    expect(m).toContain(dt('proving.result.answered'));
    expect(m).toContain(dt('proving.result.unanswered'));
    expect(bul(r, 'proving-satir').length).toBe(2);
    // mantra.rate yalnız başlıkta: ekranda TEK kez.
    expect(m.filter(x => x === dt('proving.mantra.rate')).length).toBe(1);
    const [baslik] = bul(r, 'proving-alt-toplam-baslik');
    expect([baslik.props.style].flat(3)).toContainEqual({ color: renk.brandCyan });
    expect(idVar(r, 'proving-kirpildi')).toBe(false);
    expect(idVar(r, 'proving-dusus-bos')).toBe(true);
  });

  it('kanıt kademesi altın; yüzde basılınca küçük-n bloğu yok; kırpma söylenir', async () => {
    yanit(
      { data: tel({ yuzdeGoster: true, kanitDili: true, kirpildi: true, kademe: KADEME('sayim.kanit', true, true) }) },
      { data: [] },
    );
    const r = await kur();
    const [baslik] = bul(r, 'proving-alt-toplam-baslik');
    expect([baslik.props.style].flat(3)).toContainEqual({ color: renk.brandGold });
    expect(idVar(r, 'proving-kucuk-n')).toBe(false);
    expect(idVar(r, 'proving-kirpildi')).toBe(true);
  });

  it('boş defter: boş blok, alt toplam ve satır yok; düşüş bandı kendi boş cümlesiyle', async () => {
    yanit(
      { data: tel({ deneme: 0, karsilik: 0, gosterilen: null, senin: null, bantPuan: null, acilisTarihi: null, satirlar: [] }) },
      { data: [] },
    );
    const r = await kur();
    expect(idVar(r, 'proving-bos')).toBe(true);
    expect(idVar(r, 'proving-alt-toplam')).toBe(false);
    expect(idVar(r, 'proving-satirlar')).toBe(false);
    expect(idVar(r, 'proving-acilis')).toBe(false);
    expect(metinler(r)).toContain(dt('proving.empty.falls'));
  });

  it('deneme okuması düşer: hata kartı + kapsam; düşüş bandı YAŞAR', async () => {
    yanit({ data: undefined, error: { status: 503, message: 'down' } }, {
      data: [
        {
          id: 'p1', symbol: 'ETHUSDT', leverage: 5, direction: 'LONG', closeReason: 'LIQUIDATION',
          closedAt: '2026-09-20T08:00:00.000Z', entryPrice: '3000', closePrice: '2399.5',
          marginUsd: '50', liquidationPrice: '2400', stopLossPrice: null,
        },
        { id: 'p2', closeReason: 'MANUAL' },
      ],
    });
    const r = await kur();
    expect(metinler(r)).toContain('down');
    expect(idVar(r, 'proving-kapsam')).toBe(true);
    expect(idVar(r, 'proving-alt-toplam')).toBe(false);
    expect(bul(r, 'proving-dusus-satir').length).toBe(1);
    const m = metinler(r);
    expect(m).toContain('ETHUSDT');
    expect(m).toContain(
      dtf('proving.row.fall', 'Sep 20, 2026', '2,400.00', '2,399.50', dt('reckoning.line.outcome.liquidation')),
    );
    expect(m).toContain(dtf('proving.file.drift', '0.02%'));
  });

  it('TR (KARAR 52 i, R-K6b): deneme okuması düşer: hata kartı + kapsam; düşüş bandı YAŞAR', async () => {
    yanit({ data: undefined, error: { status: 503, message: 'down' } }, {
      data: [
        {
          id: 'p1', symbol: 'ETHUSDT', leverage: 5, direction: 'LONG', closeReason: 'LIQUIDATION',
          closedAt: '2026-09-20T08:00:00.000Z', entryPrice: '3000', closePrice: '2399.5',
          marginUsd: '50', liquidationPrice: '2400', stopLossPrice: null,
        },
        { id: 'p2', closeReason: 'MANUAL' },
      ],
    });
    (jest.requireMock('i18next') as { language: string }).language = 'tr';
    const r = await kur();
    (jest.requireMock('i18next') as { language: string }).language = 'en';
    expect(metinler(r)).toContain('down');
    expect(idVar(r, 'proving-kapsam')).toBe(true);
    expect(idVar(r, 'proving-alt-toplam')).toBe(false);
    expect(bul(r, 'proving-dusus-satir').length).toBe(1);
    const m = metinler(r).join(' ');
    expect(m).toContain('2.400,00');
    expect(m).toContain('2.399,50');
    expect(m).toContain('%0,02');
    expect(m).not.toContain('2,400.00');
  });

  it('düşüş okuması düşer: "hiç düşüş yok" DENMEZ, hata söylenir; deneme yarısı yaşar', async () => {
    yanit({ data: tel() }, new Error('ağ yok'));
    const r = await kur();
    expect(idVar(r, 'proving-dusus-hata')).toBe(true);
    expect(idVar(r, 'proving-dusus-bos')).toBe(false);
    expect(metinler(r)).toContain('ağ yok');
    expect(idVar(r, 'proving-alt-toplam')).toBe(true);
  });

  it('hiçbir hâlde ham anahtar basılmaz', async () => {
    for (const [p, d] of [
      [{ data: tel() }, { data: [] }],
      [{ data: undefined, error: { message: 'x' } }, new Error('y')],
    ] as const) {
      yanit(p, d);
      const r = await kur();
      expect(metinler(r).filter(x => /^(proving|reckoning)\.[a-z]/.test(x))).toEqual([]);
    }
  });

  it('geri tuşu yığından çıkar', async () => {
    yanit({ data: tel() }, { data: [] });
    const r = await kur();
    act(() => r.root.find(n => n.props?.testID === 'sk-defter-proving-geri' && !!n.props.onPress).props.onPress());
    expect(mockGeri).toHaveBeenCalled();
  });
});
