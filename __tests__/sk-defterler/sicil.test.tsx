/**
 * A-17 · PROOF SHELF — KAZANIM SİCİLİ (`kazanimSicili`).
 * Ölçülen: kazanım kafesi (`rozetBasar` = sunucu `kazanilmisMi`), raf kurucu
 * (satın alınan / abonelik / bilinmeyen rafa DÜŞMEZ; etiket yalnız kazanılmış
 * ve doluysa), tier adı, kapı haritası, envanter sayfa yürüyüşü (durma ölçütü
 * sayfa boyu, tavan 50), ekranın üç hâli (veri · boş · hata), kayıt perdesi
 * (kapı perde KAPANINCA yürür, `olay` kapısız) ve ham anahtarın hiç basılmaması.
 */
import React from 'react';
import { Modal, Platform, Text } from 'react-native';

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
import { useTema } from '../../src/sk/tema';
import { esyaAdi, kademeBilgisi, esyaCoz, esyaSayfasiMi } from '../../src/sk/ekranlar/defterler/sicil/envanter';
import {
  KAZANIM_IZLERI,
  KOKEN_KANALLARI,
  SICIL_HATLARI,
  SICIL_HAT_TANIMI,
  bosKaideVar,
  etiketGorunur,
  kaideKapisiYolu,
  kapiAcikMi,
  kapiYolu,
  kayitKapisi,
  kazanimIziCoz,
  notrAdet,
  rozetBasar,
  sicilRafi,
} from '../../src/sk/ekranlar/defterler/sicil/kazanimIzi';
import {
  ENVANTER_SAYFA_BOYU,
  ENVANTER_SAYFA_TAVANI,
  envanterOku,
  useEnvanterDeposu,
} from '../../src/sk/ekranlar/defterler/sicil/envanter.servis';
import { lt } from '../../src/sk/ekranlar/defterler/sicil/localizableAynasi';
import { anahtarlar as LOCALIZABLE_ANAHTARLARI } from '../../src/sk/ekranlar/defterler/sozlesme/localizable-anahtarlari.json';
import enTablo from '../../src/sk/ekranlar/defterler/dil/en.json';
import trTablo from '../../src/sk/ekranlar/defterler/dil/tr.json';
import { saydam } from '../../src/sk/ekranlar/defterler/sicil/saydam';
import { SicilEkrani } from '../../src/sk/ekranlar/defterler/sicil/SicilEkrani';

// ── Örnek tel satırı (sunucu `getUserItems` biçimi) ──────────────────────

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
  sourceLabel: 'İlk 10.000 oyuncu',
  ...o,
});
const esya = (o: Record<string, unknown> = {}) => esyaCoz(tel(o));

const setUid = (uid: string | null) =>
  useAuthStore.setState({ user: uid ? ({ uid } as never) : null, isAuthenticated: !!uid });

// ── Çekirdek ─────────────────────────────────────────────────────────────

describe('kazanım kafesi (iOS KazanimIzi = sunucu kazanilmisMi)', () => {
  it('yalnız EARNED_* rozet basar; bilinmeyen/eksik ham değer UNKNOWN', () => {
    expect(KAZANIM_IZLERI.filter(i => rozetBasar(i))).toEqual(['EARNED_EVENT', 'EARNED_DROP', 'EARNED_RANK']);
    expect(kazanimIziCoz(null)).toBe('UNKNOWN');
    expect(kazanimIziCoz(undefined)).toBe('UNKNOWN');
    expect(kazanimIziCoz('EARNED_SEASON')).toBe('UNKNOWN');
    expect(kazanimIziCoz('earned_drop')).toBe('UNKNOWN');
    expect(rozetBasar(kazanimIziCoz('EARNED_SEASON'))).toBe(false);
    expect(kazanimIziCoz('PURCHASED_GOLD')).toBe('PURCHASED_GOLD');
  });

  it('etiket yalnız kazanılmış VE doluysa', () => {
    expect(etiketGorunur('EARNED_DROP', 'LFA düşüşü · Ancient')).toBe(true);
    expect(etiketGorunur('EARNED_DROP', '   ')).toBe(false);
    expect(etiketGorunur('EARNED_DROP', null)).toBe(false);
    expect(etiketGorunur('GRANT_SUB', 'Abonelik')).toBe(false);
    expect(etiketGorunur('UNKNOWN', 'x')).toBe(false);
  });
});

