/**
 * Blok 519-d1 · TRAIN — P02 `GET /sinyaller` döngüsü ve oynatıcı tazelemesinin
 * davranış kilidi (Fable denetimi DÜZELT 6). Sahte saat + gerçek effect'ler:
 *  · arkada/odak dışı istek yok · öne gelişte tek istek · kalıcı hata (kodsuz 404) biter
 *  · unmount zamanlayıcı bırakmaz · azalan `kalanMs` sel doğurmaz (15 sn aralık)
 *  · hata eski veriyi siler · eski cevap yazılmaz · uid değişince sıfırlanır
 *  · kişisel süre satırı (iOS `SKKisiselSureSatiri`).
 */
import React from 'react';

jest.mock('../../../../services/apiClient', () => ({
  apiClient: { get: jest.fn(), post: jest.fn() },
}));
jest.mock('i18next', () => ({ language: 'en', exists: () => false, t: (k: string) => k }));
// R-9: P02 artık grafik çizer (iOS `SKTrainGrafigi`); grafik kendi testinde (`grafik.test`), burada çizim yok.
jest.mock('../grafik/TrainGrafigi', () => ({ TrainGrafigi: () => null }));
const mockNav: { odakta: boolean; odak: (() => void) | null; baglam: unknown } = { odakta: true, odak: null, baglam: null };
// Oynatıcının kalıba verdiği bağlam yakalanır (turAc'ı bugün hiçbir kalıp çağırmaz); çizim gerçek kalıptır.
jest.mock('../kalip/kayit', () => {
  const asil = jest.requireActual('../kalip/kayit');
  return { ...asil, KalipGorunumu: (p: { baglam: unknown }) => { mockNav.baglam = p.baglam; return asil.KalipGorunumu(p); } };
});
jest.mock('@react-navigation/native', () => {
  const R = require('react');
  return {
    useIsFocused: () => mockNav.odakta,
    useRoute: () => ({ params: { id: 'P02' } }),
    useNavigation: () => ({ goBack: jest.fn(), navigate: jest.fn() }),
    useFocusEffect: (cb: () => void) => { mockNav.odak = cb; R.useEffect(cb, [cb]); },
  };
});

import ReactTestRenderer, { act } from 'react-test-renderer';
import { AppState, type AppStateStatus } from 'react-native';
import { apiClient } from '../../../../services/apiClient';
import { fx } from '../../../fx/fx';
import { useAuthStore } from '../../../../store/authStore';
import { KalipSinyal, KisiselSureSatiri, kisiselSureMetni } from '../kalip/KalipSinyal';
import { DersOynatici } from '../DersOynatici';
import { seferCoz, type AcikSinyal, type Sefer, type Tur } from '../tipler';
import type { KalipBaglami } from '../kalip/kayit';

const api = apiClient as unknown as Record<'get' | 'post', jest.Mock>;

// ── Fikstürler (Server biçimi; train.test.tsx ile aynı) ──────────────────

