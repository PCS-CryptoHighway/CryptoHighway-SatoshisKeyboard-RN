/**
 * A-17 · PROOF COSMETICS — KANIT KOZMETİKLERİ (`kanitKozmetikleri`).
 * Ölçülen: üç rafın kurucusu (forge: basamağa ulaşan + KANIT kazanım izinden,
 * satın alınan ELDE · mühür: yalnız MÜHÜRLÜ satır açar, defter yazmadıysa
 * "bekliyor", tarih uydurulmaz · yaldız: sunucunun `gildedAt`ı, eşik yeniden
 * hesaplanmaz), sayaç (sıfırda ZERO LAW; okuma yoksa SAYI YOK), şart / alt
 * satır / karo adı, mühür ucunun tel sözleşmesi, ekranın veri · boş · hata ·
 * okunuyor hâlleri, kilitli karonun kapısı ve ham anahtarın hiç basılmaması.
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
const mockGit = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ goBack: mockGeri, navigate: mockGit }),
}));
const mockGet = jest.fn();
// RN-2: `kayit.ts` 12 grubu yükler → mağaza › `caravan.service` açılışta `new ApiClient`; sahte yalnız sınıfı yüklenebilir kılar (davranış yok).
jest.mock('../../src/services/apiClient', () => ({ ApiClient: jest.fn(), apiClient: { get: (...a: unknown[]) => mockGet(...a) } }));

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { dt, dtf } from '../../src/sk/ekranlar/defterler/ortak/metin';
import { gunYazisi } from '../../src/sk/ekranlar/defterler/ortak/bicim';
import { useAuthStore } from '../../src/store/authStore';
import { esyaCoz } from '../../src/sk/ekranlar/defterler/sicil/envanter';
import { useEnvanterDeposu } from '../../src/sk/ekranlar/defterler/sicil/envanter.servis';
import {
  DONEMLER,
  KANIT_RAFLARI,
  KANIT_RAF_TANIMI,
  KIMLIK_KODLARI,
  USTA_ESIK,
  altSatir,
  cerceveMotifi,
  donemAdi,
  elde,
  forgeRafi,
  kanitRaflari,
  karoAdi,
  kazanilan,
  muhurRafi,
  sart,
  sayacDegeri,
  toplam,
  yaldizRafi,
  type MuhurSatiri,
} from '../../src/sk/ekranlar/defterler/kanit/kanitKozmetikleri';
import {
  istatistikOku,
  istatistikTelMi,
  useIstatistikDeposu,
} from '../../src/sk/ekranlar/defterler/kanit/istatistik.servis';
import { KanitEkrani } from '../../src/sk/ekranlar/defterler/kanit/KanitEkrani';

let sayac = 0;
const tel = (o: Record<string, unknown> = {}) => ({
  id: `ui-${++sayac}`,
  userId: 'u1',
  itemId: 'it-1',
  itemCode: 'KEYBOARD',
  quantity: 1,
  availableQuantity: 1,
  level: 0,
  consumable: false,
  name: 'Keyboard',
  description: '',
  imageUrl: '',
  createdAt: '2026-09-12T10:00:00.000Z',
  masteryCount: null,
  gildedAt: null,
  acquisition: 'EARNED_EVENT',
  sourceLabel: null,
  ...o,
});
const esya = (o: Record<string, unknown> = {}) => esyaCoz(tel(o));
const muhur = (o: Partial<MuhurSatiri> = {}): MuhurSatiri => ({
  periodType: 'DAILY',
  periodStart: '2026-09-19T00:00:00.000Z',
  rank: 5,
  score: '1200',
  sealedAt: '2026-09-20T00:00:00.000Z',
  ...o,
});
const GUN = (iso: string) => gunYazisi(new Date(iso));
const setUid = (uid: string | null) =>
  useAuthStore.setState({ user: uid ? ({ uid } as never) : null, isAuthenticated: !!uid });

// ── ① FORGE ──────────────────────────────────────────────────────────────

describe('forge rafı (iOS KanitKozmetikleri.forgeRafi)', () => {
  it('üç basamak 10 · 1010 · 11010; boş envanter → üçü kilitli', () => {
    const k = forgeRafi([]);
    expect(k.map(x => x.id)).toEqual(['forge-PARAGON', 'forge-ANCIENT', 'forge-PRIMAL_ANCIENT']);
    expect(k.map(x => x.durum)).toEqual(['kilitli', 'kilitli', 'kilitli']);
    expect(k.map(x => (x.govde.tur === 'forge' ? x.govde.esik : 0))).toEqual([10, 1010, 11010]);
  });

  it('kanıt KAZANIM İZİNDEN: satın alınan/bilinmeyen çerçeveyi açar ama ELDE kalır', () => {
    const k = forgeRafi([
      esya({ level: 12, acquisition: 'PURCHASED_GOLD', itemCode: 'GOLD_BOUGHT' }),
      esya({ level: 1015, acquisition: 'UNKNOWN', itemCode: 'OLD' }),
    ]);
    expect(k.map(x => x.durum)).toEqual(['elde', 'elde', 'kilitli']);
    const raf = { raf: 'forge' as const, karolar: k };
    expect(kazanilan(raf)).toBe(0);
    expect(elde(raf)).toBe(2);
    expect(toplam(raf)).toBe(3);
  });

  it('kazanılmış parça; temsil = en yüksek seviye; tüketilen ve adedi 0 olan sayılmaz; Primal üçünü açar', () => {
    const k = forgeRafi([
      esya({ level: 14, acquisition: 'EARNED_DROP', itemCode: 'P14', imageUrl: 'https://x/p14.png' }),
      esya({ level: 20, acquisition: 'EARNED_RANK', itemCode: 'P20' }),
      esya({ level: 20, acquisition: 'EARNED_DROP', itemCode: 'P20b' }),
      esya({ level: 20000, consumable: true, acquisition: 'EARNED_DROP' }),
      esya({ level: 20000, quantity: 0, acquisition: 'EARNED_DROP' }),
    ]);
    expect(k.map(x => x.durum)).toEqual(['kazanildi', 'kilitli', 'kilitli']);
    const g = k[0].govde;
    expect(g.tur === 'forge' && g.itemCode).toBe('P20'); // eşitlikte İLK en büyük (Swift max(by:))
    const p = forgeRafi([esya({ level: 11010, acquisition: 'EARNED_RANK', itemCode: 'TETSU_ANVIL' })]);
    expect(p.map(x => x.durum)).toEqual(['kazanildi', 'kazanildi', 'kazanildi']);
    expect(cerceveMotifi('TETSU_ANVIL')).toBe('tetsu');
    expect(cerceveMotifi('BUSHIDO_ENSO_BRUSH')).toBe('bushido');
    expect(cerceveMotifi('KEYBOARD')).toBeNull();
  });
});

// ── ② MÜHÜR ──────────────────────────────────────────────────────────────

describe('mühür rafı (iOS muhurRafi)', () => {
  it('okunmadı (null) → üç plaka kilitli, bekliyor YOK', () => {
    const k = muhurRafi(null);
    expect(k.map(x => x.id)).toEqual(DONEMLER.map(d => `muhur-${d}`));
    expect(k.every(x => x.durum === 'kilitli' && x.govde.tur === 'muhur' && !x.govde.bekliyor)).toBe(true);
  });

  it('en iyi sıra = en küçük; son mühür = İLK mühürlü (sunucu yeniden eskiye); yalnız-bekleyen dönem AÇMAZ', () => {
    const k = muhurRafi([
      muhur({ rank: 7, sealedAt: '2026-09-21T00:00:00.000Z', periodStart: '2026-09-20T00:00:00.000Z' }),
      muhur({ rank: 3, sealedAt: '2026-09-20T00:00:00.000Z' }),
      muhur({ rank: 1, sealedAt: null, periodStart: '2026-09-22T00:00:00.000Z' }),
      muhur({ periodType: 'WEEKLY', rank: 2, sealedAt: null }),
      muhur({ periodType: 'ALL_TIME', rank: 1 }),
    ]);
    const [gun, hafta, ay] = k;
    expect(gun.durum).toBe('kazanildi');
    expect(gun.govde).toEqual({
      tur: 'muhur',
      periodType: 'DAILY',
      enIyiSira: 3,
      sonMuhur: GUN('2026-09-21T00:00:00.000Z'),
      bekliyor: false,
    });
    expect(hafta.durum).toBe('kilitli');
    expect(hafta.govde.tur === 'muhur' && hafta.govde.bekliyor).toBe(true);
    expect(ay.durum).toBe('kilitli');
    expect(ay.govde.tur === 'muhur' && ay.govde.bekliyor).toBe(false);
    expect(altSatir(gun)).toBe(`${dtf('kanit.seal.best', 3)}\nSEALED ${GUN('2026-09-21T00:00:00.000Z')}`);
    expect(sart(hafta)).toBe('AWAITING SEAL');
    expect(sart(ay)).toBe(dt('kanit.cond.seal'));
    expect(karoAdi(gun)).toBe('DAILY');
  });
});

// ── ③ YALDIZ ─────────────────────────────────────────────────────────────

describe('yaldız rafı (iOS yaldizRafi)', () => {
  it('sunucunun gildedAt’ı açar; zincir = en yüksek sayaç; temsil yaldızlı → en çok zincir → hattın ilk kodu', () => {
    const k = yaldizRafi([
      esya({ itemCode: 'BUSHIDO_ENSO_BRUSH', masteryCount: 40, gildedAt: '2026-09-01T00:00:00.000Z', imageUrl: 'https://x/b.png' }),
      esya({ itemCode: 'TEMPEST_RAIKO_FANG', masteryCount: 7 }),
      esya({ itemCode: 'TEMPEST_DENKO_COIL', masteryCount: 12 }),
      esya({ itemCode: 'TEMPEST_DENKO_COIL', masteryCount: null, level: 10 }),
      esya({ itemCode: 'TETSU_ANVIL', quantity: 0, masteryCount: 99, gildedAt: '2026-09-01T00:00:00.000Z' }),
    ]);
    expect(k.map(x => x.id)).toEqual(['yaldiz-bushido', 'yaldiz-tempest', 'yaldiz-tetsu']);
    expect(k.map(x => x.durum)).toEqual(['kazanildi', 'kilitli', 'kilitli']);
    const [b, t, z] = k.map(x => x.govde);
    expect(b).toMatchObject({ heroCode: 'BUSHIDO_ENSO_BRUSH', heroImageUrl: 'https://x/b.png', zincir: 40, sahiplenilen: 1 });
    expect(t).toMatchObject({ heroCode: 'TEMPEST_DENKO_COIL', zincir: 12, sahiplenilen: 2 });
    expect(z).toMatchObject({ heroCode: KIMLIK_KODLARI.tetsu[0], heroImageUrl: null, zincir: 0, sahiplenilen: 0 });
    expect(altSatir(k[0])).toBe(dtf('kanit.gilt.chains', 40));
    expect(sart(k[1])).toBe(dtf('kanit.cond.gilt', 12, USTA_ESIK));
    expect(sart(k[2])).toBe(dt('kanit.cond.gilt.noPiece'));
    // Envanter okunamadıysa "parça yok" bir yokluk iddiası olurdu: okumanın hâli yazılır.
    expect(sart(k[2], 'sessiz')).toBe(dt('kanit.record.silent'));
    expect(sart(k[2], 'okunuyor')).toBe(dt('kanit.record.reading'));
    expect(karoAdi(k[0])).toBe('BUSHIDO');
  });
});

describe('sayaç · şart · ad', () => {
  it('sıfırda ZERO LAW (TO N); n/N; okuma yoksa sayı yok', () => {
    const [yaldiz, muhurR, forge] = kanitRaflari([esya({ level: 12, acquisition: 'EARNED_DROP' })], null);
    expect(sayacDegeri(yaldiz, 'var')).toBe('TO 3');
    expect(sayacDegeri(forge, 'var')).toBe(dtf('kanit.count', 1, 3));
    expect(sayacDegeri(muhurR, 'okunuyor')).toBe(dt('kanit.record.reading'));
    expect(sayacDegeri(muhurR, 'sessiz')).toBe(dt('kanit.record.silent'));
  });

  it('forge şartı: yalnız Paragon garanti cümlesi taşır; adlar kanon', () => {
    const [p, a, pr] = forgeRafi([]);
    expect(sart(p)).toBe(`${dtf('kanit.cond.forge', 10)}\n${dt('kanit.cond.forge.paragon')}`);
    expect(sart(a)).toBe(dtf('kanit.cond.forge', 1010));
    expect(sart(pr)).toBe(dtf('kanit.cond.forge', 11010));
    expect([p, a, pr].map(karoAdi)).toEqual(['PARAGON', 'ANCIENT', 'PRIMAL ANCIENT']);
    expect(altSatir(a)).toBe(dtf('kanit.forge.rung', 1010));
  });

  it('dönem adı TR (Localizable aynası); bilinmeyen tip olduğu gibi', () => {
    const i = i18next as unknown as { language: string };
    i.language = 'tr';
    try {
      expect(donemAdi('DAILY')).toBe('GÜNLÜK');
      expect(sart(muhurRafi([muhur({ sealedAt: null })])[0])).toBe('MÜHÜR BEKLİYOR');
      expect(dt('kanit.shelf.forge')).toBe('REFORGE İZİ');
    } finally {
      i.language = 'en';
    }
    expect(donemAdi('QUARTERLY')).toBe('QUARTERLY');
  });

  it('raf tanımları: kanal kanıtı dolu, anahtarlar tabloda, kapılar iOS rotaları', () => {
    for (const raf of KANIT_RAFLARI) {
      const t = KANIT_RAF_TANIMI[raf];
      expect(t.kanalKaynagi).toMatch(/^src\//);
      for (const k of [t.adKey, t.kuralKey, t.kanalKey, t.kapiKey, t.kapiIpucuKey]) expect(dt(k)).not.toBe(k);
    }
    expect(KANIT_RAF_TANIMI.yaldiz.kapi).toBe('lfaPlay');
    expect(KANIT_RAF_TANIMI.muhur.kapi).toBe('leaderboards');
    expect(KANIT_RAF_TANIMI.forge.kapi).toBe('quantumForge');
  });
});

// ── Servis: mühür ucu ────────────────────────────────────────────────────

const ISTATISTIK = (sealed?: unknown) => ({
  daily: { periodType: 'DAILY', bestRanks: [] },
  weekly: { periodType: 'WEEKLY', bestRanks: [] },
  monthly: { periodType: 'MONTHLY', bestRanks: [] },
  allTime: { periodType: 'ALL_TIME', rank: null, score: null },
  ...(sealed === undefined ? {} : { sealed }),
});

describe('mühür okuması (GET /statistics/:id/lfa)', () => {
  beforeEach(() => {
    mockGet.mockReset();
    setUid('u1');
  });

  it('kendi hesabının LFA istatistiği; sealed yoksa null (bilinmiyor, boş değil)', async () => {
    mockGet.mockResolvedValueOnce({ data: ISTATISTIK([muhur()]) });
    const o = await istatistikOku();
    expect(mockGet).toHaveBeenCalledWith('/statistics/u1/lfa');
    expect(o.veri?.sealed).toHaveLength(1);
    mockGet.mockResolvedValueOnce({ data: ISTATISTIK() });
    expect((await istatistikOku()).veri?.sealed).toBeNull();
  });

  it('biçim: dört dönem zorunlu; mühür satırında rank sayı, score dize', () => {
    expect(istatistikTelMi(ISTATISTIK([muhur()]))).toBe(true);
    expect(istatistikTelMi(ISTATISTIK(null))).toBe(true);
    expect(istatistikTelMi({ sealed: [] })).toBe(false);
    expect(istatistikTelMi(ISTATISTIK([{ ...muhur(), rank: '5' }]))).toBe(false);
    expect(istatistikTelMi(ISTATISTIK([{ ...muhur(), score: 5 }]))).toBe(false);
  });

  it('hata ve oturumsuz okuma HATA döner', async () => {
    mockGet.mockResolvedValueOnce({ data: undefined, error: { status: 500, message: 'boom' } });
    expect((await istatistikOku()).hata).toBe('boom');
    setUid(null);
    expect((await istatistikOku()).hata).toBe('User not logged in');
  });
});

// ── Ekran ────────────────────────────────────────────────────────────────

const metinler = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAllByType(Text).map(t => [t.props.children].flat().join(''));
const bul = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => typeof n.type === 'string' && n.props?.testID === id);
const idVar = (r: ReactTestRenderer.ReactTestRenderer, id: string) => bul(r, id).length > 0;
const metni = (r: ReactTestRenderer.ReactTestRenderer, id: string) => [bul(r, id)[0]?.props.children].flat().join('');
const HAM_ANAHTAR = /^(sicil|kanit|stats|koken)\.[a-z]/;
const hamYok = (r: ReactTestRenderer.ReactTestRenderer) => {
  expect(metinler(r).filter(x => HAM_ANAHTAR.test(x))).toEqual([]);
  const a11y = r.root
    .findAll(n => typeof n.type === 'string' && (n.props?.accessibilityLabel || n.props?.accessibilityHint))
    .flatMap(n => [n.props.accessibilityLabel, n.props.accessibilityHint])
    .filter((x): x is string => typeof x === 'string');
  expect(a11y.filter(x => HAM_ANAHTAR.test(x) || x.includes('%@'))).toEqual([]);
};

const yanit = (esyalar: unknown, istatistik: unknown) => {
  mockGet.mockImplementation((yol: string) => {
    const v = yol.startsWith('/users/') ? esyalar : istatistik;
    if (v === 'ASILI') return new Promise(() => undefined);
    return v instanceof Error ? Promise.reject(v) : Promise.resolve(v);
  });
};

let son: ReactTestRenderer.ReactTestRenderer | undefined;
afterEach(() => {
  act(() => son?.unmount());
  son = undefined;
});

const kur = async () => {
  act(() => {
    useEnvanterDeposu.getState().sifirla();
    useIstatistikDeposu.getState().sifirla();
  });
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(<KanitEkrani />);
  });
  son = r;
  return r;
};

const DOLU = () => [
  tel({ itemCode: 'BUSHIDO_ENSO_BRUSH', masteryCount: 30, gildedAt: '2026-09-01T00:00:00.000Z', acquisition: 'EARNED_DROP' }),
  tel({ itemCode: 'P14', level: 14, acquisition: 'EARNED_DROP' }),
  tel({ itemCode: 'BOUGHT', level: 1012, acquisition: 'PURCHASED_GOLD' }),
];

describe('KanitEkrani', () => {
  beforeEach(() => {
    mockGet.mockReset();
    mockGit.mockReset();
    setUid('u1');
  });

  it('iki ucu okur: envanter (sayfalı) + LFA mühürleri', async () => {
    yanit({ data: [] }, { data: ISTATISTIK([]) });
    await kur();
    expect(mockGet).toHaveBeenCalledWith('/users/u1/items', { params: { limit: 100 } });
    expect(mockGet).toHaveBeenCalledWith('/statistics/u1/lfa');
  });

  it('veri: kazanılmış karolar altın çiple, ELDE karo çipsiz + nötr şerit; sayaçlar n/N', async () => {
    yanit({ data: DOLU() }, { data: ISTATISTIK([muhur({ rank: 4 })]) });
    const r = await kur();
    const m = metinler(r);
    expect(m).toContain(dt('kanit.title'));
    expect(m).toContain(dt('kanit.subtitle'));
    expect(m).toContain(dt('kanit.mantra'));
    for (const raf of KANIT_RAFLARI) {
      expect(m).toContain(dt(KANIT_RAF_TANIMI[raf].kuralKey));
      expect(idVar(r, `kanit-kanal-${raf}`)).toBe(true);
    }
    expect(metni(r, 'kanit-sayac-yaldiz')).toBe(dtf('kanit.count', 1, 3));
    expect(metni(r, 'kanit-sayac-muhur')).toBe(dtf('kanit.count', 1, 3));
    // Forge: paragon KAZANILDI (P14), ancient ELDE (satın alınmış), primal kilitli.
    expect(metni(r, 'kanit-sayac-forge')).toBe(dtf('kanit.count', 1, 3));
    expect(bul(r, 'kanit-cip').length).toBe(3);
    expect(idVar(r, 'kanit-elde-seridi')).toBe(true);
    expect(m).toContain(dtf('kanit.held.count', 1));
    expect(bul(r, 'kanit-karo-forge-ANCIENT')[0].props.accessibilityLabel).toBe(dtf('kanit.a11y.held', 'ANCIENT'));
    expect(bul(r, 'kanit-karo-yaldiz-bushido')[0].props.accessibilityLabel).toBe(dtf('kanit.a11y.earned', 'BUSHIDO'));
    expect(m).toContain(`#4`);
    expect(m).toContain(dtf('kanit.seal.best', 4) + '\n' + `SEALED ${GUN('2026-09-20T00:00:00.000Z')}`);
    expect(idVar(r, 'kanit-hata')).toBe(false);
    hamYok(r);
  });

  it('boş: dokuz karo kilitli (silinmez), NOT YET + şart + kapı; sayaçlar "TO 3"', async () => {
    yanit({ data: [] }, { data: ISTATISTIK([]) });
    const r = await kur();
    for (const raf of KANIT_RAFLARI) expect(metni(r, `kanit-sayac-${raf}`)).toBe('TO 3');
    const m = metinler(r);
    expect(m.filter(x => x === 'NOT YET').length).toBe(9);
    expect(bul(r, 'kanit-sart').length).toBe(9);
    expect(bul(r, 'kanit-cip').length).toBe(0);
    expect(idVar(r, 'kanit-elde-seridi')).toBe(false);
    expect(m).toContain(dt('kanit.cond.gilt.noPiece'));
    const kilitli = bul(r, 'kanit-karo-forge-PARAGON')[0];
    expect(kilitli.props.accessibilityHint).toBe(dt('kanit.a11y.gate.forge'));
    hamYok(r);
  });

  it('kilitli karonun kapısı: yaldız → LFA PLAY · mühür → tahta · forge → Quantum Reforge', async () => {
    yanit({ data: [] }, { data: ISTATISTIK([]) });
    const r = await kur();
    const bas = async (id: string) => {
      const n = r.root.findAll(x => x.props?.testID === id && typeof x.props.onPress === 'function')[0];
      await act(async () => n.props.onPress());
    };
    await bas('kanit-karo-yaldiz-tempest');
    expect(mockGit).toHaveBeenLastCalledWith('LFAMiniScreen', undefined);
    await bas('kanit-karo-muhur-WEEKLY');
    expect(mockGit).toHaveBeenLastCalledWith('Leaderboard', undefined);
    await bas('kanit-karo-forge-ANCIENT');
    expect(mockGit).toHaveBeenLastCalledWith('Profile', { screen: 'Refinement' });
  });

  it('envanter düşer: hata cümlesi; yaldız/forge sayacı SAYI BASMAZ; "parça yok" DENMEZ; mühür yaşar', async () => {
    yanit({ data: undefined, error: { status: 503, message: 'down' } }, { data: ISTATISTIK([muhur()]) });
    const r = await kur();
    expect(idVar(r, 'kanit-hata')).toBe(true);
    expect(metinler(r)).toContain('down');
    expect(metni(r, 'kanit-sayac-yaldiz')).toBe(dt('kanit.record.silent'));
    expect(metni(r, 'kanit-sayac-forge')).toBe(dt('kanit.record.silent'));
    expect(metinler(r)).not.toContain(dt('kanit.cond.gilt.noPiece'));
    expect(metni(r, 'kanit-sayac-muhur')).toBe(dtf('kanit.count', 1, 3));
    hamYok(r);
  });

  it('mühür kaydı düşer: "THE RECORD DID NOT ANSWER" — sıfır DEĞİL; öteki raflar yaşar', async () => {
    yanit({ data: DOLU() }, new Error('ağ yok'));
    const r = await kur();
    expect(metni(r, 'kanit-sayac-muhur')).toBe(dt('kanit.record.silent'));
    expect(metni(r, 'kanit-sayac-yaldiz')).toBe(dtf('kanit.count', 1, 3));
    hamYok(r);
  });

  it('okunuyor: cevap gelene kadar sayaçlar "READING THE RECORD"', async () => {
    yanit('ASILI', 'ASILI');
    const r = await kur();
    for (const raf of KANIT_RAFLARI) expect(metni(r, `kanit-sayac-${raf}`)).toBe(dt('kanit.record.reading'));
    expect(metinler(r)).not.toContain('TO 3');
    hamYok(r);
  });

  it('geri tuşu yığından çıkar', async () => {
    yanit({ data: [] }, { data: ISTATISTIK([]) });
    const r = await kur();
    act(() => r.root.find(n => n.props?.testID === 'sk-defter-kanit-geri' && !!n.props.onPress).props.onPress());
    expect(mockGeri).toHaveBeenCalled();
  });
});
