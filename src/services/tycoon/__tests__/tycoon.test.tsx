/**
 * LFA Laser hasat katmanı (RN Blok 340 · KARAR 112 · 54 · 53 · 73).
 *
 * Server `v3-tycoon` (02904ccb): `GET /v3/tycoon/overload/preview` salt okur, `POST /v3/tycoon/overload`
 * parayı tek kapıdan yazar. Oran ve tavan YALNIZ DTO'dan (`ratePerHour` · `maxHours`); istemci sabit
 * basmaz. Okunamadı ≠ boş: ağ/HTTP/çözüm hatası `{ tur: 'hata' }` → kart OFFLINE, yerel sayı yok.
 * `canClaim:false` → birikim görünür, "Topla" yerine KARAR 36 bağlama yolu (ödül duvarı).
 * Claim yalnız `claimed:true`'da kutlar ve cüzdanı (`['wallet']`) tazeler.
 */
import React from 'react';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { Text } from 'react-native';
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import en from '../../../localization/locales/en.json';
import tr from '../../../localization/locales/tr.json';

const mockGet = jest.fn();
const mockPost = jest.fn();
jest.mock('../../apiClient', () => ({
  apiClient: { get: (...a: unknown[]) => mockGet(...a), post: (...a: unknown[]) => mockPost(...a) },
}));
jest.mock('../../../store/authStore', () => ({
  useAuthStore: Object.assign((sec: (s: unknown) => unknown) => sec({ user: { uid: 'u1' } }), {
    getState: () => ({ user: { uid: 'u1' } }),
  }),
}));
jest.mock('../../../sk/hesap/SkHesapBaglaSheet', () => ({
  SkHesapBaglaSheet: ({ acik }: { acik: boolean }) => {
    const { Text: T } = require('react-native');
    return acik ? <T testID="hesap-bagla-sheet">sheet</T> : null;
  },
}));
jest.mock('../../../sk/kabuk/dil', () => ({ skDil: () => (require('i18next') as typeof i18next).language }));

import { tycoonOnizleOku, tycoonTopla, tycoonOnizlemeCoz, tycoonHasatCoz } from '../tycoon.service';
import LaserYieldCard from '../../../components/LFAGame/LaserYieldCard';
import { eylemGunlugu } from '../../../sk/fx/fx';

// Server 02904ccb `previewPassiveHarvest` dönüş biçimi (test girdisi; istemci kodunda bu sayılar YOK).
const ONIZLEME = {
  pendingAmount: '4500000',
  offlineHours: 3,
  capped: false,
  baselineAt: '2026-10-15T09:00:00.000Z',
  calculatedAt: '2026-10-15T12:00:00.000Z',
  canClaim: true,
  ratePerHour: '1500000',
  maxHours: 12,
};
const HASAT = { claimed: true, amount: '4500000', offlineHours: 3, ratePerHour: '1500000', maxHours: 12 };

beforeAll(async () => {
  await i18next.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: false,
    resources: { en: { translation: en }, tr: { translation: tr } },
    interpolation: { escapeValue: false },
  });
});

const agaclar: ReactTestRenderer[] = [];
let qc: QueryClient;
beforeEach(async () => {
  await i18next.changeLanguage('en');
  qc = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  mockGet.mockReset();
  mockPost.mockReset();
  eylemGunlugu.length = 0;
});
afterEach(() => {
  act(() => agaclar.splice(0).forEach(a => a.unmount()));
  qc.clear();
});

const bekle = async () => {
  for (let i = 0; i < 8; i++) {
    // react-query sözleri + bildirim kuyruğu (setTimeout 0) + setState
    await act(async () => {
      await new Promise(r => setTimeout(r, 0));
    });
  }
};

const ciz = async (): Promise<ReactTestRenderer> => {
  let ag!: ReactTestRenderer;
  await act(async () => {
    ag = create(
      <QueryClientProvider client={qc}>
        <LaserYieldCard />
      </QueryClientProvider>,
    );
  });
  agaclar.push(ag);
  await bekle();
  return ag;
};

const metinler = (ag: ReactTestRenderer): string =>
  ag.root
    .findAllByType(Text)
    .map(t => {
      const c = t.props.children;
      return (Array.isArray(c) ? c : [c]).filter(x => typeof x === 'string' || typeof x === 'number').join('');
    })
    .join(' | ');

