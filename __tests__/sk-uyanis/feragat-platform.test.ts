/**
 * Feragat platforma göre (RN Blok 473 · onay 117 Y-2). Server `GET /app-disclaimer`
 * Android varyantını (D-2: Apple cümlesi + Google Play eşi) yalnız açık
 * `?platform=android` ile verir; platformsuz istek Apple-only döner.
 *   · iOS: istek platformsuz, offline yedekte Google Play 0.
 *   · Android: istek `platform=android` taşır, offline yedek D-2 cümlesini TEK kez taşır.
 * Baytlar Server'ın kendi `platformaGore` çıktısıdır (`tools/sk-uyanis/ayna.mjs`).
 */
import fs from 'fs';
import path from 'path';
import { Platform } from 'react-native';
import ayna from '../../src/sk/uyanis/yasal/disclaimer.ayna.json';

const D2 = {
  en: 'On Android, payment is charged to your Google Play account; you can cancel anytime in the Google Play Store app → Profile → Payments & subscriptions → Subscriptions.',
  tr: "Android'de ödeme Google Play hesabına tahsil edilir; istediğin zaman Google Play Store uygulamasında Profil → Ödemeler ve abonelikler → Abonelikler'den iptal edebilirsin.",
};
const sayi = (metin: string, parca: string) => metin.split(parca).length - 1;

import { yasalUyariSorgusu } from '../../src/sk/uyanis/servis/istemci';
import { YEDEK, gosterilecek } from '../../src/sk/uyanis/yasal/yasal';

const ilkOS = Platform.OS;
const platform = (os: 'ios' | 'android') => Object.defineProperty(Platform, 'OS', { get: () => os, configurable: true });
afterEach(() => {
  platform(ilkOS as 'ios');
});

describe('feragat platforma göre (Y-2)', () => {
  // `@env` babel'da gömülür (API_URL testte yok → istek atılmaz); sorgu saf yardımcıda ölçülür,
  // çağrı satırı da kaynakta: `yasalUyariOku` yardımcıyı `guvenliGet`e geçirmezse kırmızı.
  it('iOS: istek platformsuz (Apple-only varsayılan)', () => {
    platform('ios');
    expect(yasalUyariSorgusu()).toBeUndefined();
  });

  it('Android: istek `platform=android` taşır', () => {
    platform('android');
    expect(yasalUyariSorgusu()).toEqual({ platform: 'android' });
  });

  it('`yasalUyariOku` sorguyu `GET /app-disclaimer`a geçirir', () => {
    const kaynak = fs.readFileSync(path.resolve(__dirname, '../../src/sk/uyanis/servis/istemci.ts'), 'utf8');
    expect(kaynak).toMatch(/export const yasalUyariOku = \(\) => guvenliGet<YasalUyari>\('\/app-disclaimer', yasalUyariSorgusu\(\)\);/);
  });

  it('iOS offline yedek: Google Play 0 (EN+TR)', () => {
    platform('ios');
    for (const dil of ['en', 'tr'] as const) {
      expect(sayi(YEDEK[dil].firstLaunch.body, 'Google Play')).toBe(0);
      expect(YEDEK[dil].firstLaunch.body).toBe(ayna[dil].firstLaunch.body);
      expect(gosterilecek(null, dil)).toBe(YEDEK[dil]);
    }
  });

  it('Android offline yedek: D-2 cümlesi TEK kez, gövde Server android aynası (EN+TR)', () => {
    platform('android');
    for (const dil of ['en', 'tr'] as const) {
      expect(sayi(YEDEK[dil].firstLaunch.body, D2[dil])).toBe(1);
      expect(YEDEK[dil].firstLaunch.body).toBe(ayna.android[dil].firstLaunch.body);
      expect(gosterilecek(null, dil).firstLaunch.body).toBe(ayna.android[dil].firstLaunch.body);
      // Gövde dışındaki her alan (başlık, kabul, para birimi, alt notlar) Apple yüküyle aynı.
      expect({ ...YEDEK[dil], firstLaunch: { ...YEDEK[dil].firstLaunch, body: ayna[dil].firstLaunch.body } }).toEqual({
        ...ayna[dil],
        locale: dil,
        policyVersion: null,
        policyLastUpdated: null,
      });
    }
  });

  it('ayna: Android varyantı Apple gövdesinden yalnız D-2 eki kadar farklı', () => {
    for (const dil of ['en', 'tr'] as const) {
      const apple = ayna[dil].firstLaunch.body;
      const android = ayna.android[dil].firstLaunch.body;
      expect(sayi(apple, 'Google Play')).toBe(0);
      expect(sayi(android, D2[dil])).toBe(1);
      expect(android.replace(` ${D2[dil]}`, '')).toBe(apple);
      expect(ayna.android[dil]).toEqual({ firstLaunch: { body: android } });
    }
  });
});
