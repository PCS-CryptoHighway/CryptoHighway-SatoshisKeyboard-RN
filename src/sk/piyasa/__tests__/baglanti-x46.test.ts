/**
 * RN X46 — bağlantı kapısının iki sorusu (iOS `SKM3Istemci.istenebilir` / `oturumsuz`, KARAR 93 · Blok 240):
 * adres yoksa oturumsuz da değildir (gerçek çevrimdışı). `@env` derlemede gömüldüğü için karar saf fonksiyonda sınanır.
 */
let mockKullanici: { uid: string } | null = null;
jest.mock('../../../store/authStore', () => ({ useAuthStore: { getState: () => ({ user: mockKullanici }) } }));

import { baglanabilir, kapiKarari, oturumsuz } from '../baglanti';
import { durumHatadan, durumSatiri } from '../durum';
import { PiyasaIstekHatasi } from '../servis';

describe('bağlantı kapısı (iOS SKM3Istemci)', () => {
  it.each([
    ['adres + oturum', true, true, true, false],
    ['adres, oturum yok', true, false, false, true],
    ['adres yok, oturum var', false, true, false, false],
    ['adres yok, oturum yok', false, false, false, false],
  ])('%s → baglanabilir %s · oturumsuz %s', (_ad, adres, oturum, bag, otsuz) => {
    expect(kapiKarari(adres as boolean, oturum as boolean)).toEqual({ baglanabilir: bag, oturumsuz: otsuz });
  });

  it('oturumsuz hata ekranda hesap satırı, OFFLINE değil', () => {
    expect(durumHatadan(new PiyasaIstekHatasi('hesapGerekli'))).toBe('hesap');
    expect(durumSatiri('hesap')).not.toBe(durumSatiri('offline'));
  });
});

describe('sarıcılar gerçek girdilerle (jest derlemesinde `API_URL` boş = adres yok)', () => {
  it.each([[{ uid: 'u1' }], [null]])('adres yok, oturum %p → ikisi de false (gerçek çevrimdışı, hesap değil)', k => {
    mockKullanici = k;
    expect(baglanabilir()).toBe(false);
    expect(oturumsuz()).toBe(false);
  });
});