const tur = (o: Partial<Tur> = {}): Tur => ({
  id: 't1', sira: 1, kalip: 'sinyal-seferi', durum: 'ACIK', sembol: 'BTCUSDT', aralik: '15m', acilisMumMs: null,
  kapanisMumMs: null, karar: { yon: 'LONG' }, sonuc: null, netP1x: null, ucretP1x: 12, oyuncuKarari: true, kararAni: null,
  kapatan: null, sinyalId: null, olusturuldu: '2026-10-27T10:00:00.000Z', kapandi: null, dolumlar: [], gorunurDurum: null,
  ...o,
});
const sefer = (o: Partial<Sefer> = {}): Sefer => ({
  id: 's1', dersId: 'P02', durum: 'ACIK', baslangicP1x: 0, bakiyeP1x: 0, hedefTur: 30, bitenTur: 0,
  acildi: '2026-10-27T10:00:00.000Z', bitti: null, turlar: [], karne: null, siradakiTur: null, ...o,
});
const onizleme = (riskYuzde: number) => ({
  riskYuzde, riskP1x: riskYuzde * 100, sl: 100, tp: 110, adet: 0.01, stopNetP1x: -riskYuzde * 100, hedefNetP1x: 200,
  stopUcretP1x: 5, kaldiracKati: 1.2,
});
const sinyal = (o: Partial<AcikSinyal> = {}): AcikSinyal => ({
  tur: tur({ durum: 'BEKLIYOR' }),
  sinyal: { id: 'g1', dersId: 'P02', sembol: 'BTCUSDT', aralik: '15m', mumMs: 0, yon: 'LONG', pencereBitis: 'x', kural: { n: 20 }, olusturuldu: 'x' },
  kisiselBitis: 'x', kalanMs: 120_000, kesme: 'close', bakiyeP1x: 0, canli: { fiyat: 100, zaman: 'x' },
  onizleme: [onizleme(1), onizleme(2)], risk: { min: 0.5, max: 3, adim: 0.5, cipler: [1, 2], son: 2 },
  kesmeSecenekleri: [], olcum: { n: 2, gereken: 5 }, kisiselSure: null, ...o,
});
const kart = { id: 'P02', baslik: 'Pick your risk', vaat: 'Survive 30 trades', kalip: 'sinyal-seferi', tur: 'KARAR',
  yol: 'temel', sure: { aralik: '15m', tur: 30 }, kaynakIzleri: ['a'], oyuncuDurumu: 'devam', kosul: null, sunucuAcar: true,
  nasilCalisir: ['20-candle breakout, 15m'], sabitler: {} };
const ders = { ...kart } as never;

// ── Ortam: AppState dinleyicisi elde, sahte saat ─────────────────────────

let dinleyiciler: Array<(s: AppStateStatus) => void> = [];
const durumYaz = (s: AppStateStatus) => {
  Object.defineProperty(AppState, 'currentState', { value: s, configurable: true, writable: true });
};
const oneGel = async (s: AppStateStatus) => {
  durumYaz(s);
  await act(async () => { dinleyiciler.forEach(f => f(s)); });
  await bosalt();
};
/** Bekleyen söz zincirlerini (await → setState → effect) sahte saat ilerlemeden boşalt. */
const bosalt = async () => {
  for (let i = 0; i < 8; i++) await act(async () => { await Promise.resolve(); });
};
const ilerle = async (ms: number) => {
  await act(async () => { await jest.advanceTimersByTimeAsync(ms); });
  await bosalt();
};
const sinyalCagrisi = () => api.get.mock.calls.filter(c => c[0] === '/sk/train/sinyaller').length;
const metin = (r: ReactTestRenderer.ReactTestRenderer) => JSON.stringify(r.toJSON());
const idVar = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAllByProps({ testID: id }).length > 0;

beforeEach(() => {
  jest.useFakeTimers();
  api.get.mockReset();
  api.post.mockReset();
  dinleyiciler = [];
  jest.spyOn(AppState, 'addEventListener').mockImplementation(((_: string, f: (s: AppStateStatus) => void) => {
    dinleyiciler.push(f);
    return { remove: () => { dinleyiciler = dinleyiciler.filter(x => x !== f); } };
  }) as never);
  durumYaz('active');
  mockNav.odakta = true;
  useAuthStore.setState({ user: { uid: 'oyuncu-a' } as never });
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const p02 = async (s: Sefer = sefer({ turlar: [tur({ durum: 'BEKLIYOR' })] })) => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(
      <KalipSinyal baglam={{
        ders, sefer: s, tur: null, turAc: async () => null, kararVer: async () => null, okumaHatasi: null, yenidenSor: () => undefined,
        etkin: true, onizleme: async () => ({ hata: { tur: 'bulunamadi' } }), gorunurDurum: null, sunucuAcar: true,
      }} />,
    );
  });
  await bosalt();
  return r;
};

// ── P02 döngüsü ──────────────────────────────────────────────────────────

