/**
 * Daily Return (a) — Activity kartı (iOS `DailyReturnActivityCard`) + sahne CTA'sı
 * (iOS `DailyReturnSceneHost.ctaSection`, KARAR 53 d/e `daily_return` ödül duvarı).
 */
import React from 'react';

type Yanit = { data?: unknown; error?: { status?: number; message?: string; code?: string } };
const mockYanitlar: Record<string, Yanit> = {};
const mockIstekler: string[] = [];
jest.mock('../../src/services/apiClient', () => ({
  ApiClient: jest.fn(),
  apiClient: {
    get: (yol: string) => {
      mockIstekler.push(`GET ${yol}`);
      return Promise.resolve(mockYanitlar[`GET ${yol}`] ?? { error: { status: 404, message: 'yok' } });
    },
    post: (yol: string) => {
      mockIstekler.push(`POST ${yol}`);
      return Promise.resolve(mockYanitlar[`POST ${yol}`] ?? { error: { status: 404, message: 'yok' } });
    },
  },
}));
jest.mock('../../src/providers/QueryProvider', () => ({
  // Blok 115: sahnenin altbilgisi Order standings'i imperatif okur + tazeler.
  queryClient: { invalidateQueries: jest.fn(), getQueryData: jest.fn(), prefetchQuery: jest.fn(() => Promise.resolve()) },
}));
// Blok 115: sahne kökte (konteyner dışı ekranda değil) → gezinme konteynerin ref'inden.
jest.mock('@react-navigation/native', () => ({ ...jest.requireActual('@react-navigation/native'), useNavigation: () => ({ navigate: jest.fn() }) }));
const mockSheet = jest.fn();
jest.mock('../../src/sk/hesap/SkHesapBaglaSheet', () => ({
  SkHesapBaglaSheet: (p: { acik: boolean; baglandi?: () => void }) => {
    mockSheet(p);
    return null;
  },
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from '../../src/localization/locales/en.json';
import tr from '../../src/localization/locales/tr.json';
import GunlukDonusKarti from '../../src/screens/ActivityScreen/components/GunlukDonusKarti';
import { GunlukDonusSahnesi } from '../../src/sk/ekranlar/gunlukDonus/GunlukDonusSahnesi';
import { useGunlukDonus } from '../../src/store/gunlukDonusStore';
import { gunlukDonusEvCoz } from '../../src/services/gunlukDonus/gunlukDonus.service';
import { fx } from '../../src/sk/fx/fx';
import { tT } from '../../src/sk/terminal/dil';

beforeAll(async () => {
  await i18next.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: false,
    resources: { en: { translation: en }, tr: { translation: tr } },
    interpolation: { escapeValue: false },
  });
});

const BUGUN = { dateKey: '2026-10-08', cycleDay: 3, claimable: true, claimed: false, nextClaimAt: null, rewardEligible: true };
const IZ = (day: number, state: string, items: unknown[] = []) => ({ day, gold: 5 + day, items, milestone: false, state });
const EV = {
  available: true,
  serverNow: '2026-10-08T10:00:00.000Z',
  today: BUGUN,
  streak: { current: 2, longest: 4 },
  track: [IZ(1, 'claimed'), IZ(2, 'claimed'), IZ(3, 'next'), IZ(4, 'upcoming')],
};
const ev = (today: object) => gunlukDonusEvCoz({ ...EV, today: { ...BUGUN, ...today } });

let agac: ReactTestRenderer.ReactTestRenderer | undefined;
beforeEach(() => {
  for (const k of Object.keys(mockYanitlar)) delete mockYanitlar[k];
  mockIstekler.length = 0;
  mockSheet.mockClear();
  jest.restoreAllMocks();
  useGunlukDonus.setState({
    home: undefined,
    sahneAcik: false,
    tahsilEdiliyor: false,
    hataMesaji: undefined,
    justClaimedDay: undefined,
    hesapBaglaAcik: false,
    sonOkuma: Date.now(),
  });
});
afterEach(() => {
  act(() => agac?.unmount());
  agac = undefined;
  i18next.changeLanguage('en');
});

const ciz = (el: React.ReactElement) => {
  act(() => {
    agac = ReactTestRenderer.create(el);
  });
  return agac!;
};
const metinler = (a: ReactTestRenderer.ReactTestRenderer) =>
  a.root.findAll(n => (n.type as unknown) === 'Text').map(n => [].concat(n.props.children).join(''));
const kartBasi = (a: ReactTestRenderer.ReactTestRenderer) => a.root.findByProps({ testID: 'gunluk-donus-karti' });
/** Basılan HOST tuş (ortak `Bas` sarmalayıcısı değil: his onun `onPress`inde). */
const tus = (a: ReactTestRenderer.ReactTestRenderer, id: string) =>
  a.root.find(n => n.props.testID === id && n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' && (n.type as unknown) !== 'View');

describe('Activity kartı', () => {
  it('okunmadı / available:false → sıfır iz; görünüşte ev okunur', async () => {
    useGunlukDonus.setState({ sonOkuma: undefined });
    const a = ciz(<GunlukDonusKarti />);
    expect(a.toJSON()).toBeNull();
    expect(mockIstekler).toContain('GET /daily-return/home');
    act(() => useGunlukDonus.setState({ home: gunlukDonusEvCoz({ available: false, serverNow: EV.serverNow }) }));
    expect(a.toJSON()).toBeNull();
    // Tek otorite `available`: kapalı yanıt `today` taşısa da kart çizilmez.
    act(() => useGunlukDonus.setState({ home: gunlukDonusEvCoz({ ...EV, available: false }) }));
    expect(a.toJSON()).toBeNull();
  });

  it('toplanabilir: başlık · "Day 3 is ready" · READY; dokunuş light → sahne', () => {
    const his = jest.spyOn(fx, 'his');
    useGunlukDonus.setState({ home: ev({}) });
    const a = ciz(<GunlukDonusKarti />);
    const m = metinler(a);
    expect(m).toEqual(expect.arrayContaining(['DAILY RETURN', 'Day 3 is ready for you.', 'READY']));
    expect(m.join('|')).not.toMatch(/still yours|TOMORROW/);
    act(() => kartBasi(a).props.onPress());
    expect(his).toHaveBeenCalledWith('light');
    expect(useGunlukDonus.getState().sahneAcik).toBe(true);
  });

  it('toplayamayan hesap: READY yerine duvarın tek metni + ikon', () => {
    useGunlukDonus.setState({ home: ev({ rewardEligible: false }) });
    const a = ciz(<GunlukDonusKarti />);
    const m = metinler(a).join('|');
    expect(m).toContain(tT('sk.terminal.hata.hesapBagla'));
    expect(m).not.toMatch(/READY|is ready/);
    expect(a.root.findAll(n => n.props.ad === 'person.crop.circle.badge.exclamationmark')).toHaveLength(1);
  });

  it('alındı: mühürlü satır · hâlâ senin · mühür + YARIN önizlemesi (gün 4 altını)', () => {
    useGunlukDonus.setState({ home: ev({ claimable: false, claimed: true, nextClaimAt: '2026-10-09T00:00:00.000Z' }) });
    const a = ciz(<GunlukDonusKarti />);
    const m = metinler(a);
    expect(m.join('|')).toMatch(/^.*Sealed for today — the gate reopens at .+/m);
    expect(m).toEqual(expect.arrayContaining(['Day 3 is still yours.', 'TOMORROW', '+9g']));
    expect(a.root.findAll(n => n.props.ad === 'checkmark.seal.fill')).toHaveLength(1);
  });

  it('TR: üretici tablosundan (elle metin yok)', () => {
    i18next.changeLanguage('tr');
    useGunlukDonus.setState({ home: ev({}) });
    const m = metinler(ciz(<GunlukDonusKarti />));
    expect(m).toEqual(expect.arrayContaining(['GÜNLÜK DÖNÜŞ', 'Gün 3 seni bekliyor.', 'HAZIR']));
  });
});

describe('sahne CTA (a: yalnız kapatma + CTA)', () => {
  const sahne = (home: ReturnType<typeof ev>) => {
    useGunlukDonus.setState({ home, sahneAcik: true });
    return ciz(<GunlukDonusSahnesi />);
  };

  it('kapalıyken çizilmez', () => {
    useGunlukDonus.setState({ home: ev({}) });
    expect(ciz(<GunlukDonusSahnesi />).root.findAll(n => n.props.testID === 'gunluk-donus-claim')).toHaveLength(0);
  });

  it('toplanabilir: CLAIM DAY 3 → light + POST; duvar yok', async () => {
    const his = jest.spyOn(fx, 'his');
    const a = sahne(ev({}));
    expect(metinler(a)).toContain('CLAIM DAY 3');
    expect(a.root.findAll(n => n.props.testID === 'sk-odul-duvari-daily_return')).toHaveLength(0);
    await act(async () => tus(a, 'gunluk-donus-claim').props.onPress());
    expect(his).toHaveBeenCalledWith('light');
    expect(mockIstekler).toEqual(['POST /daily-return/claim']);
  });

  it('toplayamayan hesap: CLAIM yerine daily_return duvarı → light + sheet; POST yok; bağlanınca ev okunur', async () => {
    const his = jest.spyOn(fx, 'his');
    const a = sahne(ev({ rewardEligible: false }));
    expect(metinler(a).join('|')).not.toContain('CLAIM DAY');
    const duvar = a.root.findByProps({ testID: 'sk-odul-duvari-daily_return' });
    act(() => duvar.props.onPress());
    expect(his).toHaveBeenCalledWith('light');
    expect(useGunlukDonus.getState().hesapBaglaAcik).toBe(true);
    expect(mockSheet).toHaveBeenLastCalledWith(expect.objectContaining({ acik: true }));
    expect(mockIstekler).toEqual([]);
    await act(async () => mockSheet.mock.calls.at(-1)[0].baglandi());
    expect(mockIstekler).toEqual(['GET /daily-return/home']);
  });

  it('alındı: "Claimed — return tomorrow"; CLAIM ve duvar yok', () => {
    const a = sahne(ev({ claimable: false, claimed: true }));
    expect(metinler(a).join('|')).toContain('Claimed — return tomorrow');
    expect(a.root.findAll(n => n.props.testID === 'gunluk-donus-claim')).toHaveLength(0);
    expect(a.root.findAll(n => n.props.testID === 'sk-odul-duvari-daily_return')).toHaveLength(0);
  });

  it('hata satırı CTA üstünde + Tekrar Dene', async () => {
    useGunlukDonus.setState({ hataMesaji: 'Network error' });
    const a = sahne(ev({}));
    const m = metinler(a);
    expect(m.indexOf('Network error')).toBeGreaterThanOrEqual(0);
    expect(m).toContain('Try Again');
    expect(m.indexOf('Try Again')).toBeLessThan(m.indexOf('CLAIM DAY 3'));
    await act(async () => a.root.findByProps({ testID: 'gunluk-donus-tekrar' }).props.onPress());
    expect(mockIstekler).toEqual(['POST /daily-return/claim']);
  });

  it('kapat → sahne kapanır', () => {
    const a = sahne(ev({}));
    act(() => a.root.findByProps({ testID: 'gunluk-donus-kapat' }).props.onPress());
    expect(useGunlukDonus.getState().sahneAcik).toBe(false);
  });
});