const dugme = (ag: ReactTestRenderer, id: string) =>
  ag.root.findAll(n => n.props.testID === id && typeof n.props.onPress === 'function' && typeof n.type !== 'string');
const topla = (ag: ReactTestRenderer) => {
  const d = dugme(ag, 'laser-yield-claim');
  expect(d).toHaveLength(1);
  return d[0];
};

describe('tycoon.service — okunamadı ≠ boş', () => {
  it('önizleme DTO çözülür (oran ve tavan DTO\'dan)', () => {
    expect(tycoonOnizlemeCoz(ONIZLEME)).toEqual(ONIZLEME);
  });

  it('zorunlu alan eksikse ya da tipi yanlışsa çözüm düşer', () => {
    const eksik: Partial<typeof ONIZLEME> = { ...ONIZLEME };
    delete eksik.pendingAmount;
    expect(tycoonOnizlemeCoz(eksik)).toBeUndefined();
    expect(tycoonOnizlemeCoz({ ...ONIZLEME, canClaim: 'evet' })).toBeUndefined();
    expect(tycoonOnizlemeCoz({ ...ONIZLEME, ratePerHour: 1500000 })).toBeUndefined();
  });

  it('ağ hatası, HTTP hatası ve bozuk gövde → { tur: hata } (sıfır uydurulmaz)', async () => {
    mockGet.mockRejectedValueOnce(new Error('ağ'));
    expect((await tycoonOnizleOku()).tur).toBe('hata');
    mockGet.mockResolvedValueOnce({ error: { status: 500, message: 'x' } });
    expect(await tycoonOnizleOku()).toEqual({ tur: 'hata', hata: { durum: 500, kod: undefined, mesaj: 'x' } });
    mockGet.mockResolvedValueOnce({ data: { pendingAmount: '0' } });
    expect((await tycoonOnizleOku()).tur).toBe('hata');
    expect(mockGet).toHaveBeenCalledWith('/v3/tycoon/overload/preview');
  });

  it('hasat: POST /v3/tycoon/overload; 403 ACCOUNT_LINK_REQUIRED kodu taşınır', async () => {
    mockPost.mockResolvedValueOnce({ data: HASAT });
    expect(await tycoonTopla()).toEqual({ tur: 'tamam', veri: HASAT });
    expect(mockPost).toHaveBeenCalledWith('/v3/tycoon/overload');
    mockPost.mockResolvedValueOnce({ error: { status: 403, code: 'ACCOUNT_LINK_REQUIRED', message: 'link' } });
    expect(await tycoonTopla()).toEqual({ tur: 'hata', hata: { durum: 403, kod: 'ACCOUNT_LINK_REQUIRED', mesaj: 'link' } });
    expect(tycoonHasatCoz({ claimed: false, amount: '0', offlineHours: 0 })).toEqual({ claimed: false, amount: '0', offlineHours: 0 });
  });
});