describe('P02 GET /sinyaller döngüsü (görüldü sözleşmesi)', () => {
  it('(1) uygulama arkadayken hiç sorulmaz; odak dışıyken de', async () => {
    api.get.mockResolvedValue({ data: [sinyal()] });
    durumYaz('background');
    const r = await p02();
    await ilerle(120_000);
    expect(sinyalCagrisi()).toBe(0);
    await act(async () => { r.unmount(); });

    durumYaz('active');
    mockNav.odakta = false;
    const r2 = await p02();
    await ilerle(120_000);
    expect(sinyalCagrisi()).toBe(0);
    await act(async () => { r2.unmount(); });
  });

  it('(2) arka plan → active: tam bir istek (sahte saat ilerlemeden)', async () => {
    api.get.mockResolvedValue({ data: [sinyal()] });
    durumYaz('background');
    const r = await p02();
    await oneGel('active');
    expect(sinyalCagrisi()).toBe(1);
    // Arkaya düşünce döngü durur: zamanlayıcı dolsa da yeni istek yok.
    await oneGel('background');
    await ilerle(120_000);
    expect(sinyalCagrisi()).toBe(1);
    await act(async () => { r.unmount(); });
  });

  it('(3) kodsuz 404 (modül kapalı) kalıcıdır: ilk cevaptan sonra istek yok', async () => {
    api.get.mockResolvedValue({ error: { status: 404, message: 'Not Found' } });
    const r = await p02();
    expect(sinyalCagrisi()).toBe(1);
    await ilerle(300_000);
    expect(sinyalCagrisi()).toBe(1);
    expect(metin(r)).toContain('NOT OPEN ON THIS SERVER');
    await act(async () => { r.unmount(); });
  });

  it('(4) unmount bekleyen zamanlayıcı bırakmaz (bileşenin kurduğu her setTimeout/setInterval temizlenir)', async () => {
    // `jest.getTimerCount()` React/RN çekirdeğinin iç zamanlayıcılarını da sayar (ölçüldü: unmount
    // sonrası 10, hepsi çekirdekte); bu yüzden bileşen tarafındaki kurma/temizleme çiftleri izlenir.
    const acik = new Set<unknown>();
    const asil = { st: global.setTimeout, si: global.setInterval, ct: global.clearTimeout, ci: global.clearInterval };
    global.setTimeout = ((...a: Parameters<typeof setTimeout>) => { const id = asil.st(...a); acik.add(id); return id; }) as typeof setTimeout;
    global.setInterval = ((...a: Parameters<typeof setInterval>) => { const id = asil.si(...a); acik.add(id); return id; }) as typeof setInterval;
    global.clearTimeout = ((id: Parameters<typeof clearTimeout>[0]) => { acik.delete(id); asil.ct(id); }) as typeof clearTimeout;
    global.clearInterval = ((id: Parameters<typeof clearInterval>[0]) => { acik.delete(id); asil.ci(id); }) as typeof clearInterval;
    try {
      api.get.mockResolvedValue({ data: [sinyal()] });
      const r = await p02();
      expect(acik.size).toBeGreaterThan(0); // döngü + geri sayım kurulu
      await act(async () => { r.unmount(); });
      expect(acik.size).toBe(0);
      await ilerle(60_000);
      expect(sinyalCagrisi()).toBe(1);
    } finally {
      Object.assign(global, { setTimeout: asil.st, setInterval: asil.si, clearTimeout: asil.ct, clearInterval: asil.ci });
    }
  });

  it('(5) her cevapta azalan kalanMs sel doğurmaz: 15 sn aralık (denetçinin sel testi)', async () => {
    let n = 0;
    api.get.mockImplementation(async () => ({ data: [sinyal({ kalanMs: 120_000 - 250 * ++n })] }));
    const r = await p02();
    expect(sinyalCagrisi()).toBe(1);
    await bosalt();
    expect(sinyalCagrisi()).toBe(1);
    const sayilar: number[] = [];
    for (let i = 0; i < 4; i++) {
      await ilerle(15_000);
      sayilar.push(sinyalCagrisi());
    }
    expect(sayilar).toEqual([2, 3, 4, 5]);
    await act(async () => { r.unmount(); });
  });

  it('(D4) uid değişimi sırasında uçan girişin hatası yeni oyuncunun P02 kartında satır doğurmaz, tuş meşgul kalmaz', async () => {
    api.get.mockResolvedValue({ data: [sinyal()] });
    let kararCoz!: (h: unknown) => void;
    const kararVer = () => new Promise(res => { kararCoz = res; });
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      r = ReactTestRenderer.create(
        <KalipSinyal baglam={{ ders, sefer: sefer({ turlar: [tur({ durum: 'BEKLIYOR' })] }), tur: null, turAc: async () => null, kararVer } as never} />,
      );
    });
    await bosalt();
    await act(async () => { r.root.findByProps({ testID: 'train-p02-giris' }).props.basildi(); });
    expect(kararCoz).toBeDefined();
    await act(async () => { useAuthStore.setState({ user: { uid: 'oyuncu-b' } as never }); });
    await bosalt();
    await act(async () => { kararCoz({ tur: 'gecersizKarar' }); });
    await bosalt();
    expect(metin(r)).not.toContain('That choice is not valid for this round.');
    expect(r.root.findByProps({ testID: 'train-p02-giris' }).props.acik).toBe(true);
    await act(async () => { r.unmount(); });
  });

  it('(R) teklif yok → sıradaki tur anına göre bekler; teklif gelince 15 sn ritmi', async () => {
    const siradaki = new Date(Date.now() + 40_000).toISOString();
    api.get.mockResolvedValueOnce({ data: [] });
    api.get.mockResolvedValue({ data: [sinyal()] });
    const r = await p02(sefer({ siradakiTur: siradaki, turlar: [] }));
    expect(sinyalCagrisi()).toBe(1);
    // Bekleme = sıradaki an + 5 sn = 45 sn (60 sn tavanı değil, 15 sn değil).
    await ilerle(44_000);
    expect(sinyalCagrisi()).toBe(1);
    await ilerle(1_000);
    expect(sinyalCagrisi()).toBe(2);
    expect(idVar(r, 'train-p02-karar')).toBe(true);
    // Teklif geldi: artık 15 sn (kalanMs 120 sn'den küçük olan).
    await ilerle(14_000);
    expect(sinyalCagrisi()).toBe(2);
    await ilerle(1_000);
    expect(sinyalCagrisi()).toBe(3);
    await act(async () => { r.unmount(); });
  });

  it('(B) okuma hatası eski teklifi siler: karar kartı kalkar, hata satırı çizilir', async () => {
    api.get.mockResolvedValueOnce({ data: [sinyal()] });
    const r = await p02();
    expect(idVar(r, 'train-p02-karar')).toBe(true);
    api.get.mockResolvedValue({ error: { status: 503 } });
    await ilerle(15_000);
    expect(idVar(r, 'train-p02-karar')).toBe(false);
    expect(metin(r)).toContain('OFFLINE · NOT CONNECTED');
    expect(metin(r)).not.toContain('BTCUSDT');
    await act(async () => { r.unmount(); });
  });

  it('(C) eski cevap yazılmaz: sonra biten ilk istek yeni cevabın üstüne yazamaz', async () => {
    let coz1!: (v: unknown) => void;
    api.get.mockImplementationOnce(() => new Promise(res => { coz1 = res; }));
    const r = await p02();
    // İkinci istek (kullanıcı öne geldi) teklif yok der; ilk istek SONRA eski teklifle döner.
    api.get.mockResolvedValue({ data: [] });
    await oneGel('background');
    await oneGel('active');
    expect(sinyalCagrisi()).toBe(2);
    await act(async () => { coz1({ data: [sinyal()] }); });
    await bosalt();
    expect(idVar(r, 'train-p02-karar')).toBe(false);
    await act(async () => { r.unmount(); });
  });

  it('(D) uid değişince teklif ve seçimler düşer, yeni oyuncu için yeniden sorulur', async () => {
    api.get.mockResolvedValue({ data: [sinyal()] });
    const r = await p02();
    await act(async () => { r.root.findByProps({ testID: 'train-p02-risk-1' }).props.basildi(); });
    let coz!: (v: unknown) => void;
    api.get.mockImplementation(() => new Promise(res => { coz = res; }));
    await act(async () => { useAuthStore.setState({ user: { uid: 'oyuncu-b' } as never }); });
    await bosalt();
    expect(idVar(r, 'train-p02-karar')).toBe(false);
    expect(sinyalCagrisi()).toBe(2);
    await act(async () => { coz({ data: [sinyal()] }); });
    await bosalt();
    // Yeni oyuncuda seçim yok → son risk (2) çizilir, 1 değil.
    const cip2 = r.root.findByProps({ testID: 'train-p02-risk-2' });
    const cip1 = r.root.findByProps({ testID: 'train-p02-risk-1' });
    expect(cip2.props.renk).not.toBe(cip1.props.renk);
    expect(metin(r)).toContain('$2.00');
    expect(metin(r)).not.toContain('$1.00');
    await act(async () => { r.unmount(); });
  });
});

