/**
 * Blok 268 (T4 RN) — üst çubuğun rehber çipi: deneme canlıyken `TRIAL mm:ss · <ad>`, son 30 sn
 * `TRIAL ENDS`, aksi hâlde GUIDE (bugünkü gibi). `SkYazi rol="rozet"`. Tek zamanlayıcı:
 * bir sonraki sunucu anına (`next.atMs` / `endsAt`) kadar bekleme; yoklama yok.
 */
import React from 'react';

let mockDil = 'en';
jest.mock('i18next', () => ({
  get language() {
    return mockDil;
  },
  t: (k: string) => k,
}));

import fs from 'fs';
import path from 'path';
import ReactTestRenderer from 'react-test-renderer';
import { Text } from 'react-native';
import vektor from '../__vektor__/gecis.json';
import trTablo from '../dil/tr.json';
import { SkRehberCipi } from '../SkRehberCipi';
import { sonrakiOkumaGecikmesi, type DenemeYolKaynagi } from '../useDenemeYolu';
import { yolDurumuCoz } from '../../../services/skIlerleme/skIlerleme.service';

const simdi = Date.parse('2026-10-15T08:12:00.000Z');
const kaynak = (trial: unknown, serverNow = '2026-10-15T08:12:00.000Z', okunduguAnMs = simdi): DenemeYolKaynagi => ({
  hal: { tur: 'hazir', veri: yolDurumuCoz({ steps: [], progress: { done: 0, total: 5 }, serverNow, trial })! },
  okunduguAnMs,
});
const canli = () => JSON.parse(JSON.stringify(vektor.gorunum[1].trial));

const metin = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAllByType(Text).map(t => [t.props.children].flat().join('')).join('|');
const ciz = (k: DenemeYolKaynagi | undefined, an = simdi) => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  ReactTestRenderer.act(() => {
    r = ReactTestRenderer.create(<SkRehberCipi deneme={k} onPress={() => {}} simdiMs={an} />);
  });
  return r;
};

afterEach(() => {
  mockDil = 'en';
});

describe('çip', () => {
  it('deneme yok → GUIDE (EN) / REHBER anahtarı TR tablosundan', () => {
    expect(metin(ciz(undefined))).toBe('GUIDE');
    expect(metin(ciz(kaynak(null)))).toBe('GUIDE');
    mockDil = 'tr';
    expect(metin(ciz(undefined))).not.toBe('');
  });
  it('canlı → TRIAL 18:00 · ANCIENT (kademe adı; rozet rolü büyük harf)', () => {
    expect(metin(ciz(kaynak(canli())))).toBe('TRIAL 18:00 · ANCIENT');
  });
  it('son 30 sn → TRIAL ENDS', () => {
    expect(metin(ciz(kaynak(canli()), Date.parse('2026-10-15T08:29:45.000Z')))).toMatch(/^TRIAL ENDS 0:15 · /);
  });
  it('TR: DENEME + kademe adı (ANCIENT, noktalı İ yok; web appbar TR; onay 21)', () => {
    mockDil = 'tr';
    expect(metin(ciz(kaynak(canli())))).toBe('DENEME 18:00 · ANCIENT');
  });
  it('TR tablosu onay 21 metinleriyle bayt bayt (= web w-trial-221 tr/appbar.json trial*)', () => {
    // Blok 279: aynı tabloda sinema anahtarları (`sk.deneme.*`, kendi onaysız defterinde) de var; onay 21 yalnız çip satırları.
    const cip = Object.fromEntries(Object.entries(trTablo).filter(([k]) => k.startsWith('sk.bar.trial')));
    expect(cip).toEqual({
      'sk.bar.trial': 'DENEME',
      'sk.bar.trial.aria': 'İlk 30 dakikan',
      'sk.bar.trial.ends': 'DENEME BİTİYOR',
    });
    expect(Buffer.from(trTablo['sk.bar.trial.ends'], 'utf8').toString('hex')).toBe(Buffer.from('DENEME BİTİYOR', 'utf8').toString('hex'));
  });
  it('G7 −90 sn kayma: cihaz 90 sn ileri okunsa da kalan sunucu saatiyle', () => {
    const okunan = simdi + 90_000;
    expect(metin(ciz(kaynak(canli(), '2026-10-15T08:12:00.000Z', okunan), okunan))).toBe('TRIAL 18:00 · ANCIENT');
  });
  it('rol rozet', () => {
    const r = ciz(kaynak(canli()));
    expect(r.root.findAll(n => n.props.rol === 'rozet').length).toBeGreaterThan(0);
  });
});

describe('tek zamanlayıcı (yoklama yok)', () => {
  it('bir sonraki sunucu anına kadar bekler (dakika 12 → dakika 20)', () => {
    expect(sonrakiOkumaGecikmesi(kaynak(canli()), simdi)).toBe(8 * 60_000);
  });
  it('sunucu anı yoksa zamanlayıcı yok', () => {
    expect(sonrakiOkumaGecikmesi(kaynak(null), simdi)).toBeNull();
    expect(sonrakiOkumaGecikmesi(undefined, simdi)).toBeNull();
  });
  it('an geçtiyse hemen (0), negatif değil', () => {
    expect(sonrakiOkumaGecikmesi(kaynak(canli()), Date.parse('2026-10-15T08:21:00.000Z'))).toBe(0);
  });
});

describe('SkUstBar çipi SkRehberCipi\'den çizer', () => {
  it('kaynak', () => {
    const s = fs.readFileSync(path.join(__dirname, '../../kabuk/SkUstBar.tsx'), 'utf8');
    expect(s).toMatch(/<SkRehberCipi\s+deneme=\{ozet\.deneme\}/);
  });
});
