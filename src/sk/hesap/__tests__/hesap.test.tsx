/**
 * KARAR 36 · hesap bağla sheet'i (RN-5).
 * Ölçülen: yalnız Apple/Google (e-posta seçeneği YOK) · Apple kapısı bayrak +
 * Android · tek bağlama yolu uyanışın `cuzdanBagla`sı · hata "bağlandı" demez ·
 * başarıda `baglandi` + kapanır · `cuzdanBagla` bağlamadan sonra `/sk/wallet`ı
 * YENİDEN okur · cümle Server'ın tek metniyle birebir (../Server varken).
 */
jest.mock('@env', () => ({ API_URL: 'http://test.invalid' }), { virtual: true });
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));

const mockGoogleGiris = jest.fn();
jest.mock('@react-native-google-signin/google-signin', () => ({
  GoogleSignin: {
    hasPlayServices: jest.fn(async () => true),
    signIn: () => mockGoogleGiris(),
  },
}));
const mockKullanici = { uid: 'u1', getIdToken: jest.fn(async () => 't') };
const mockBagla = jest.fn();
jest.mock('@react-native-firebase/auth', () => ({
  __esModule: true,
  getAuth: () => ({ currentUser: mockKullanici }),
  linkWithCredential: (...a: unknown[]) => mockBagla(...a),
  linkWithPopup: (...a: unknown[]) => mockBagla(...a),
  GoogleAuthProvider: { credential: (t: string) => ({ t }) },
  OAuthProvider: class {
    addScope() {}
  },
}));
const mockApi = {
  cuzdanBagla: jest.fn(),
  cuzdanOku: jest.fn(),
};
jest.mock('../../uyanis/servis/istemci', () => ({
  ...jest.requireActual('../../uyanis/servis/istemci'),
  cuzdanBagla: (...a: unknown[]) => mockApi.cuzdanBagla(...a),
  cuzdanOku: () => mockApi.cuzdanOku(),
}));

import fs from 'fs';
import path from 'path';
import React from 'react';
import { Platform } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { useFlagsStore } from '../../../store/flagsStore';
import { servisler, useUyanisServis } from '../../uyanis/servis/servisler';
import { SkHesapBaglaSheet } from '../SkHesapBaglaSheet';
import tablo from '../dil-tablo.json';
import { kardes, olcumlu } from '../../../../tools/jest/kardesDepo';

const CUZDAN = (connected: boolean) => ({
  connected,
  provider: connected ? 'GOOGLE' : null,
  account: { linked: true },
  starterPack: { grantedAt: connected ? '2026-10-02T00:00:00.000Z' : null },
});

type K = ReactTestRenderer.ReactTestRenderer;
const varMi = (k: K, id: string) => k.root.findAll(n => n.props.testID === id).length > 0;
const metinler = (k: K) => k.root.findAll(n => (n.type as unknown) === 'Text').map(n => [n.props.children].flat().join(''));
const bas = async (k: K, id: string) => {
  const t = k.root.findAll(n => n.props.testID === id && typeof n.props.onPress === 'function')[0];
  await act(async () => t.props.onPress());
};

let son: K | undefined;
const ciz = async (el: React.ReactElement) => {
  await act(async () => {
    son = ReactTestRenderer.create(el);
  });
  return son!;
};

beforeEach(() => {
  servisler.sifirla();
  mockGoogleGiris.mockReset().mockResolvedValue({ type: 'success', data: { idToken: 'gid' } });
  mockBagla.mockReset().mockResolvedValue(undefined);
  mockApi.cuzdanBagla.mockReset().mockResolvedValue({ veri: CUZDAN(true) });
  mockApi.cuzdanOku.mockReset().mockResolvedValue({ veri: { ...CUZDAN(true), okunan: 'taze' } });
  useFlagsStore.setState({ userFlags: {}, globalFlags: {} });
});
afterEach(() => {
  act(() => son?.unmount());
  son = undefined;
});

