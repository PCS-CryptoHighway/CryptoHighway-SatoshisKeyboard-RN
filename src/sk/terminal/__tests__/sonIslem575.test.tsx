/**
 * Blok 575 · X135 — sessiz sembol OFFLINE değil, «LAST TRADE / SON İŞLEM» (iOS `SKTerminalTazelik.hal`).
 *
 * Ölçülen olay (iOS 564, 11-12): SOL'de son 60 sn'de 28 tik; soket bağlı, BTC akarken SOL 5 sn sustu ve terminal
 * "OFFLINE · last seen …" dedi. Sunucu akışa yalnız işlem olan sembolü yazar (500 ms flush) — bağlantı kaybı değil.
 *
 *  S1 saf hâl: iOS sınavının 22 iddiası birebir (`tools/besleme/son_islem_sinav.swift`, iOS sk x135-sessiz-sembol)
 *  S2 akış nabzı: depo HERHANGİ bir sembolden son mesajın anını tutar; geçersiz gövde nabzı oynatmaz
 *  S3 terminal saati: SOL sessiz + BTC akıyor → LAST TRADE · hepsi sessiz → OFFLINE · soket kapalı → OFFLINE
 *  S4 çizim: rozet onaylı söz (EN «LAST TRADE» · TR «SON İŞLEM»), amber yok; başlık son işlemin fiyatı (soluk) +
 *     "last seen · N s", iz kodu FK6JTC1W yok; pazar kartı "son görülen"; grafik solmaz, katman OFFLINE demez
 *  S5 para yolu: LAST TRADE'de LONG/SHORT kapalı (yalnız LIVE açar)
 */
import React from 'react';
import TestRenderer, { act, type ReactTestRenderer } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StyleSheet } from 'react-native';

jest.mock('i18next', () => ({ language: 'en' }));
jest.mock('../../../providers/WebSocketProvider/WebSocketProvider', () => ({
  useWebSocket: () => ({ durum: 'acik', isConnected: true, subscribeMessages: () => () => {}, sendMessage: () => {} }),
}));

import i18next from 'i18next';
import { akisCanli, beslemeHali, beslemeSaati, TAZELIK, type BeslemeHali } from '../besleme';
import { fiyatDeposuKur } from '../../../providers/Price/fiyatDeposu';
import { SkGrafikBasligi, SkPazarListesi } from '../SkPazarListesi';
import { SkTerminalGrafigi } from '../grafik/SkTerminalGrafigi';
import { sonIslemSatiri } from '../grafik/cevrimdisi';
import { useTerminal } from '../servis';
import { EMIR_BASLANGIC } from '../makine';
import { rdl } from '../tema';

const SAAT = Date.parse('2026-11-13T02:00:00.000Z');
const dil = (d: 'en' | 'tr') => {
  (i18next as unknown as { language: string }).language = d;
};

describe('S1 · saf hâl (iOS son_islem_sinav.swift, 22 iddia)', () => {
  // iOS yardımcısıyla aynı varsayılanlar: adres var · bağlı · bağlanma 1 000 ms.
  const hal = (g: { adres?: boolean; bagli?: boolean; baglaniyor?: boolean; tik: number | null; akis: number | null; baglanma?: number | null }): BeslemeHali =>
    beslemeHali({
      adresVar: g.adres ?? true,
      soket: (g.bagli ?? true) ? 'acik' : g.baglaniyor ? 'baglaniyor' : 'kapali',
      sonTikYasiMs: g.tik,
      akisYasiMs: g.akis,
      baglanmaSuresiMs: g.baglanma === undefined ? 1_000 : g.baglanma,
    });

  it('sayılar sunucuyla tek', () => {
    expect(TAZELIK.tazeMs).toBe(5_000);
    expect(TAZELIK.baglanmaMs).toBe(8_000);
  });
  it('LIVE: bağlı + son tik ≤ 5 s (sınır dahil)', () => {
    expect(hal({ tik: 300, akis: 300 })).toBe('canli');
    expect(hal({ tik: 5_000, akis: 5_000 })).toBe('canli');
  });
  it('564 olayı: sembol sessiz, akış canlı → LAST TRADE, OFFLINE değil', () => {
    expect(hal({ tik: 5_400, akis: 300 })).toBe('sonIslem');
    expect(hal({ tik: 5_001, akis: 5_000 })).toBe('sonIslem');
    expect(hal({ tik: 60_000, akis: 500 })).toBe('sonIslem');
  });
  it('gerçek kayıp: akış da sustu → OFFLINE', () => {
    expect(hal({ tik: 5_400, akis: 5_001 })).toBe('cevrimdisi');
    expect(hal({ tik: 9_000, akis: null })).toBe('cevrimdisi');
  });
  it('WS kesik / adres yok: taze tik ve akış olsa bile OFFLINE', () => {
    expect(hal({ bagli: false, tik: 300, akis: 300 })).toBe('cevrimdisi');
    expect(hal({ bagli: false, tik: 5_400, akis: 300 })).toBe('cevrimdisi');
    expect(hal({ adres: false, tik: 300, akis: 300 })).toBe('cevrimdisi');
  });
  it('bağlanırken: taze tik LIVE, eski akış canlılık sayılmaz', () => {
    expect(hal({ bagli: false, baglaniyor: true, tik: 300, akis: 300 })).toBe('canli');
    expect(hal({ bagli: false, baglaniyor: true, tik: 5_400, akis: 300 })).toBe('cevrimdisi');
  });
  it('bu sembolden hiç tik yok: 8 s CONNECTING, sonra akışa göre', () => {
    expect(hal({ tik: null, akis: 300, baglanma: null })).toBe('baglaniyor');
    expect(hal({ tik: null, akis: 300, baglanma: 8_000 })).toBe('baglaniyor');
    expect(hal({ tik: null, akis: 300, baglanma: 8_001 })).toBe('sonIslem');
    expect(hal({ tik: null, akis: 9_000, baglanma: 8_001 })).toBe('cevrimdisi');
    expect(hal({ tik: null, akis: null, baglanma: 8_001 })).toBe('cevrimdisi');
  });
  it('akisCanli tek başına (sınır dahil)', () => {
    expect(akisCanli(5_000)).toBe(true);
    expect(akisCanli(5_001)).toBe(false);
    expect(akisCanli(null)).toBe(false);
  });
});