describe('tier adı (iOS formatItemName / TierDisplayInfo)', () => {
  it.each([
    [0, 'Keyboard'],
    [3, '+3 Keyboard'],
    [10, 'Paragon Keyboard'],
    [13, 'Paragon +3 Keyboard'],
    [1010, 'Ancient Keyboard'],
    [1022, 'Ancient +12 Keyboard'],
    [11010, 'Primal Ancient Keyboard'],
    [-5, 'Keyboard'],
  ])('level %d → %s', (level, ad) => {
    expect(esyaAdi('Keyboard', level)).toBe(ad);
  });
  it('kademe sınırları sunucu aynası (10 · 1010 · 11010)', () => {
    expect(kademeBilgisi(9).tier).toBe('STANDARD');
    expect(kademeBilgisi(10).tier).toBe('PARAGON');
    expect(kademeBilgisi(1009).tier).toBe('PARAGON');
    expect(kademeBilgisi(1010).tier).toBe('ANCIENT');
    expect(kademeBilgisi(11009).tier).toBe('ANCIENT');
    expect(kademeBilgisi(11010).tier).toBe('PRIMAL_ANCIENT');
  });
});

describe('raf kurucu (iOS KazanimSicili.raf)', () => {
  it('üç hat, iOS sırasıyla; satın alınan · abonelik · bilinmeyen rafa düşmez', () => {
    const esyalar = [
      esya({ acquisition: 'EARNED_DROP', sourceLabel: 'LFA düşüşü · Ancient', level: 1010, name: 'Blade', masteryCount: 31, gildedAt: '2026-09-20T00:00:00.000Z' }),
      esya({ acquisition: 'EARNED_RANK', sourceLabel: null }),
      esya({ acquisition: 'EARNED_EVENT' }),
      esya({ acquisition: 'PURCHASED_GOLD', sourceLabel: 'x' }),
      esya({ acquisition: 'PURCHASED_CASH' }),
      esya({ acquisition: 'GRANT_SUB', sourceLabel: 'Abonelik' }),
      esya({ acquisition: null }),
    ];
    const raf = sicilRafi(esyalar);
    expect(Object.keys(raf)).toEqual([...SICIL_HATLARI]);
    expect(raf.dusus).toHaveLength(1);
    expect(raf.rutbe).toHaveLength(1);
    expect(raf.olay).toHaveLength(1);
    const [d] = raf.dusus;
    expect(d.ad).toBe('Ancient Blade');
    expect(d.kaynakEtiketi).toBe('LFA düşüşü · Ancient');
    expect(d.yaldizli).toBe(true);
    expect(d.zincirSayaci).toBe(31);
    expect(d.yazildi).toBe(gunYazisi(new Date('2026-09-12T10:00:00.000Z')));
    expect(raf.rutbe[0].kaynakEtiketi).toBeNull();
    expect(raf.rutbe[0].zincirSayaci).toBe(0);
    expect(notrAdet(esyalar)).toBe(4);
    expect(bosKaideVar(raf)).toBe(false);
  });

  it('okunamayan tarih uydurulmaz; boş kaide tespiti', () => {
    const raf = sicilRafi([esya({ acquisition: 'EARNED_DROP', createdAt: 'dün' })]);
    expect(raf.dusus[0].yazildi).toBeNull();
    expect(bosKaideVar(raf)).toBe(true);
    expect(bosKaideVar(sicilRafi([]))).toBe(true);
  });

  it('kapı haritası tek yerde: drop→LFA · rank→tahta · event KAPALI; boş kaide kapısı', () => {
    expect(kayitKapisi('dusus')).toBe('lfa');
    expect(kayitKapisi('rutbe')).toBe('siralamaTahtasi');
    expect(kayitKapisi('olay')).toBe('yok');
    expect(kapiAcikMi('yok')).toBe(false);
    expect(kapiYolu('lfa')).toBe('lfa');
    expect(kapiYolu('siralamaTahtasi')).toBe('leaderboards');
    expect(kapiYolu('yok')).toBeNull();
    expect(kaideKapisiYolu('rutbe')).toBe('leaderboards');
    expect(kaideKapisiYolu('dusus')).toBe('lfaPlay');
    expect(kaideKapisiYolu('olay')).toBe('lfaPlay');
  });

  it('hat ↔ kanal aynası: kanal kanıtı boş değil, ham değer eşleşir; anahtarlar tabloda', () => {
    for (const h of SICIL_HATLARI) {
      const t = SICIL_HAT_TANIMI[h];
      expect(t.kanalKaynagi).toBe(KOKEN_KANALLARI[t.kanal].sunucuYazari);
      expect(KOKEN_KANALLARI[t.kanal].ham).toBe(t.iz);
      for (const k of [t.adKey, t.kuralKey, t.bosBaslikKey, t.kapiKey]) expect(dt(k)).not.toBe(k);
    }
  });
});