// ── Kişisel süre (iOS SKKisiselSureSatiri) ───────────────────────────────

describe('P02 kişisel süre satırı', () => {
  it('ölçüm varsa ortalama · medyan sunucudan; yoksa —', async () => {
    expect(kisiselSureMetni({ olcum: 7, ortalamaMs: 41_000, medyanMs: 38_000 })).toBe('AVG 41s · MEDIAN 38s');
    expect(kisiselSureMetni(null)).toBe('—');
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { r = ReactTestRenderer.create(<KisiselSureSatiri sure={{ olcum: 7, ortalamaMs: 41_000, medyanMs: 38_000 }} />); });
    expect(metin(r)).toContain('7 ENTRIES MEASURED');
    expect(metin(r)).toContain('YOUR SIGNAL-TO-ENTRY TIME');
    await act(async () => { r.unmount(); });
  });

  it('P02 karar kartında yalnız kisiselSure geldiğinde çizilir', async () => {
    api.get.mockResolvedValue({ data: [sinyal()] });
    const r = await p02();
    expect(idVar(r, 'train-p02-kisisel-sure')).toBe(false);
    await act(async () => { r.unmount(); });
    api.get.mockResolvedValue({ data: [sinyal({ kisiselSure: { olcum: 5, ortalamaMs: 90_000, medyanMs: 61_000 } })] });
    const r2 = await p02();
    expect(idVar(r2, 'train-p02-kisisel-sure')).toBe(true);
    expect(metin(r2)).toContain('AVG 1m · MEDIAN 1m');
    await act(async () => { r2.unmount(); });
  });
});