describe('S2 · depo akış nabzı', () => {
  it('herhangi bir sembolden son mesajın anı; geçersiz gövde oynatmaz', () => {
    let simdi = 1_000;
    const kareler: Array<() => void> = [];
    const d = fiyatDeposuKur({ simdi: () => simdi, kareIste: fn => kareler.push(fn), aralikKur: () => 0, aralikSil: () => {} });
    expect(d.sonMesajAni()).toBeNull();
    d.fiyatlariAl({ prices: { BTCUSDT: 81_000 } });
    kareler.shift()!();
    expect(d.sonMesajAni()).toBe(1_000);
    simdi = 4_000;
    expect(d.fiyatlariAl({ prices: { BTCUSDT: 0, ETHUSDT: 'x' } })).toBe(0);
    expect(kareler).toHaveLength(0);
    expect(d.sonMesajAni()).toBe(1_000);
    d.fiyatlariAl({ prices: { ETHUSDT: 3_000 } });
    kareler.shift()!();
    expect(d.sonMesajAni()).toBe(4_000);
  });
});

describe('S3 · terminal saati', () => {
  beforeEach(() => beslemeSaati.sifirla());
  it('SOL sessiz + BTC akıyor → LAST TRADE; son işlemin fiyatı ve yaşı durur', () => {
    beslemeSaati.soketDegisti('acik', SAAT - 60_000);
    beslemeSaati.tik('SOL', 142.5, SAAT - 5_400);
    beslemeSaati.tik('BTC', 81_000, SAAT - 300);
    expect(beslemeSaati.oku('SOL', true, SAAT)).toEqual({ hal: 'sonIslem', fiyat: 142.5, yasMs: 5_400 });
    expect(beslemeSaati.oku('BTC', true, SAAT).hal).toBe('canli');
  });
  it('bütün akış 5 s\'den uzun sessiz → OFFLINE', () => {
    beslemeSaati.soketDegisti('acik', SAAT - 60_000);
    beslemeSaati.tik('SOL', 142.5, SAAT - 9_000);
    beslemeSaati.tik('BTC', 81_000, SAAT - 5_001);
    expect(beslemeSaati.oku('SOL', true, SAAT).hal).toBe('cevrimdisi');
  });
  it('WS gerçekten kesilince OFFLINE (akış taze olsa da)', () => {
    beslemeSaati.soketDegisti('acik', SAAT - 60_000);
    beslemeSaati.tik('SOL', 142.5, SAAT - 5_400);
    beslemeSaati.tik('BTC', 81_000, SAAT - 300);
    beslemeSaati.soketDegisti('kapali', SAAT);
    expect(beslemeSaati.oku('SOL', true, SAAT).hal).toBe('cevrimdisi');
    expect(beslemeSaati.oku('BTC', true, SAAT).hal).toBe('cevrimdisi');
  });
  it('adres yok → OFFLINE', () => {
    beslemeSaati.soketDegisti('acik', SAAT - 60_000);
    beslemeSaati.tik('SOL', 142.5, SAAT - 5_400);
    beslemeSaati.tik('BTC', 81_000, SAAT - 300);
    expect(beslemeSaati.oku('SOL', false, SAAT).hal).toBe('cevrimdisi');
  });
});