describe('Localizable anahtarları (ana tablodan üretilen sekiz anahtar)', () => {
  it('EN ve TR üretilmiş tabloda; ham anahtar dönmez', () => {
    expect(LOCALIZABLE_ANAHTARLARI).toHaveLength(8);
    for (const k of LOCALIZABLE_ANAHTARLARI) {
      expect((trTablo as Record<string, string>)[k]).toBeDefined();
      expect(lt(k)).toBe((enTablo as Record<string, string>)[k]);
      expect(lt(k)).not.toBe(k);
    }
    const i = i18next as unknown as { language: string };
    i.language = 'tr';
    try {
      expect(lt('koken.gate.hint.rank')).toBe('Liderlik tablosunu açar'); // iOS 150 (72a330b9) KARAR 59 n
      expect(dt('sicil.title')).toBe('KAZANIM SİCİLİ');
    } finally {
      i.language = 'en';
    }
  });
  it('saydam: tema dizesine alfa (hex ve rgba)', () => {
    expect(saydam('#FFD700', 0.5)).toBe('rgba(255,215,0,0.5)');
    expect(saydam('rgba(0,0,0,0.2)', 0.5)).toBe('rgba(0,0,0,0.1)');
    expect(saydam('tuhaf', 0.5)).toBe('tuhaf');
  });
});

// ── Servis: envanter sayfa yürüyüşü ──────────────────────────────────────

const sayfa = (n: number, cursor?: string) => ({ data: Array.from({ length: n }, () => tel()), cursor });

describe('envanter okuması (iOS sayfalariYuru)', () => {
  beforeEach(() => {
    mockGet.mockReset();
    setUid('u1');
  });

  it('ilk sayfa limit=100; dolu sayfa + imleç → devam; eksik sayfa → dur', async () => {
    mockGet.mockResolvedValueOnce(sayfa(ENVANTER_SAYFA_BOYU, 'c1')).mockResolvedValueOnce(sayfa(3, 'c2'));
    const o = await envanterOku();
    expect(mockGet).toHaveBeenNthCalledWith(1, '/users/u1/items', { params: { limit: 100 } });
    expect(mockGet).toHaveBeenNthCalledWith(2, '/users/u1/items', { params: { limit: 100, cursor: 'c1' } });
    expect(mockGet).toHaveBeenCalledTimes(2);
    expect(o.veri?.uid).toBe('u1');
    expect(o.veri?.esyalar).toHaveLength(103);
  });

  it('dolu sayfa ama imleç yok → dur; tavan 50 sayfa', async () => {
    mockGet.mockResolvedValueOnce(sayfa(ENVANTER_SAYFA_BOYU));
    await envanterOku();
    expect(mockGet).toHaveBeenCalledTimes(1);
    mockGet.mockReset();
    mockGet.mockImplementation(async () => sayfa(ENVANTER_SAYFA_BOYU, 'hep'));
    const o = await envanterOku();
    expect(mockGet).toHaveBeenCalledTimes(ENVANTER_SAYFA_TAVANI);
    expect(o.veri?.esyalar).toHaveLength(ENVANTER_SAYFA_BOYU * ENVANTER_SAYFA_TAVANI);
  });

  it('HTTP hatası · ağ · biçimsiz satır · ikinci sayfanın düşmesi · oturumsuz: hepsi HATA, boş değil', async () => {
    mockGet.mockResolvedValueOnce({ data: undefined, error: { status: 503, message: 'down' } });
    expect((await envanterOku()).hata).toBe('down');
    mockGet.mockRejectedValueOnce(new Error('ağ yok'));
    expect((await envanterOku()).hata).toBe('ağ yok');
    mockGet.mockResolvedValueOnce({ data: [tel({ level: 'on' })] });
    const b = await envanterOku();
    expect(b.veri).toBeUndefined();
    expect(typeof b.hata).toBe('string');
    mockGet.mockResolvedValueOnce(sayfa(ENVANTER_SAYFA_BOYU, 'c1')).mockResolvedValueOnce({ data: undefined, error: { message: 'yarım' } });
    expect((await envanterOku()).hata).toBe('yarım');
    mockGet.mockReset();
    setUid(null);
    const s = await envanterOku();
    expect(s.hata).toBe('User not logged in');
    expect(mockGet).not.toHaveBeenCalled();
  });

  it('tel biçimi: eksik alanlar null olur; zorunlu alan yoksa sayfa biçimsiz', () => {
    const e = esyaCoz({ id: 'a', itemCode: 'X', quantity: 1, level: 0, consumable: false, name: 'X' });
    expect(e.acquisition).toBeNull();
    expect(e.masteryCount).toBeNull();
    expect(e.imageUrl).toBe('');
    expect(esyaSayfasiMi([{ id: 'a' }])).toBe(false);
    expect(esyaSayfasiMi({})).toBe(false);
    expect(esyaSayfasiMi([])).toBe(true);
  });
});

