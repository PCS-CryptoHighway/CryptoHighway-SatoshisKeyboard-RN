// Blok 480: Kullanım Şartları = Server /terms (tools/nobet/kosullar_esitlik.py
// bayt eşitliğini ölçer); burada platform seçimi: Android tam metin, iOS'ta
// §5 Android maddesi düşer (Server `termsPlatformaGore`).
import en from '../../src/localization/locales/en.json';
import tr from '../../src/localization/locales/tr.json';
import { termsPlatforma } from '../../src/screens/Legal/termsPlatforma';

const diller = { en, tr } as const;

describe.each(Object.entries(diller))('termsOfUse %s', (_dil, kaynak) => {
  const bolumler = kaynak.termsOfUse.sections;
  const metin = (s: { content: string }[]) => s.map(b => b.content).join('\n');

  it('15 bölüm, ilk başlık Server numarasıyla', () => {
    expect(bolumler).toHaveLength(15);
    expect(bolumler[0].title.startsWith('1. ')).toBe(true);
  });

  it('Android: tam metin, Google Play maddesi bir kez', () => {
    const a = termsPlatforma(bolumler, 'android');
    expect(a).toEqual(bolumler);
    expect(metin(a).split('\n').filter(l => /Google Play/.test(l))).toHaveLength(1);
  });

  it('iOS: Google Play / Android 0, gerisi aynen', () => {
    const i = termsPlatforma(bolumler, 'ios');
    expect(metin(i)).not.toMatch(/Google Play|Android/);
    expect(i).toHaveLength(bolumler.length);
    i.forEach((b, n) => {
      expect(b.title).toBe(bolumler[n].title);
      const fark = bolumler[n].content.split('\n').filter(l => !b.content.split('\n').includes(l));
      expect(fark.length).toBe(n === 4 ? 1 : 0);
    });
  });
});
