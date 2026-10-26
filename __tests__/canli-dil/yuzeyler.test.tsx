/**
 * CANLI DİL — değişen yüzeylerin RENDER kanıtı (2026-10-07; emülatör yok: kare "ölçülemedi").
 * `tools/nobet/canli_dil.py` dizeyi tarar; burada dizenin gerçekten ekrana düştüğü,
 * eski sözün ekranda kalmadığı ölçülür: Kullanım Şartları · Gizlilik Politikası
 * (EN + TR, tüm bölümler) · ilk açılış yasal uyarısı (sunucu yokken yedek) ·
 * Onboarding 1. sayfa konum satırı (kanonik slogan).
 */
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import enYerel from '../../src/localization/locales/en.json';
import trYerel from '../../src/localization/locales/tr.json';

const mockDil = { language: 'en' };
jest.mock('i18next', () => ({
  get language() {
    return mockDil.language;
  },
  t: (k: string) => k,
}));
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (k: string) => {
      const kok = (mockDil.language === 'tr' ? require('../../src/localization/locales/tr.json') : require('../../src/localization/locales/en.json')) as Record<string, unknown>;
      return k.split('.').reduce<unknown>((o, p) => (o as Record<string, unknown> | undefined)?.[p], kok) ?? k;
    },
  }),
}));
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn(), canGoBack: () => true }),
}));
jest.mock('../../src/sk/ekranlar/rehber/huni', () => ({ huni: () => {} }));

import TermsOfUseScreen from '../../src/screens/Legal/TermsOfUseScreen';
import PrivacyPolicyScreen from '../../src/screens/Legal/PrivacyPolicyScreen';
import { YasalUyariKatmani } from '../../src/sk/uyanis/yasal/YasalUyariKatmani';
import { useYasal, yasal, YEDEK } from '../../src/sk/uyanis/yasal/yasal';
import { Onboarding } from '../../src/sk/ekranlar/rehber/Onboarding';
import { NavigationContainer } from '@react-navigation/native';
import { skT } from '../../src/sk/kabuk/dil';
import { kurEtiketi, sanalKurCumle } from '../../src/sk/para/kurAdi';
import { gunlukTorenUstu } from '../../src/sk/ekranlar/ilerleme/durum';
import ilerlemeEn from '../../src/sk/ekranlar/ilerleme/dil/en.json';
import ilerlemeTr from '../../src/sk/ekranlar/ilerleme/dil/tr.json';
import seferTr from '../../src/sk/ekranlar/sefer/dil/tr.json';
import defterTr from '../../src/sk/ekranlar/defterler/dil/tr.json';

jest.setTimeout(60_000);

/** Server `tests/sk/canli-dil.test.ts` ile aynı desen (+ RN: SIM rozeti, · sim eki). */
const YASAK =
  /simulat|simülasyon|simulasyon|simüle|\bsimule|SİMÜL|SIMÜL|\bdemo\b|\bstale\b|bayat|BAYAT|replayed price|tekrar oynatılmış|· ?sim\b/i;
const SLOGAN = { en: 'Live Data · Virtual Money · Real Discipline', tr: 'Canlı Veri · Sanal Para · Gerçek Disiplin' };

type R = ReactTestRenderer.ReactTestRenderer;
const metinler = (r: R) =>
  r.root
    .findAll(n => (n.type as unknown) === 'Text')
    .map(n => [n.props.children].flat(9).filter(c => typeof c === 'string' || typeof c === 'number').join(''));

const ciz = async (el: React.ReactElement) => {
  let r!: R;
  await act(async () => {
    r = ReactTestRenderer.create(el);
  });
  return r;
};

const nav = { goBack: jest.fn() } as never;
const rota = {} as never;