// ── Ekran ────────────────────────────────────────────────────────────────

const metinler = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAllByType(Text).map(t => [t.props.children].flat().join(''));
const bul = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => typeof n.type === 'string' && n.props?.testID === id);
const idVar = (r: ReactTestRenderer.ReactTestRenderer, id: string) => bul(r, id).length > 0;
const bas = async (r: ReactTestRenderer.ReactTestRenderer, id: string, sira = 0) => {
  const n = r.root.findAll(x => x.props?.testID === id && typeof x.props.onPress === 'function')[sira];
  expect(n).toBeDefined();
  await act(async () => n.props.onPress());
};
const HAM_ANAHTAR = /^(sicil|kanit|stats|koken)\.[a-z]/;
const hamYok = (r: ReactTestRenderer.ReactTestRenderer) => {
  expect(metinler(r).filter(x => HAM_ANAHTAR.test(x))).toEqual([]);
  const etiketler = r.root
    .findAll(n => typeof n.type === 'string' && (n.props?.accessibilityLabel || n.props?.accessibilityHint))
    .flatMap(n => [n.props.accessibilityLabel, n.props.accessibilityHint])
    .filter((x): x is string => typeof x === 'string');
  expect(etiketler.filter(x => HAM_ANAHTAR.test(x))).toEqual([]);
};

let renk: ReturnType<typeof useTema>['renk'];
const TemaOku = () => {
  renk = useTema().renk;
  return null;
};

let son: ReactTestRenderer.ReactTestRenderer | undefined;
afterEach(() => {
  act(() => son?.unmount());
  son = undefined;
});

const kur = async () => {
  act(() => useEnvanterDeposu.getState().sifirla());
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(
      <>
        <TemaOku />
        <SicilEkrani />
      </>,
    );
  });
  son = r;
  return r;
};

const VERI = () => [
  tel({ id: 'd1', acquisition: 'EARNED_DROP', sourceLabel: 'LFA düşüşü · Ancient', level: 1010, name: 'Blade', masteryCount: 31, gildedAt: '2026-09-20T00:00:00.000Z' }),
  tel({ id: 'e1', acquisition: 'EARNED_EVENT', name: 'Fire Master' }),
  tel({ id: 'p1', acquisition: 'PURCHASED_GOLD', name: 'Scroll' }),
];

