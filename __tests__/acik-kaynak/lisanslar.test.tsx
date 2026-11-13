/**
 * X151 — açık kaynak lisansları sayfası (yasal alan, Gizlilik ve Kullanım Şartları'nın yanında).
 * Liste üretilir (`tools/lisans/uret.mjs`), bayatlığı `acik_kaynak` nöbeti yakalar; burada sayfa,
 * giriş noktaları ve üretilmiş varlığın sözleşmesi çivilenir.
 */
import fs from 'fs';
import path from 'path';
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';

const mockDil: { kod: 'en' | 'tr' } = { kod: 'en' };
jest.mock('react-i18next', () => {
  const kaynak = {
    en: jest.requireActual('../../src/localization/locales/en.json'),
    tr: jest.requireActual('../../src/localization/locales/tr.json'),
  };
  return {
    useTranslation: () => ({
      t: (k: string) => {
        let cur: unknown = kaynak[mockDil.kod];
        for (const p of k.split('.')) cur = (cur as Record<string, unknown> | undefined)?.[p];
        return typeof cur === 'string' ? cur : k;
      },
    }),
  };
});

import OpenSourceLicensesScreen, {
  LISANS_SAYFASI,
  istekKarari,
  renkBetigi,
} from '../../src/screens/Legal/OpenSourceLicensesScreen';

const KOK = path.resolve(__dirname, '../..');
const oku = (p: string) => fs.readFileSync(path.join(KOK, p), 'utf8');
const HTML = 'android/app/src/main/assets/lisanslar/lisanslar.html';

const ciz = () => {
  const geri = jest.fn();
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => {
    r = ReactTestRenderer.create(
      <OpenSourceLicensesScreen navigation={{ goBack: geri } as never} route={{ key: 'k', name: 'OpenSourceLicenses' } as never} />,
    );
  });
  return { r, geri };
};
const metinler = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll(n => (n.type as unknown) === 'Text').map(n => [n.props.children].flat().join(''));

