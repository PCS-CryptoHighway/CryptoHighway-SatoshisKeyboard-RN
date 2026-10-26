// Blok 480 · 485: Kullanım Şartları = Server /terms (tools/nobet/kosullar_esitlik.py
// kaynağı ve iki platform çıktısını bayt bayt ölçer); burada platform seçiminin
// davranışı literal çivili: Android'de Apple ödeme/lisans/iade sözü yok, iOS'ta
// Google Play / Android sözü yok (Server `termsPlatformaGore`).
import en from '../../src/localization/locales/en.json';
import tr from '../../src/localization/locales/tr.json';
import { LegalSection, termsPlatforma } from '../../src/screens/Legal/termsPlatforma';

const diller = {
  en: {
    kaynak: en,
    apple: /Apple Account|App Store|StoreKit|Apple-branded|Apple Standard EULA|reportaproblem|solely by Apple/,
    lisans: ['6. LICENSE AND APPLE STANDARD EULA', '6. LICENSE'],
    pazar: '• Marketplace. ',
  },
  tr: {
    kaynak: tr,
    apple: /Apple Hesab|App Store|StoreKit|Apple markalı|Apple Standart EULA|reportaproblem|yalnızca Apple/,
    lisans: ['6. LİSANS VE APPLE STANDART EULA', '6. LİSANS'],
    pazar: '• Pazar. ',
  },
} as const;

describe.each(Object.entries(diller))('termsOfUse %s', (_dil, d) => {
  const bolumler = d.kaynak.termsOfUse.sections as LegalSection[];
  const metin = (s: LegalSection[]) => s.map(b => b.content).join('\n');

  it('15 bölüm, ilk başlık Server numarasıyla, §3 tek ad', () => {
    expect(bolumler).toHaveLength(15);
    expect(bolumler[0].title.startsWith('1. ')).toBe(true);
    expect(bolumler[2].content).toContain(d.pazar);
  });

  it('Android: Apple ödeme/lisans/iade sözü 0, Google Play yolları var, §6 Android başlığı', () => {
    const a = termsPlatforma(bolumler, 'android');
    expect(a).toHaveLength(15);
    expect(metin(a)).not.toMatch(d.apple);
    expect(metin(a)).toMatch(/Google Play Billing/);
    expect(a[5].title).toBe(d.lisans[1]);
    a.forEach(b => expect(b).not.toHaveProperty('androidTitle'));
  });

  it('iOS: Google Play / Android 0, Apple satırları aynen, §6 Apple başlığı', () => {
    const i = termsPlatforma(bolumler, 'ios');
    expect(metin(i)).not.toMatch(/Google Play|Android/);
    expect(metin(i)).toMatch(/StoreKit/);
    expect(i[5].title).toBe(d.lisans[0]);
    i.forEach((b, n) => {
      const kalan = b.content.split('\n');
      bolumler[n].content
        .split('\n')
        .filter(l => !/Android/.test(l))
        .forEach(l => expect(kalan).toContain(l));
    });
  });
});
