/**
 * KARAR 88 aynası (RN Blok 157 ← iOS Blok 143) — uyanışta aynı rol tek söz, tek kaynak:
 *  (a) Arcade tur sonucu katalog `sk.arcade.gitti(.kucuk)`, yön sözü `sk.arcade.up/down`
 *  (c) First Strike tablosunda kendi satırı: hesap bağlıysa oyuncunun adı, değilse YOU / SEN
 *  + canlı sayaç çoğulu (`SKUyanis.stringsdict`: EN "1 player live" · "2 players live").
 * Nöbet: `tools/nobet/uyanis_tek_kaynak.py`.
 */
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';

jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));
const mockAd: { deger: string | null } = { deger: null };
jest.mock('../../src/sk/uyanis/ekran/kullaniciAdi', () => ({ useKullaniciAdi: () => mockAd.deger }));

import { Siralama, kendiAdi } from '../../src/sk/uyanis/ekran/Strike';
import { aciklama } from '../../src/sk/uyanis/ekran/Arcade';
import { useUyanisServis } from '../../src/sk/uyanis/servis/servisler';
import type { ArcadeDurum, CuzdanDurumu, StrikeAlan, StrikeSonucu } from '../../src/sk/uyanis/servis/tipler';

const i18n = jest.requireMock('i18next') as { language: string };
const dilde = (dil: 'en' | 'tr', f: () => void) => {
  i18n.language = dil;
  try {
    f();
  } finally {
    i18n.language = 'en';
  }
};

const cuzdan = (connected: boolean, linked: boolean): CuzdanDurumu => ({
  connected,
  provider: null,
  connectedAt: null,
  deferCount: 0,
  lastDeferredAt: null,
  account: { guest: !linked, linked },
});

const metinler = (t: ReactTestRenderer.ReactTestRenderer) =>
  t.root
    .findAll(n => (n.type as unknown) === 'Text')
    .map(n => (Array.isArray(n.props.children) ? n.props.children.join('') : String(n.props.children ?? '')));

jest.useFakeTimers();

describe('KARAR 88 (c) kendi satırı — hesap bağlıysa ad, değilse YOU / SEN', () => {
  it('kendiAdi: bağlılık + ad, yedek YOU/SEN', () => {
    dilde('en', () => {
      expect(kendiAdi(null, 'satoshi_9')).toBe('YOU');
      expect(kendiAdi(cuzdan(false, false), 'satoshi_9')).toBe('YOU');
      expect(kendiAdi(cuzdan(true, false), 'satoshi_9')).toBe('satoshi_9');
      expect(kendiAdi(cuzdan(false, true), '  satoshi_9 ')).toBe('satoshi_9');
      expect(kendiAdi(cuzdan(false, true), '   ')).toBe('YOU');
      expect(kendiAdi(cuzdan(true, true), null)).toBe('YOU');
    });
    dilde('tr', () => {
      expect(kendiAdi(null, null)).toBe('SEN');
      expect(kendiAdi(cuzdan(true, true), 'satoshi_9')).toBe('satoshi_9');
    });
  });

  const sonuc = { strikeId: 's', status: 'CLOSED', side: 'long', entryPrice: 1, exitPrice: 1, pnlNet: 0.5, pnlPct: 0.4, won: true, gold: 1, gross: null, costs: null, movePct: null, breakEvenMovePct: null, field: null } as unknown as StrikeSonucu;
  const alan = (playersLive: number | null): StrikeAlan =>
    ({ windowHours: 24, playersLive, top: [], rankAtZero: 3, rankAfter: 3 }) as unknown as StrikeAlan;

  const ciz = (el: React.ReactElement) => {
    let t!: ReactTestRenderer.ReactTestRenderer;
    act(() => {
      t = ReactTestRenderer.create(el);
    });
    return t;
  };

  it('tablo: kendi satırı ad ∥ YOU/SEN · canlı sayaç tekil/çoğul, EN + TR', () => {
    const beklenen = {
      en: { bir: '1 player live', iki: '2 players live', sen: 'YOU' },
      tr: { bir: '1 oyuncu çevrimiçi', iki: '2 oyuncu çevrimiçi', sen: 'SEN' },
    } as const;
    for (const dil of ['en', 'tr'] as const) {
      dilde(dil, () => {
        useUyanisServis.setState({ cuzdan: null });
        mockAd.deger = 'satoshi_9';
        let t = ciz(<Siralama sonuc={sonuc} alan={alan(1)} />);
        expect([dil, metinler(t)]).toEqual([dil, expect.arrayContaining([beklenen[dil].bir, beklenen[dil].sen])]);
        expect(metinler(t)).not.toContain('satoshi_9');
        act(() => t.unmount());
        useUyanisServis.setState({ cuzdan: cuzdan(false, true) });
        t = ciz(<Siralama sonuc={sonuc} alan={alan(2)} />);
        expect([dil, metinler(t)]).toEqual([dil, expect.arrayContaining([beklenen[dil].iki, 'satoshi_9'])]);
        expect(metinler(t)).not.toContain(beklenen[dil].sen);
        act(() => t.unmount());
        t = ciz(<Siralama sonuc={sonuc} alan={alan(null)} />);
        expect(metinler(t).join(' ')).not.toMatch(/live|çevrimiçi/);
        act(() => t.unmount());
      });
    }
    useUyanisServis.setState({ cuzdan: null });
    mockAd.deger = null;
  });
});

describe('KARAR 88 (a) Arcade sonucu — katalog cümlesi + katalog yön sözü', () => {
  const g = (o: Partial<ArcadeDurum>): ArcadeDurum =>
    ({ status: 'SETTLED', side: 'up', stake: 10, lockAt: '', closeAt: '', remainingMs: 0, live: false, ...o }) as ArcadeDurum;
  it('EN + TR', () => {
    dilde('en', () => {
      expect(aciklama(g({ outcome: 'win', winningSide: 'up' }))).toBe('Price went UP.');
      expect(aciklama(g({ outcome: 'lose', winningSide: 'down' }))).toBe('Price went DOWN.');
      expect(aciklama(g({ outcome: 'win', winningSide: 'down', jackpot: true }))).toBe('Price went DOWN · the smaller side won.');
    });
    dilde('tr', () => {
      expect(aciklama(g({ outcome: 'win', winningSide: 'up' }))).toBe('Fiyat YUKARI gitti.');
      expect(aciklama(g({ outcome: 'win', winningSide: 'up', jackpot: true }))).toBe('Fiyat YUKARI gitti · küçük taraf kazandı.');
    });
  });
});