describe('X151 açık kaynak lisansları', () => {
  afterEach(() => { mockDil.kod = 'en'; });

  it('A · başlık ve giriş cümlesi uygulamanın dilinde (EN + TR)', () => {
    const en = metinler(ciz().r);
    expect(en).toContain('Open Source Licenses');
    expect(en).toContain("This app includes open-source software. Each component's license and copyright notice are listed below.");
    mockDil.kod = 'tr';
    const tr = metinler(ciz().r);
    expect(tr).toContain('Açık Kaynak Lisansları');
    expect(tr).toContain('Bu uygulama açık kaynak yazılım içerir. Her bileşenin lisansı ve telif hakkı bildirimi aşağıda yer alır.');
  });

  it('B · sayfa yerel üretilmiş varlıktan; yalnız file:// ve tema renkleri önceden yazılır', () => {
    const { r } = ciz();
    const web = r.root.findByProps({ testID: 'lisans-sayfasi' });
    expect(web.props.source).toEqual({ uri: 'file:///android_asset/lisanslar/lisanslar.html' });
    expect(LISANS_SAYFASI.replace('file:///android_asset/', 'android/app/src/main/assets/')).toBe(HTML);
    expect(fs.existsSync(path.join(KOK, HTML))).toBe(true);
    expect(web.props.originWhitelist).toEqual(['file://*']);
    for (const v of ['--zemin', '--metin', '--soluk', '--cizgi', '--vurgu']) expect(web.props.injectedJavaScriptBeforeContentLoaded).toContain(v);
  });

  it('C · çapa sayfada kalır; http(s) sistem tarayıcısına gider; başka şema hiç açılmaz', () => {
    const ac = jest.fn();
    expect(istekKarari(`${LISANS_SAYFASI}#lisans-Apache-2.0`, ac)).toBe(true);
    expect(istekKarari('https://www.apache.org/licenses/LICENSE-2.0.txt', ac)).toBe(false);
    expect(ac).toHaveBeenCalledWith('https://www.apache.org/licenses/LICENSE-2.0.txt');
    ac.mockClear();
    for (const u of ['data:text/html,x', 'intent://x', 'file:///data/data/x', 'about:blank']) expect(istekKarari(u, ac)).toBe(false);
    expect(ac).not.toHaveBeenCalled();
  });

  it('D · renk betiği değeri kaçışlı yazar ve true döner (Android injected JS sözleşmesi)', () => {
    const b = renkBetigi({ zemin: '#000', metin: "a'b\"c" });
    expect(b).toContain("s.setProperty('--zemin',\"#000\");");
    expect(b).toContain(`s.setProperty('--metin',${JSON.stringify("a'b\"c")});`);
    expect(b.endsWith('true;')).toBe(true);
  });

  it('E · geri düğmesi yığından çıkar', () => {
    const { r, geri } = ciz();
    const dokun = r.root.findAll(n => typeof n.props.onPress === 'function')[0];
    act(() => dokun.props.onPress());
    expect(geri).toHaveBeenCalled();
  });

  it('F · giriş noktaları: kök yığında kayıtlı · Classic Ayarlar › Gizlilik ve Politikalar kartında satır', () => {
    expect(oku('src/navigations/RootNavigator.tsx')).toMatch(/<RootStack\.Screen name="OpenSourceLicenses" component=\{OpenSourceLicensesScreen\} \/>/);
    expect(oku('src/navigations/types.ts')).toContain('OpenSourceLicenses: undefined;');
    const ayar = oku('src/screens/Profiles/SettingsScreen/index.tsx');
    expect(ayar).toContain("navigation.navigate('OpenSourceLicenses')");
    const kart = ayar.slice(ayar.indexOf("t('legal.title')"), ayar.indexOf("t('about.title')"));
    expect(kart).toMatch(/title: t\('legal\.privacy'\)[\s\S]*title: t\('legal\.terms'\)[\s\S]*title: t\('legal\.licenses'\),\s*onPress: openLicenses/);
  });

  it('H · SK çekmecesi LOOK · SETTINGS: TERMS sonrası LICENSES → openSourceLicenses → kök yığındaki sayfa', () => {
    const sozlesme = JSON.parse(oku('src/sk/kabuk/sozlesme/skDunya.json'));
    const satirlar = sozlesme.cekmece.bolumler.flatMap((b: { satirlar: { ad: string; hedef: { yol?: string } }[] }) => b.satirlar);
    const i = satirlar.findIndex((x: { ad: string }) => x.ad === 'TERMS');
    expect(satirlar[i + 1]).toEqual({ ad: 'LICENSES', hedef: { tur: 'yol', yol: 'openSourceLicenses' } });
    const { YOL_TABANI } = jest.requireActual('../../src/sk/kabuk/yol');
    expect(YOL_TABANI.openSourceLicenses).toEqual({ rota: 'OpenSourceLicenses' });
  });

  it('I · üreteç: Apache gövdesi çapaya döner, APPENDIX şablon cümlesi sızmaz, doldurulmuş telif kalır; akış sözcük kaybetmez', () => {
    const { execFileSync } = jest.requireActual('child_process');
    const apache = oku('tools/lisans/sabit/metin/Apache-2.0.txt');
    const ornek = `NOTICE line kept\n\n${apache.replace('Copyright [yyyy] [name of copyright owner]', 'Copyright 2021 Example Corp.')}\nTrailing note kept\n`;
    const girinti = 'Para one line\nwraps here.\n\n   same indent\n   flows too\n\n  mixed\n      indent stays\n\n- item one\n- item two\n';
    const betik = `import(${JSON.stringify(path.join(KOK, 'tools/lisans/uret.mjs'))}).then(m => {
      const fs = require('fs'); const [o, g] = JSON.parse(fs.readFileSync(0, 'utf8'));
      process.stdout.write(JSON.stringify({ p: m.parcala(o), a: m.akit(g) }));
    });`;
    const { p, a } = JSON.parse(execFileSync('node', ['-e', betik], { input: JSON.stringify([ornek, girinti]), encoding: 'utf8' }));
    const metin = p.filter((x: { metin?: string }) => x.metin).map((x: { metin: string }) => x.metin).join('');
    expect(p.filter((x: { ortak?: string }) => x.ortak)).toEqual([{ ortak: 'Apache-2.0' }]);
    expect(metin).toContain('NOTICE line kept');
    expect(metin).toContain('Copyright 2021 Example Corp.');
    expect(metin).toContain('Trailing note kept');
    expect(metin).not.toMatch(/printed page|TERMS AND CONDITIONS|\[yyyy\]/);
    expect(a).toBe('Para one line wraps here.\n\n   same indent flows too\n\n  mixed\n      indent stays\n\n- item one\n- item two\n');
    // Üretilmiş sayfada şablon cümlesi yalnız ortak Apache bölümünde (1 kez).
    expect(oku(HTML).split('printed page').length - 1).toBe(1);
  });

  it('G · üretilmiş varlık: kayıttaki her bileşen sayfada, dış kaynak ve betik yok', () => {
    const html = oku(HTML);
    const kayit = JSON.parse(oku('tools/lisans/kayit.json'));
    expect(kayit.sayim.npm).toBeGreaterThan(50);
    expect(kayit.sayim.maven).toBeGreaterThan(100);
    for (const b of [...kayit.npm, ...kayit.maven]) {
      expect(html).toContain(`<span class="ad">${b.ad.replace(/&/g, '&amp;')}</span>`);
    }
    expect(html).not.toMatch(/<script|<link|<img|<iframe|src=/i);
    expect(html).toContain('<section id="lisans-Apache-2.0">');
    // Türetilmiş kod + gömülü varlıklar (npm/Maven dışı): BlurView, LWC, fontlar.
    for (const ad of ['BlurView (derived code)', 'Lightweight Charts', 'DM Sans', 'Inter']) expect(html).toContain(`<span class="ad">${ad}</span>`);
    expect(html).toContain('Copyright 2025 Dmytro Saviuk');
    expect(html).toContain('TradingView Lightweight Charts');
  });
});