describe('sheet', () => {
  it('yalnız Google (Apple bayrağı kapalı); e-posta seçeneği YOK; neden satırı Server cümlesi', async () => {
    const k = await ciz(<SkHesapBaglaSheet acik kapat={jest.fn()} />);
    expect(varMi(k, 'sk-hesap-bagla-google')).toBe(true);
    expect(varMi(k, 'sk-hesap-bagla-apple')).toBe(false);
    expect(metinler(k).filter(m => /mail|e-posta/i.test(m))).toEqual([]);
    expect(k.root.findAll(n => typeof n.props.testID === 'string' && /mail|eposta/i.test(n.props.testID))).toHaveLength(0);
    expect(metinler(k)).toContain('Connect your account with Apple or Google first.');
  });

  it('Apple kapısı yalnız SK_APPLE_OAUTH_ENABLED açık + Android', async () => {
    useFlagsStore.setState({ userFlags: { SK_APPLE_OAUTH_ENABLED: true } });
    const os = Platform.OS;
    Object.defineProperty(Platform, 'OS', { value: 'android', configurable: true });
    try {
      const k = await ciz(<SkHesapBaglaSheet acik kapat={jest.fn()} />);
      expect(varMi(k, 'sk-hesap-bagla-apple')).toBe(true);
      expect(varMi(k, 'sk-hesap-bagla-google')).toBe(true);
    } finally {
      Object.defineProperty(Platform, 'OS', { value: os, configurable: true });
    }
  });

  it('Google → Firebase bağlama → /sk/wallet/link → baglandi + kapat', async () => {
    const kapat = jest.fn();
    const baglandi = jest.fn();
    const k = await ciz(<SkHesapBaglaSheet acik kapat={kapat} baglandi={baglandi} />);
    await bas(k, 'sk-hesap-bagla-google');
    expect(mockBagla).toHaveBeenCalledTimes(1);
    expect(mockApi.cuzdanBagla).toHaveBeenCalledWith('GOOGLE');
    expect(baglandi).toHaveBeenCalledTimes(1);
    expect(kapat).toHaveBeenCalledTimes(1);
  });

  it('sunucu kanıtı reddederse (403 PROVIDER_PROOF_REQUIRED) satır yazılır; baglandi YOK, sheet açık kalır', async () => {
    mockApi.cuzdanBagla.mockResolvedValue({ hata: { status: 403, code: 'PROVIDER_PROOF_REQUIRED' } });
    const kapat = jest.fn();
    const baglandi = jest.fn();
    const k = await ciz(<SkHesapBaglaSheet acik kapat={kapat} baglandi={baglandi} />);
    await bas(k, 'sk-hesap-bagla-google');
    expect(varMi(k, 'sk-hesap-bagla-hata')).toBe(true);
    expect(baglandi).not.toHaveBeenCalled();
    expect(kapat).not.toHaveBeenCalled();
  });

  it('Google iptal → "iptal" satırı, sunucuya gidilmez', async () => {
    mockGoogleGiris.mockResolvedValue({ type: 'cancelled' });
    const baglandi = jest.fn();
    const k = await ciz(<SkHesapBaglaSheet acik kapat={jest.fn()} baglandi={baglandi} />);
    await bas(k, 'sk-hesap-bagla-google');
    expect(mockApi.cuzdanBagla).not.toHaveBeenCalled();
    expect(varMi(k, 'sk-hesap-bagla-hata')).toBe(true);
    expect(baglandi).not.toHaveBeenCalled();
  });
});

describe('bağlamadan sonra /sk/wallet yeniden okunur (KARAR 36 sözleşmesi)', () => {
  it('başarıda cuzdanOku çağrılır ve depo TAZE okumayı taşır', async () => {
    const r = await servisler.cuzdanBagla('GOOGLE');
    expect(r).toEqual({});
    expect(mockApi.cuzdanOku).toHaveBeenCalledTimes(1);
    expect(useUyanisServis.getState().cuzdan).toMatchObject({ connected: true, okunan: 'taze' });
  });
  it('yeniden okuma düşerse bağlama cevabı kalır (uydurma yok)', async () => {
    mockApi.cuzdanOku.mockResolvedValue({ hata: { status: 503 } });
    await servisler.cuzdanBagla('GOOGLE');
    expect(useUyanisServis.getState().cuzdan).toEqual(CUZDAN(true));
  });
  it('bağlama başarısızsa /sk/wallet okunmaz', async () => {
    mockApi.cuzdanBagla.mockResolvedValue({ hata: { status: 403, code: 'PROVIDER_PROOF_REQUIRED' } });
    const r = await servisler.cuzdanBagla('GOOGLE');
    expect(r.hata).toBe('kanitYok');
    expect(mockApi.cuzdanOku).not.toHaveBeenCalled();
  });
});

describe('cümle = Server tek metni', () => {
  const server = kardes('Server');
  const oku = (g: string) => fs.readFileSync(server.dosya(g)!, 'utf8');
  olcumlu(server)('EN/TR = Server i18n paket.json › hata.hesap; EN = HESAP_GEREKLI_METNI + "."', () => {
    const en = JSON.parse(oku('src/content/sk/i18n/en/paket.json'));
    const tr = JSON.parse(oku('src/content/sk/i18n/tr/paket.json'));
    expect(tablo.en['sk.hesap.gerekli']).toBe(en['hata.hesap']);
    expect(tablo.tr['sk.hesap.gerekli']).toBe(tr['hata.hesap']);
    const metin = /HESAP_GEREKLI_METNI = '([^']+)'/.exec(oku('src/features/sk-ilerleme/hesap.ts'))?.[1];
    expect(`${metin}.`).toBe(tablo.en['sk.hesap.gerekli']);
  });
  it('EN ve TR aynı anahtarlar', () => {
    expect(Object.keys(tablo.en).sort()).toEqual(Object.keys(tablo.tr).sort());
    expect(path.basename(__filename)).toBe('hesap.test.tsx');
  });
});
