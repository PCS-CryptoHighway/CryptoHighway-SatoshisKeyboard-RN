/**
 * RN X45 — piyasa hata eşlemesi iOS `SKPiyasaHatasi.sinifla` / `SKPiyasaDurumu` ile aynı: 401 · 409 ACCOUNT_REQUIRED ·
 * 403 ACCOUNT_LINK_REQUIRED → hesap; 429 → sınırlı (ret değil, bekleme). Metinler onaylı baytlar: hesap
 * `sk.paket.hata.hesap` · ekran satırı `sk.m3.durum.sinirli` (BÜYÜK HARF kök ailesi) · eylem hatası
 * `errors.backend.rateLimited` (cümle; iOS 78ce4cef).
 */
import i18next from 'i18next';
import { PiyasaIstekHatasi, hataSinifla } from '../servis';
import { durumHatadan, durumSatiri, hataMetni } from '../durum';
import { hata } from '../__yardim__/sunucu';
import en from '../../../localization/locales/en.json';
import tr from '../../../localization/locales/tr.json';

// Uygulama dil dosyası gerçek i18next'e yüklenir (`lfa/rozetPasif.test` kalıbı): eylem hatası tablodan okunmalı, koddaki
// EN yedekten değil — TR vakası bunu ayırır.
beforeAll(async () => {
  await i18next.init({
    lng: 'en',
    fallbackLng: false,
    resources: { en: { translation: en }, tr: { translation: tr } },
    interpolation: { escapeValue: false },
  });
});
afterEach(() => i18next.changeLanguage('en'));

describe('sınıflama sırası (iOS)', () => {
  it.each([
    [hata(401), 'hesapGerekli', 'hesap'],
    [hata(409, 'ACCOUNT_REQUIRED'), 'hesapGerekli', 'hesap'],
    [hata(403, 'ACCOUNT_LINK_REQUIRED'), 'hesapGerekli', 'hesap'],
    [hata(403, 'NOT_CREATOR'), 'kurucuDegil', 'offline'],
    [hata(404), 'modulKapali', 'kapali'],
    [hata(429), 'sinirli', 'sinirli'],
    [hata(418), 'istekReddi', 'istekReddi'],
    [hata(503), 'ulasilamadi', 'offline'],
  ])('%p → %s → ekran %s', (e, tur, ekran) => {
    expect(hataSinifla(e)).toBe(tur);
    expect(durumHatadan(new PiyasaIstekHatasi(hataSinifla(e)))).toBe(ekran);
  });
});

describe('metinler onaylı baytlar', () => {
  it('hesap: ekran satırı ve eylem hatası aynı hesap cümlesi', () => {
    expect(durumSatiri('hesap')).toBe('Connect your account with Apple or Google first.');
    expect(hataMetni('hesapGerekli')).toBe(durumSatiri('hesap'));
  });

  it('sınırlı: ekran satırı BÜYÜK HARF kök ailesi, eylem hatası cümle — iki ayrı rol', () => {
    expect(durumSatiri('sinirli')).toBe('TOO MANY REQUESTS · WAIT A MINUTE');
    expect(hataMetni('sinirli')).toBe(en.errors.backend.rateLimited);
    expect(hataMetni('sinirli')).toBe('Too many attempts. Give it a minute and try again.');
    expect(hataMetni('sinirli')).not.toBe(durumSatiri('sinirli'));
  });

  it('dil dosyası: iOS 78ce4cef baytları EN + TR', () => {
    expect(en.errors.backend.rateLimited).toBe('Too many attempts. Give it a minute and try again.');
    expect(tr.errors.backend.rateLimited).toBe('Çok fazla deneme oldu. Bir dakika bekle, tekrar dene.');
  });

  it('i18next TR seçiliyken eylem hatası TR baytı', async () => {
    await i18next.changeLanguage('tr');
    expect(hataMetni('sinirli')).toBe('Çok fazla deneme oldu. Bir dakika bekle, tekrar dene.');
    expect(durumSatiri('sinirli')).toBe('ÇOK FAZLA İSTEK · BİR DAKİKA BEKLE');
    expect(durumSatiri('hesap')).toBe('Önce hesabını Apple ya da Google ile bağla.');
  });
});