describe('S4 · çizim (SOL sessiz, BTC akıyor)', () => {
  let r: ReactTestRenderer;
  const metinler = () =>
    r.root
      .findAll(n => typeof n.props.children === 'string' || typeof n.props.children === 'number')
      .map(n => String(n.props.children));
  const tum = () => metinler().join(' | ');
  const bul = (id: string) => r.root.findAll(n => n.props.testID === id && typeof n.type === 'string');
  const sonIslemKur = () => {
    beslemeSaati.soketDegisti('acik', SAAT - 60_000);
    beslemeSaati.tik('SOL', 142.5, SAAT - 5_400);
    beslemeSaati.tik('BTC', 81_000, SAAT - 300);
  };
  const ciz = (dugum: React.ReactElement) => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
    const m = (t: number) => ({ time: t / 1000, open: 142.1, high: 142.1, low: 142.1, close: 142.1 });
    qc.setQueryData(['pazar', 'terminalMum', 'SOL', '1m'], { mumlar: [m(SAAT - 180_000), m(SAAT - 120_000)], kaynak: 'klines' });
    act(() => {
      r = TestRenderer.create(<QueryClientProvider client={qc}>{dugum}</QueryClientProvider>);
    });
  };

  beforeEach(() => {
    jest.useFakeTimers({ now: SAAT });
    beslemeSaati.sifirla();
    useTerminal.setState({ emir: { ...EMIR_BASLANGIC, sembol: 'SOL' } });
    dil('en');
  });
  afterEach(() => {
    act(() => r?.unmount());
    jest.useRealTimers();
  });

  it('başlık: LAST TRADE rozeti, soluk son işlem fiyatı, "last seen · 5 s"; OFFLINE ve iz kodu yok', () => {
    sonIslemKur();
    ciz(<SkGrafikBasligi />);
    expect(bul('sk-terminal-rozet-sonislem')).toHaveLength(1);
    expect(bul('sk-terminal-rozet-cevrimdisi')).toHaveLength(0);
    expect(tum()).toContain('LAST TRADE');
    expect(tum()).toContain('$142.50');
    expect(tum()).toContain('last seen · 5 s');
    expect(tum()).not.toMatch(/OFFLINE/);
    expect(JSON.stringify(r.toJSON())).not.toContain('FK6JTC1W');
    const deger = r.root.findAll(n => n.props.testID === 'sk-terminal-fiyat' && n.props.renk !== undefined)[0]!;
    expect(deger.props.renk).toBe(rdl().soluk);
    // Rozet amber değil (OFFLINE'ın rengi).
    expect(JSON.stringify(r.toJSON())).not.toContain(rdl().amber);
  });

  it('TR: «SON İŞLEM» ve «son görülen · 5 sn»', () => {
    dil('tr');
    sonIslemKur();
    ciz(<SkGrafikBasligi />);
    expect(tum()).toContain('SON İŞLEM');
    expect(tum()).toContain('son görülen · 5 sn');
    expect(tum()).not.toMatch(/ÇEVRİMDIŞI/);
  });

  it('pazar kartı: SOL son görülen fiyat + yaş; BTC LIVE', () => {
    sonIslemKur();
    ciz(<SkPazarListesi />);
    expect(tum()).toContain('last seen · 5 s');
    expect(tum()).toContain('$142.50');
    expect(bul('sk-terminal-rozet-sonislem')).toHaveLength(1);
  });

  it('grafik: solmaz, katman "last seen $X · N ago", OFFLINE yok', () => {
    sonIslemKur();
    ciz(<SkTerminalGrafigi sembol="SOL" cizgiler={[]} />);
    const web = r.root.findAll(n => typeof n.props.onMessage === 'function' && n.props.source !== undefined)[0]!;
    act(() => web.props.onMessage({ nativeEvent: { data: JSON.stringify({ type: 'hazir' }) } }));
    expect(StyleSheet.flatten(web.props.style)?.opacity ?? 1).toBe(1);
    expect(tum()).toContain('last seen $142.50 · 5s ago');
    expect(tum()).not.toMatch(/OFFLINE/);
  });

  it('akış da susarsa aynı ekran yine OFFLINE der (gerçek kayıp gizlenmez)', () => {
    beslemeSaati.soketDegisti('acik', SAAT - 60_000);
    beslemeSaati.tik('SOL', 142.5, SAAT - 9_000);
    beslemeSaati.tik('BTC', 81_000, SAAT - 6_000);
    ciz(<SkGrafikBasligi />);
    expect(bul('sk-terminal-rozet-cevrimdisi')).toHaveLength(1);
    expect(tum()).toContain('OFFLINE');
    expect(JSON.stringify(r.toJSON())).toContain('FK6JTC1W');
  });

  it('sonIslemSatiri: nokta yoksa satır yok', () => {
    expect(sonIslemSatiri(null, SAAT)).toBeNull();
    expect(sonIslemSatiri({ fiyat: 142.5, zaman: SAAT - 42_000 }, SAAT)).toBe('last seen $142.50 · 42s ago');
  });
});