// ── Oynatıcı tazelemesi ──────────────────────────────────────────────────

describe('Ders oynatıcısı: hata · yarış · oturum', () => {
  const kurOynatici = async (seferGet: (id: string) => Promise<unknown>) => {
    api.get.mockImplementation(async (yol: string) => {
      if (yol === '/sk/train/dersler/P02') return { data: kart };
      if (yol === '/sk/train/sinyaller') return { data: [] };
      if (yol.startsWith('/sk/train/sefer/')) return seferGet(yol.slice('/sk/train/sefer/'.length));
      return { error: { status: 404 } };
    });
    api.post.mockImplementation(async () => ({ data: sefer({ turlar: [tur()] }) }));
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { r = ReactTestRenderer.create(<DersOynatici />); });
    await bosalt();
    return r;
  };
  const seferGetSayisi = () => api.get.mock.calls.filter(c => String(c[0]).startsWith('/sk/train/sefer/')).length;

  it('(B) R-A · iOS 535-a: tazeleme hatası seferi SİLMEZ; tek satır şeritte, ritim durur; dokunuş ve öne geliş yeniden sorar', async () => {
    let hata = false;
    const r = await kurOynatici(async () => (hata ? { error: { status: 503 } } : { data: sefer({ turlar: [tur()] }) }));
    expect(idVar(r, 'train-basla')).toBe(false);
    expect(idVar(r, 'train-yeniden-sor')).toBe(false);
    hata = true;
    await ilerle(15_000);
    expect(seferGetSayisi()).toBe(1);
    // Sefer yerinde (bayat değil: sebep satırı söyler), START dönmez; bağlam okuma hatasını kalıba taşır.
    expect(idVar(r, 'train-basla')).toBe(false);
    expect(idVar(r, 'train-tur-durumu')).toBe(true);
    expect(metin(r)).toContain('OFFLINE · NOT CONNECTED');
    expect((mockNav.baglam as { okumaHatasi: unknown }).okumaHatasi).toEqual({ tur: 'ulasilamadi' });
    // Hata ritmi durdurur (sel yok).
    await ilerle(120_000);
    expect(seferGetSayisi()).toBe(1);
    // Satıra dokunuş: önce tazeler, okuma dönünce satır ve okuma hatası düşer, ritim yeniden kurulur.
    hata = false;
    const post = api.post.mock.calls.length;
    await act(async () => { r.root.findByProps({ testID: 'train-yeniden-sor' }).props.onPress(); });
    await bosalt();
    expect(seferGetSayisi()).toBe(2);
    expect(idVar(r, 'train-yeniden-sor')).toBe(false);
    expect(metin(r)).not.toContain('OFFLINE · NOT CONNECTED');
    expect((mockNav.baglam as { okumaHatasi: unknown }).okumaHatasi).toBeNull();
    await ilerle(15_000);
    expect(seferGetSayisi()).toBe(3);
    // Öne geliş de (sefer varken) POST değil GET ile sorar.
    hata = true;
    await ilerle(15_000);
    expect(seferGetSayisi()).toBe(4);
    hata = false;
    await oneGel('background');
    await oneGel('active');
    expect(seferGetSayisi()).toBe(5);
    expect(api.post.mock.calls.length).toBe(post);
    expect(idVar(r, 'train-yeniden-sor')).toBe(false);
    await act(async () => { r.unmount(); });
  });

  it('(E) R-A · Blok 527: ritim yalnız ekranda + öndeyken; arkada ya da odak dışıyken GET /sefer yok', async () => {
    const r = await kurOynatici(async () => ({ data: sefer({ turlar: [tur()] }) }));
    await ilerle(15_000);
    expect(seferGetSayisi()).toBe(1);
    await oneGel('background');
    await ilerle(120_000);
    expect(seferGetSayisi()).toBe(1);
    expect((mockNav.baglam as { etkin: boolean }).etkin).toBe(false);
    await oneGel('active'); // öne geliş önce tazeler
    expect(seferGetSayisi()).toBe(2);
    expect((mockNav.baglam as { etkin: boolean }).etkin).toBe(true);
    mockNav.odakta = false;
    await act(async () => { r.update(<DersOynatici />); });
    await bosalt();
    await ilerle(120_000);
    expect(seferGetSayisi()).toBe(2);
    mockNav.odakta = true;
    await act(async () => { r.unmount(); });
  });

  it('(F) R-A · Blok 532: turu sunucu açan derste (kart sunucuAcar) tur yokken de 15 sn; açmayan derste ritim durur', async () => {
    const say = async (sunucuAcar: boolean) => {
      api.get.mockReset();
      api.get.mockImplementation(async (yol: string) => {
        if (yol === '/sk/train/dersler/P02') return { data: { ...kart, sunucuAcar } };
        if (yol === '/sk/train/sinyaller') return { data: [] };
        if (yol.startsWith('/sk/train/sefer/')) return { data: sefer() };
        return { error: { status: 404 } };
      });
      api.post.mockImplementation(async () => ({ data: sefer() }));
      let r!: ReactTestRenderer.ReactTestRenderer;
      await act(async () => { r = ReactTestRenderer.create(<DersOynatici />); });
      await bosalt();
      expect((mockNav.baglam as { sunucuAcar: boolean }).sunucuAcar).toBe(sunucuAcar);
      await ilerle(45_000);
      const n = seferGetSayisi();
      await act(async () => { r.unmount(); });
      return n;
    };
    expect(await say(true)).toBe(3);
    expect(await say(false)).toBe(0);
  });

  it('(C) sonra dönen eski tazeleme cevabı yeniyi ezmez', async () => {
    const bekleyen: Array<(v: unknown) => void> = [];
    let ani = true;
    const r = await kurOynatici(() => (ani
      ? Promise.resolve({ data: sefer({ turlar: [tur()] }) })
      : new Promise(res => { bekleyen.push(res); })));
    ani = false;
    await ilerle(15_000); // 1. tazeleme uçta
    await oneGel('background');
    await oneGel('active'); // 2. tazeleme uçta
    expect(bekleyen).toHaveLength(2);
    // Yeni (2.) cevap: tur kapandı. Eski (1.) cevap sonra gelir ve açık tur der.
    await act(async () => { bekleyen[1]({ data: sefer({ durum: 'BITTI', turlar: [tur({ durum: 'KAPANDI', netP1x: 100 })] }) }); });
    await bosalt();
    expect(idVar(r, 'train-yeni-sefer')).toBe(true);
    await act(async () => { bekleyen[0]({ data: sefer({ turlar: [tur()] }) }); });
    await bosalt();
    expect(idVar(r, 'train-yeni-sefer')).toBe(true);
    await act(async () => { r.unmount(); });
  });

  it('(D) uid değişince sefer, hata ve uçan cevap düşer; ders yeni oyuncu için baştan okunur', async () => {
    const bekleyen: Array<(v: unknown) => void> = [];
    let ani = true;
    const r = await kurOynatici(() => (ani
      ? Promise.resolve({ data: sefer({ turlar: [tur()] }) })
      : new Promise(res => { bekleyen.push(res); })));
    ani = false;
    await ilerle(15_000);
    expect(bekleyen).toHaveLength(1);
    const post = api.post.mock.calls.length;
    api.post.mockImplementation(() => new Promise(() => undefined)); // yeni oyuncunun seferi henüz gelmedi
    await act(async () => { useAuthStore.setState({ user: { uid: 'oyuncu-b' } as never }); });
    await bosalt();
    expect(idVar(r, 'train-basla')).toBe(true);
    expect(api.post.mock.calls.length).toBe(post + 1);
    // Önceki oyuncunun uçan cevabı yazılmaz.
    await act(async () => { bekleyen[0]({ data: sefer({ durum: 'BITTI', turlar: [tur({ durum: 'KAPANDI', netP1x: 100 })] }) }); });
    await bosalt();
    expect(idVar(r, 'train-yeni-sefer')).toBe(false);
    expect(idVar(r, 'train-basla')).toBe(true);
    await act(async () => { r.unmount(); });
  });

  it('(D) önceki oyuncunun uçan sefer açılışı (POST) yeni oyuncuya yazılmaz', async () => {
    const postlar: Array<(v: unknown) => void> = [];
    api.get.mockImplementation(async (yol: string) => {
      if (yol === '/sk/train/dersler/P02') return { data: kart };
      if (yol === '/sk/train/sinyaller') return { data: [] };
      return { data: sefer({ turlar: [tur()] }) };
    });
    api.post.mockImplementation(() => new Promise(res => { postlar.push(res); }));
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { r = ReactTestRenderer.create(<DersOynatici />); });
    await bosalt();
    expect(postlar).toHaveLength(1);
    await act(async () => { useAuthStore.setState({ user: { uid: 'oyuncu-b' } as never }); });
    await bosalt();
    expect(postlar).toHaveLength(2);
    await act(async () => { postlar[0]({ data: sefer({ id: 'eski', turlar: [tur()] }) }); });
    await bosalt();
    expect(idVar(r, 'train-basla')).toBe(true);
    await act(async () => { postlar[1]({ data: sefer({ id: 's2', turlar: [tur()] }) }); });
    await bosalt();
    expect(idVar(r, 'train-basla')).toBe(false);
    await act(async () => { r.unmount(); });
  });

  it('(B2) ders okuma hatası seferi de siler: ritim hata ekranının arkasında /sefer/:id yoklamaz', async () => {
    let dersHata = false;
    api.get.mockImplementation(async (yol: string) => {
      if (yol === '/sk/train/dersler/P02') return dersHata ? { error: { status: 503 } } : { data: kart };
      if (yol === '/sk/train/sinyaller') return { data: [] };
      return { data: sefer({ turlar: [tur()] }) };
    });
    api.post.mockImplementation(async () => ({ data: sefer({ turlar: [tur()] }) }));
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { r = ReactTestRenderer.create(<DersOynatici />); });
    await bosalt();
    expect(idVar(r, 'train-oynatici-kart')).toBe(true);
    dersHata = true;
    await act(async () => { mockNav.odak?.(); }); // ekrana yeniden odaklanıldı
    await bosalt();
    expect(idVar(r, 'train-oynatici-kart')).toBe(false);
    expect(metin(r)).toContain('OFFLINE · NOT CONNECTED');
    const once = seferGetSayisi();
    await ilerle(120_000);
    expect(seferGetSayisi()).toBe(once);
    await act(async () => { r.unmount(); });
  });

  it('(D2) uid değişimi sırasında uçan karar POST\'unun hatası yeni oyuncuda satır ya da ses doğurmaz', async () => {
    let kararCoz!: (v: unknown) => void;
    api.get.mockImplementation(async (yol: string) => {
      if (yol === '/sk/train/dersler/P02') return { data: kart };
      if (yol === '/sk/train/sinyaller') return { data: [sinyal()] };
      return { data: sefer({ turlar: [tur({ durum: 'BEKLIYOR' })] }) };
    });
    api.post.mockImplementation((yol: string) => (String(yol).includes('/karar')
      ? new Promise(res => { kararCoz = res; })
      : Promise.resolve({ data: sefer({ turlar: [tur({ durum: 'BEKLIYOR' })] }) })));
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { r = ReactTestRenderer.create(<DersOynatici />); });
    await bosalt();
    await act(async () => { r.root.findByProps({ testID: 'train-p02-giris' }).props.basildi(); });
    await bosalt();
    expect(kararCoz).toBeDefined();
    await act(async () => { useAuthStore.setState({ user: { uid: 'oyuncu-b' } as never }); });
    await bosalt();
    const ses = jest.spyOn(fx, 'eylem');
    await act(async () => { kararCoz({ error: { status: 400, code: 'INVALID_DECISION' } }); });
    await bosalt();
    expect(metin(r)).not.toContain('That choice is not valid for this round.');
    expect(ses.mock.calls.filter(c => c[0] === 'error')).toHaveLength(0);
    // Yeni oyuncunun giriş tuşu meşgul kalmaz.
    expect(r.root.findByProps({ testID: 'train-p02-giris' }).props.acik).toBe(true);
    await act(async () => { r.unmount(); });
  });

  it('(D3) uid değişimi sırasında uçan tur açılışının (turAc) hatası yeni oyuncuda satır ya da ses doğurmaz', async () => {
    let turCoz!: (v: unknown) => void;
    api.get.mockImplementation(async (yol: string) => {
      if (yol === '/sk/train/dersler/P02') return { data: kart };
      if (yol === '/sk/train/sinyaller') return { data: [] };
      return { data: sefer() };
    });
    api.post.mockImplementation((yol: string) => (String(yol).endsWith('/tur')
      ? new Promise(res => { turCoz = res; })
      : Promise.resolve({ data: sefer() })));
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { r = ReactTestRenderer.create(<DersOynatici />); });
    await bosalt();
    const baglam = mockNav.baglam as KalipBaglami;
    let sonuc: unknown = 'bekliyor';
    await act(async () => { baglam.turAc({ yon: 'LONG' }).then(h => { sonuc = h; }); });
    await bosalt();
    expect(turCoz).toBeDefined();
    await act(async () => { useAuthStore.setState({ user: { uid: 'oyuncu-b' } as never }); });
    await bosalt();
    const ses = jest.spyOn(fx, 'eylem');
    const getOnce = seferGetSayisi();
    await act(async () => { turCoz({ error: { status: 400, code: 'INVALID_DECISION' } }); });
    await bosalt();
    expect(sonuc).toEqual({ tur: 'gecersizKarar' });
    expect(metin(r)).not.toContain('That choice is not valid for this round.');
    expect(ses.mock.calls.filter(c => c[0] === 'error')).toHaveLength(0);
    expect(seferGetSayisi()).toBe(getOnce);
    await act(async () => { r.unmount(); });
  });
});

describe('Train sözleşmesi: odul alanı', () => {
  it('odul gelmezse alan yoktur (null değil); gelirse aynen geçer', () => {
    const cevap: Record<string, unknown> = { ...sefer() };
    delete cevap.odul;
    const s = seferCoz(cevap);
    expect(s).not.toBeNull();
    expect(s && 'odul' in s ? s.odul : undefined).toBeUndefined();
    expect(seferCoz({ ...cevap, odul: { gold: 5, rozetId: null, sezon: null } })?.odul?.gold).toBe(5);
  });
});