describe.each(['en', 'tr'] as const)('canlı dil yüzeyleri · %s', dil => {
  beforeEach(() => {
    mockDil.language = dil;
  });

  it('Kullanım Şartları: bütün bölümler çizilir, eski söz yok, canlı veri · sanal para söylenir', async () => {
    const r = await ciz(<TermsOfUseScreen navigation={nav} route={rota} />);
    const m = metinler(r);
    const yerel = dil === 'tr' ? trYerel : enYerel;
    for (const b of yerel.termsOfUse.sections) expect(m).toContain(b.title);
    expect(m.filter(s => YASAK.test(s))).toEqual([]);
    const hepsi = m.join('\n');
    if (dil === 'en') {
      expect(m).toContain('3. SERVICE DESCRIPTION (LIVE DATA · VIRTUAL $)');
      expect(hepsi).toContain('Live data, virtual money. All trading mechanics inside the App are virtual.');
      expect(m).toContain('Last Updated: 2026-10-26');
      // Blok 480: metin Server TERMS_EN/TR'nin aynısı (kosullar_esitlik); sanal $ asla satılmaz (Şartlar §3).
      expect(hepsi).toContain('virtual dollars (virtual $) and Gold, together with virtual items. Virtual $ is the primary in-game currency. It is never sold');
      expect(hepsi).not.toMatch(/acquire them via in-app purchases|\\"USD\\"/);
    } else {
      expect(m).toContain('3. HİZMETİN TANIMI (CANLI VERİ · SANAL $)');
      expect(hepsi).toContain('Canlı veri, sanal para. Uygulama içindeki tüm işlem mekanikleri sanaldır.');
      expect(m).toContain('Son Güncelleme: 2026-10-26');
      expect(hepsi).toContain('sanal dolar (sanal $) ve Gold oyun-içi birimleriyle birlikte sanal eşyalar kullanır. Sanal $ birincil oyun-içi para birimidir. Asla satılmaz');
      expect(hepsi).not.toMatch(/satın alma yoluyla edinebilirler/);
    }
    act(() => r.unmount());
  });

  it('Gizlilik Politikası: bütün bölümler çizilir, "simülasyon" yerine oyun', async () => {
    const r = await ciz(<PrivacyPolicyScreen navigation={nav} route={rota} />);
    const m = metinler(r);
    const yerel = dil === 'tr' ? trYerel : enYerel;
    for (const b of yerel.privacyPolicy.sections) expect(m).toContain(b.title);
    expect(m.filter(s => YASAK.test(s))).toEqual([]);
    expect(m.join('\n')).toContain(dil === 'tr' ? 'ilerlemeni kaydetmek ve oyunu çalıştırmak.' : 'save progress, and run the game.');
    act(() => r.unmount());
  });

  it('ilk açılış yasal uyarısı (sunucu yokken yedek): başlık Live Data · Virtual $, inkâr yok', async () => {
    yasal.sifirla();
    useYasal.setState({ acik: true, denetlendi: true });
    const r = await ciz(<YasalUyariKatmani kabulEdildi={() => {}} />);
    const m = metinler(r);
    expect(m).toContain(dil === 'tr' ? 'Canlı veri · Sanal $' : 'Live Data · Virtual $');
    expect(m.filter(s => YASAK.test(s))).toEqual([]);
    // Yedeğin çizilmeyen alanları da canlı dilde (sunucu cevabıyla aynı biçim).
    expect(YEDEK[dil].priceTag).toBe(dil === 'tr' ? 'Canlı veri · Sanal $' : 'Live Data · Virtual $');
    expect(YEDEK[dil].tradingFooter.text).not.toMatch(YASAK);
    act(() => r.unmount());
  });

  it('Onboarding 1. sayfa: konum satırı kanonik slogan', async () => {
    const r = await ciz(
      <NavigationContainer>
        <Onboarding bitti={() => {}} />
      </NavigationContainer>,
    );
    const m = metinler(r);
    expect(m).toContain(SLOGAN[dil]);
    expect(m.filter(s => YASAK.test(s))).toEqual([]);
    act(() => r.unmount());
  });

  it('KARAR 64/65: çip + çekmece Daily Operation; Streak adı TR\'de de Streak', () => {
    const op = dil === 'tr' ? { cip: 'GÜNLÜK OP', cekmece: 'GÜNLÜK OPERASYON' } : { cip: 'DAILY OP', cekmece: 'DAILY OPERATION' };
    // Kabuk çipi ekranda `skT(cipDilAnahtari(cip), cip.ad)` ile çizilir (sözleşme `ad`ı iOS kimliği, kalır).
    expect(skT('sk.cip.daily.challenge', 'DAILY CHALLENGE')).toBe(op.cip);
    expect(skT('sk.cekmece.daily.challenge', 'DAILY CHALLENGE')).toBe(op.cekmece);
    const ilerleme = (dil === 'tr' ? ilerlemeTr : ilerlemeEn) as Record<string, string>;
    expect(ilerleme['page.dailyChallenge']).toBe(dil === 'tr' ? 'Günlük Operasyon' : 'Daily Operation');
    if (dil === 'tr') {
      expect(ilerlemeTr['daily.claim.title']).toBe('Günlük Operasyon Tamam');
      expect((defterTr as Record<string, string>)['dayLedger.row.kalici.enUzunSeri']).toBe('En uzun Streak');
      expect((seferTr as Record<string, string>)['sefer.road.opens']).toBe("Streak'in %d. gününde açılır.");
    }
  });

  it('KARAR 65: günlük tahsil töreninin üst satırı oyuncunun dilinde (EN iOS ile aynı)', () => {
    expect(gunlukTorenUstu(false)).toBe(dil === 'tr' ? '◇  GÜNLÜK OPERASYON TAMAM  ◇' : '◇  DAILY OPERATION COMPLETE  ◇');
    expect(gunlukTorenUstu(true)).toBe('◇  FIRST DAILY CLAIM  ◇');
  });

  it('yetersiz sanal $ uyarısı: satın alma yok, ücretsiz kaynaklara yönlendirir', () => {
    const yerel = (dil === 'tr' ? trYerel : enYerel) as { errors: { backend: Record<string, string> } };
    const m = yerel.errors.backend.insufficientFundsUsd;
    expect(m).toMatch(dil === 'tr' ? /Sanal \$ asla satılmaz, ücretsiz edinilir/ : /Virtual \$ is never sold; it comes free/);
    expect(m).not.toMatch(/buy more|alın\./i);
  });

  it('kur adı (h.34): sözleşme kodu USD ekranda VIRTUAL $ / SANAL $; öteki kodlar aynen', () => {
    expect(kurEtiketi('USD')).toBe(dil === 'tr' ? 'SANAL $' : 'VIRTUAL $');
    expect(sanalKurCumle()).toBe(dil === 'tr' ? 'sanal $' : 'virtual $');
    expect(kurEtiketi('GOLD')).toBe('GOLD');
    expect(kurEtiketi('Laser Core')).toBe('Laser Core');
    expect(kurEtiketi(undefined)).toBe('');
  });
});