describe('SicilEkrani', () => {
  beforeEach(() => {
    mockGet.mockReset();
    mockGit.mockReset();
    setUid('u1');
  });

  it('kendi hesabının envanterini okur', async () => {
    mockGet.mockResolvedValue({ data: VERI() });
    await kur();
    expect(mockGet).toHaveBeenCalledWith('/users/u1/items', { params: { limit: 100 } });
  });

  it('veri: dolu kaide satırları + sayaç + etiket + yaldız; boş kaide hedefi; raf cümlesi bir kez; nötr özet', async () => {
    mockGet.mockResolvedValue({ data: VERI() });
    const r = await kur();
    const m = metinler(r);
    expect(m).toContain(dt('sicil.title'));
    expect(m).toContain(dt('sicil.subtitle'));
    expect(bul(r, 'sicil-satir').length).toBe(2);
    expect(m).toContain('Ancient Blade');
    expect(m).toContain('Fire Master');
    expect(m).not.toContain('Scroll');
    expect(m).toContain(dtf('sicil.count.format', 1));
    expect(m).toContain('LFA düşüşü · Ancient');
    expect(bul(r, 'sicil-satir-yaldiz').length).toBe(1);
    // Rütbe kaidesi boş: başlık + kural + kapı; altın hedef çerçevesi.
    expect(idVar(r, 'sicil-bos-baslik-rutbe')).toBe(true);
    expect(m).toContain(dt('sicil.rule.rank'));
    expect(m).toContain(dt('sicil.gate.board'));
    const [rutbe] = bul(r, 'sicil-kaide-rutbe');
    expect([rutbe.props.style].flat(3)).toContainEqual(expect.objectContaining({ borderColor: saydam(renk.brandGold, 0.3) }));
    // Kural dolu kaidede de yazılı.
    expect(m).toContain(dt('sicil.rule.drop'));
    expect(m.filter(x => x === dt('sicil.empty.shelfFree')).length).toBe(1);
    expect(m).toContain(dtf('sicil.neutral.count', 1));
    expect(m).toContain(dt('sicil.mantra'));
    expect(idVar(r, 'sicil-hata')).toBe(false);
    hamYok(r);
  });

  it('boş raf (yalnız satın alınan): üç boş başlık — event kendi başlığıyla; raf cümlesi TEK', async () => {
    mockGet.mockResolvedValue({ data: [tel({ acquisition: 'PURCHASED_CASH' }), tel({ acquisition: 'UNKNOWN' })] });
    const r = await kur();
    const m = metinler(r);
    expect(bul(r, 'sicil-satir').length).toBe(0);
    expect(m.filter(x => x === dt('sicil.empty.title')).length).toBe(2);
    expect(m.filter(x => x === dt('sicil.empty.event.title')).length).toBe(1);
    expect(m.filter(x => x === dt('sicil.empty.shelfFree')).length).toBe(1);
    expect(m).toContain(dtf('sicil.neutral.count', 2));
    expect(idVar(r, 'sicil-sayac-dusus')).toBe(false);
    hamYok(r);
  });

  it('hata: sunucunun cümlesi; "henüz kazanılmadı" ve raf cümlesi DENMEZ; kural + kapı yaşar', async () => {
    mockGet.mockResolvedValue({ data: undefined, error: { status: 503, message: 'down' } });
    const r = await kur();
    const m = metinler(r);
    expect(idVar(r, 'sicil-hata')).toBe(true);
    expect(m).toContain('down');
    expect(m).not.toContain(dt('sicil.empty.title'));
    expect(m).not.toContain(dt('sicil.empty.event.title'));
    expect(m).not.toContain(dt('sicil.empty.shelfFree'));
    expect(idVar(r, 'sicil-notr')).toBe(false);
    for (const h of SICIL_HATLARI) expect(m).toContain(dt(SICIL_HAT_TANIMI[h].kuralKey));
    expect(idVar(r, 'sicil-kapi-rutbe')).toBe(true);
    hamYok(r);
  });

  it('boş kaidenin kapısı: rütbe → tahta, drop/event → LFA PLAY', async () => {
    mockGet.mockResolvedValue({ data: [] });
    const r = await kur();
    await bas(r, 'sicil-kapi-rutbe');
    expect(mockGit).toHaveBeenLastCalledWith('Leaderboard', undefined);
    await bas(r, 'sicil-kapi-dusus');
    expect(mockGit).toHaveBeenLastCalledWith('LFAMiniScreen', undefined);
    await bas(r, 'sicil-kapi-olay');
    expect(mockGit).toHaveBeenLastCalledWith('LFAMiniScreen', undefined);
  });

  it('kayıt perdesi (drop): alanlar, yaldız, kapı — rota perde KAPANINCA itilir', async () => {
    mockGet.mockResolvedValue({ data: VERI() });
    const r = await kur();
    await bas(r, 'sicil-satir', 0);
    const perde = r.root.findByType(Modal);
    expect(perde.props.visible).toBe(true);
    const m = metinler(r);
    expect(m).toContain(dt('sicil.detail.subtitle'));
    expect(bul(r, 'sicil-alan-kanit-deger')[0].props.children).toBe(dt('sicil.line.drop'));
    expect(bul(r, 'sicil-alan-kayit-deger')[0].props.children).toBe('IT FELL WHEN THE CHAIN CLOSED.');
    const [kanal] = bul(r, 'sicil-alan-kanal-deger');
    expect(kanal.props.children).toBe('LFA düşüşü · Ancient');
    expect([kanal.props.style].flat(3)).toContainEqual({ color: renk.brandGold });
    expect(bul(r, 'sicil-alan-yazildi-deger')[0].props.children).toBe(gunYazisi(new Date('2026-09-12T10:00:00.000Z')));
    expect(m).toContain(dtf('sicil.gild.count', 31));
    expect(m).toContain(dt('sicil.gild.rule'));
    const [kapi] = bul(r, 'sicil-perde-kapi');
    expect(kapi.props.accessibilityHint).toBe('Opens LFA');
    hamYok(r);
    await bas(r, 'sicil-perde-kapi');
    expect(r.root.findByType(Modal).props.visible).toBe(false);
    expect(mockGit).not.toHaveBeenCalled(); // perde kapanmadan rota yok
    await act(async () => r.root.findByType(Modal).props.onDismiss());
    expect(mockGit).toHaveBeenCalledWith('LFA', undefined);
    // Kapı bir kez yürür.
    await act(async () => r.root.findByType(Modal).props.onDismiss());
    expect(mockGit).toHaveBeenCalledTimes(1);
  });

  it('kayıt perdesi (event): kapı ÇİZİLMEZ, kapının arkada kaldığı yazılır; kapatınca rota yok', async () => {
    mockGet.mockResolvedValue({ data: VERI() });
    const r = await kur();
    await bas(r, 'sicil-satir', 1);
    expect(idVar(r, 'sicil-perde-kapi')).toBe(false);
    expect(idVar(r, 'sicil-perde-kapali')).toBe(true);
    expect(metinler(r)).toContain(dt('sicil.detail.closed'));
    expect(idVar(r, 'sicil-perde-yaldiz')).toBe(false);
    await bas(r, 'sicil-perde-kapat');
    await act(async () => r.root.findByType(Modal).props.onDismiss());
    expect(mockGit).not.toHaveBeenCalled();
  });

  it('etiketsiz satır: KANAL alanı eksikliği nötr dille yazar (uydurma etiket yok)', async () => {
    mockGet.mockResolvedValue({ data: [tel({ acquisition: 'EARNED_RANK', sourceLabel: null, createdAt: null })] });
    const r = await kur();
    await bas(r, 'sicil-satir');
    const [kanal] = bul(r, 'sicil-alan-kanal-deger');
    expect(kanal.props.children).toBe(dt('sicil.detail.noLabel'));
    expect([kanal.props.style].flat(3)).toContainEqual({ color: renk.soluk });
    expect(idVar(r, 'sicil-alan-yazildi')).toBe(false);
    expect(bul(r, 'sicil-perde-kapi')[0].props.accessibilityHint).toBe('Opens the leaderboard');
  });

  it('Android: Modal onDismiss çağırmaz — kapı perde görünmez olunca yürür (rütbe → tahta)', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    try {
      mockGet.mockResolvedValue({ data: [tel({ acquisition: 'EARNED_RANK' })] });
      const r = await kur();
      await bas(r, 'sicil-satir');
      await bas(r, 'sicil-perde-kapi');
      expect(mockGit).toHaveBeenCalledWith('Leaderboard', undefined);
    } finally {
      jest.restoreAllMocks();
    }
  });

  it('başka hesabın envanteri ekrana düşmez', async () => {
    mockGet.mockResolvedValue({ data: VERI() });
    const r = await kur();
    expect(bul(r, 'sicil-satir').length).toBe(2);
    mockGet.mockReset();
    mockGet.mockResolvedValue({ data: [] });
    await act(async () => setUid('u2'));
    expect(bul(r, 'sicil-satir').length).toBe(0);
  });

  it('geri tuşu yığından çıkar', async () => {
    mockGet.mockResolvedValue({ data: [] });
    const r = await kur();
    act(() => r.root.find(n => n.props?.testID === 'sk-defter-sicil-geri' && !!n.props.onPress).props.onPress());
    expect(mockGeri).toHaveBeenCalled();
  });
});
