/**
 * Blok 375 · KARAR 93 — rozet / yuva isteği düşünce EQUIPMENT sessiz kalmaz
 * (iOS `LFARozetHali` aynası). Sahte olan YALNIZ veri kancalarının ağ ucu,
 * oturum deposu ve gezinme; sınıflama, söz ve yüzey gerçek. EN + TR.
 */
import React from 'react';

let mockUid: string | undefined = 'u1';
let mockRozetSorgu: { data: unknown; isLoading: boolean; isError: boolean; error: unknown };
let mockYuvaSorgu: { data: unknown; isError: boolean; error: unknown };
jest.mock('../../src/hook/LFA/lfa.hook', () => ({
  useBadgeStatus: () => mockRozetSorgu,
  useRozetYuvalari: () => mockYuvaSorgu,
  useLFAGameItems: () => ({ data: undefined }),
}));
jest.mock('../../src/store/authStore', () => ({
  useAuthStore: (sel: (s: unknown) => unknown) => sel({ user: mockUid ? { uid: mockUid } : null }),
}));
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn() }),
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from '../../src/localization/locales/en.json';
import tr from '../../src/localization/locales/tr.json';
import EkipmanBolumu from '../../src/screens/ActivityScreen/components/EkipmanBolumu';
import { rozetHaliMetni, rozetHaliOku, rozetHaliSinifla } from '../../src/hook/LFA/rozetHali';

beforeAll(async () => {
  await i18next.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: false,
    resources: { en: { translation: en }, tr: { translation: tr } },
    interpolation: { escapeValue: false },
  });
});

// Blok 144 dersi: çizilen her yüzey sökülür (bölüm etiketinin giriş animasyonu
// zamanlayıcısı test ortamı kapandıktan sonra düşmesin).
const cizilenler: ReactTestRenderer.ReactTestRenderer[] = [];
afterEach(async () => {
  await act(async () => {
    cizilenler.splice(0).forEach(k => k.unmount());
  });
});
const ciz = async () => {
  let k!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    k = ReactTestRenderer.create(<EkipmanBolumu />);
  });
  cizilenler.push(k);
  return k;
};
const metinler = (k: ReactTestRenderer.ReactTestRenderer) =>
  k.root.findAll(n => typeof n.props.children === 'string' && typeof n.type === 'string').map(n => n.props.children as string);
const satir = (k: ReactTestRenderer.ReactTestRenderer, id: string) =>
  k.root.findAll(n => n.props.testID === id && typeof n.type === 'string').map(n => n.props.children as string);

const AG = { code: 'UNKNOWN', key: 'errors.auth.unknown' };

describe('rozetHali sınıflama (iOS LFARozetHali)', () => {
  it('404 kapalı · 401 / 409 ACCOUNT_REQUIRED / 403 ACCOUNT_LINK_REQUIRED hesap · ağ / 5xx / 409 başka OFFLINE', () => {
    expect(rozetHaliSinifla({ status: 404 })).toBe('kapali');
    expect(rozetHaliSinifla({ status: 401 })).toBe('hesap');
    expect(rozetHaliSinifla({ status: 409, backendCode: 'ACCOUNT_REQUIRED' })).toBe('hesap');
    expect(rozetHaliSinifla({ status: 403, backendCode: 'ACCOUNT_LINK_REQUIRED' })).toBe('hesap');
    expect(rozetHaliSinifla({ status: 403, backendCode: 'FORBIDDEN' })).toBe('offline');
    expect(rozetHaliSinifla({ status: 409, backendCode: 'NO_FUNDS' })).toBe('offline');
    expect(rozetHaliSinifla({ status: 503 })).toBe('offline');
    expect(rozetHaliSinifla(AG)).toBe('offline');
    expect(rozetHaliSinifla(undefined)).toBe('offline');
  });

  it('oturum yok → hesap; veri bir kez geldiyse hâl yok; hata yoksa hâl yok', () => {
    expect(rozetHaliOku(undefined, { isError: false, error: null, data: undefined })).toBe('hesap');
    expect(rozetHaliOku('u1', { isError: true, error: { status: 500 }, data: { equippedCount: 3 } })).toBeUndefined();
    expect(rozetHaliOku('u1', { isError: false, error: null, data: undefined })).toBeUndefined();
    expect(rozetHaliOku('u1', { isError: true, error: { status: 404 }, data: undefined })).toBe('kapali');
  });

  it('söz onaylı satırlardan: EN + TR', async () => {
    await act(async () => {
      await i18next.changeLanguage('en');
    });
    expect(rozetHaliMetni('offline')).toBe('OFFLINE · NOT CONNECTED');
    expect(rozetHaliMetni('kapali')).toBe('NOT OPEN ON THIS SERVER');
    expect(rozetHaliMetni('hesap')).toBe('Connect your account with Apple or Google first.');
    await act(async () => {
      await i18next.changeLanguage('tr');
    });
    expect(rozetHaliMetni('offline')).toBe('ÇEVRİMDIŞI · BAĞLI DEĞİL');
    expect(rozetHaliMetni('kapali')).toBe('BU SUNUCUDA AÇIK DEĞİL');
    expect(rozetHaliMetni('hesap')).toBe('Önce hesabını Apple ya da Google ile bağla.');
    await act(async () => {
      await i18next.changeLanguage('en');
    });
  });
});