describe('LaserYieldCard', () => {
  it('soğuk açılışta birikim, oran ve tavan Server DTO\'sundan (EN)', async () => {
    await i18next.changeLanguage('en');
    mockGet.mockResolvedValue({ data: ONIZLEME });
    const ag = await ciz();
    const m = metinler(ag);
    expect(m).toContain('Laser Yield');
    expect(m).toContain('$45,000.00');
    expect(m).toContain('$15,000.00 / HOUR');
    expect(m).toContain('12h');
    expect(m).toContain('CLAIM LASER YIELD');
    expect(topla(ag).props.disabled).toBeFalsy();
  });

  it('TR: aynı sayılar TR biçimiyle', async () => {
    await i18next.changeLanguage('tr');
    mockGet.mockResolvedValue({ data: ONIZLEME });
    const ag = await ciz();
    const m = metinler(ag);
    expect(m).toContain('$45.000,00');
    expect(m).toContain('SAATTE $15.000,00');
    expect(m).toContain('12 sa');
    await i18next.changeLanguage('en');
  });

  it('önizleme okunamazsa OFFLINE; sayı ve oran çizilmez; düğme kapalı', async () => {
    mockGet.mockRejectedValue(new Error('ağ'));
    const ag = await ciz();
    const m = metinler(ag);
    expect(m).toContain('OFFLINE');
    expect(m).not.toMatch(/\$\d/);
    expect(m).not.toMatch(/HOUR/);
    expect(topla(ag).props.disabled).toBe(true);
  });

  it('canClaim:false → birikim görünür, Topla yerine ödül duvarı; dokununca bağlama sayfası', async () => {
    mockGet.mockResolvedValue({ data: { ...ONIZLEME, canClaim: false } });
    const ag = await ciz();
    expect(metinler(ag)).toContain('$45,000.00');
    expect(dugme(ag, 'laser-yield-claim')).toHaveLength(0);
    const [duvar] = dugme(ag, 'sk-odul-duvari-lfa_laser');
    await act(async () => {
      duvar.props.onPress();
    });
    expect(ag.root.findAllByProps({ testID: 'hesap-bagla-sheet' }).length).toBeGreaterThan(0);
  });

  it('birikim 0 → bekleyen yok satırı, düğme kapalı', async () => {
    mockGet.mockResolvedValue({ data: { ...ONIZLEME, pendingAmount: '0', offlineHours: 0 } });
    const ag = await ciz();
    expect(metinler(ag)).toContain('Nothing waiting. The laser fills while you are gone.');
    expect(topla(ag).props.disabled).toBe(true);
  });

  it('tavan dolu → tavan satırı DTO saatiyle (aciliyet dili yok)', async () => {
    mockGet.mockResolvedValue({ data: { ...ONIZLEME, capped: true, offlineHours: 12, pendingAmount: '18000000' } });
    const ag = await ciz();
    expect(metinler(ag)).toContain('What the laser built while you were gone. It stops filling at 12 hours.');
  });

  it('hasat claimed:true → sonuç bloğu Server tutarıyla, hasat sesi, cüzdan + önizleme tazelenir', async () => {
    mockGet.mockResolvedValue({ data: ONIZLEME });
    mockPost.mockResolvedValue({ data: HASAT });
    const tazele = jest.spyOn(qc, 'invalidateQueries');
    const ag = await ciz();
    await act(async () => {
      topla(ag).props.onPress();
    });
    await bekle();
    const m = metinler(ag);
    expect(m).toContain('OFFLINE HOURS');
    expect(m).toContain('3.0h');
    expect(m).toContain('$ EARNED');
    expect(m).toContain('+$45,000.00');
    expect(eylemGunlugu.map(e => e.ses)).toContain('harvest');
    const anahtarlar = tazele.mock.calls.map(c => JSON.stringify((c[0] as { queryKey?: unknown })?.queryKey));
    expect(anahtarlar).toContain(JSON.stringify(['wallet']));
    expect(anahtarlar).toContain(JSON.stringify(['tycoon', 'preview', 'u1']));
  });

  it('hasat claimed:false → kutlama yok, bekleyen yok satırı', async () => {
    mockGet.mockResolvedValue({ data: ONIZLEME });
    mockPost.mockResolvedValue({ data: { claimed: false, amount: '0', offlineHours: 0 } });
    const ag = await ciz();
    await act(async () => {
      topla(ag).props.onPress();
    });
    await bekle();
    expect(eylemGunlugu.map(e => e.ses)).not.toContain('harvest');
    expect(metinler(ag)).not.toContain('$ EARNED');
    expect(metinler(ag)).toContain('Nothing waiting. The laser fills while you are gone.');
  });

  it('hasat 403 ACCOUNT_LINK_REQUIRED → bağlama sayfası açılır, kutlama yok', async () => {
    mockGet.mockResolvedValue({ data: ONIZLEME });
    mockPost.mockResolvedValue({ error: { status: 403, code: 'ACCOUNT_LINK_REQUIRED', message: 'link' } });
    const ag = await ciz();
    await act(async () => {
      topla(ag).props.onPress();
    });
    await bekle();
    expect(ag.root.findAllByProps({ testID: 'hesap-bagla-sheet' }).length).toBeGreaterThan(0);
    expect(eylemGunlugu.map(e => e.ses)).not.toContain('harvest');
  });

  it('düğme birincil eylem rolünde (button)', async () => {
    mockGet.mockResolvedValue({ data: ONIZLEME });
    const ag = await ciz();
    expect(topla(ag).props.accessibilityRole).toBe('button');
  });
});