describe('EQUIPMENT yüzeyi (Activity)', () => {
  beforeEach(() => {
    mockUid = 'u1';
    mockRozetSorgu = { data: undefined, isLoading: false, isError: true, error: AG };
    mockYuvaSorgu = { data: undefined, isError: true, error: AG };
  });

  it('ağ düştü: yuvalar "—" (0/3 değil) + iki OFFLINE satırı', async () => {
    const k = await ciz();
    const m = metinler(k);
    expect(m.filter(x => x === '—').length).toBe(3);
    expect(m).not.toContain('0/3');
    expect(satir(k, 'ekipman-yuva-hali')).toEqual(['OFFLINE · NOT CONNECTED']);
    expect(satir(k, 'ekipman-rozet-hali')).toEqual(['OFFLINE · NOT CONNECTED']);
  });

  it('404 → kapalı · 401 → hesap (OFFLINE değil)', async () => {
    mockYuvaSorgu = { data: undefined, isError: true, error: { status: 404 } };
    mockRozetSorgu = { data: undefined, isLoading: false, isError: true, error: { status: 401 } };
    const k = await ciz();
    expect(satir(k, 'ekipman-yuva-hali')).toEqual(['NOT OPEN ON THIS SERVER']);
    expect(satir(k, 'ekipman-rozet-hali')).toEqual(['Connect your account with Apple or Google first.']);
  });

  it('oturumsuz → hesap satırı (istek atılmaz, OFFLINE 0)', async () => {
    mockUid = undefined;
    mockRozetSorgu = { data: undefined, isLoading: false, isError: false, error: null };
    mockYuvaSorgu = { data: undefined, isError: false, error: null };
    const k = await ciz();
    expect(metinler(k)).not.toContain('OFFLINE · NOT CONNECTED');
    expect(satir(k, 'ekipman-rozet-hali')).toEqual(['Connect your account with Apple or Google first.']);
  });

  it('yükleniyor → gösterge, hâl satırı yok', async () => {
    mockRozetSorgu = { data: undefined, isLoading: true, isError: false, error: null };
    mockYuvaSorgu = { data: undefined, isError: false, error: null };
    const k = await ciz();
    expect(satir(k, 'ekipman-rozet-hali')).toEqual([]);
    expect(satir(k, 'ekipman-yuva-hali')).toEqual([]);
    expect(k.root.findAll(n => n.props.testID === 'ekipman-rozet-yukleniyor' && typeof n.type === 'string').length).toBe(1);
  });

  it('TR: ÇEVRİMDIŞI · BAĞLI DEĞİL', async () => {
    await act(async () => {
      await i18next.changeLanguage('tr');
    });
    const k = await ciz();
    expect(satir(k, 'ekipman-rozet-hali')).toEqual(['ÇEVRİMDIŞI · BAĞLI DEĞİL']);
    await act(async () => {
      await i18next.changeLanguage('en');
    });
  });
});
