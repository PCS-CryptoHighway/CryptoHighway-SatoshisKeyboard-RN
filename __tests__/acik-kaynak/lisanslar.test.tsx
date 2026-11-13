/**
 * X151 — açık kaynak lisansları sayfası (yasal alan, Gizlilik ve Kullanım Şartları'nın yanında).
 * Liste üretilir (`tools/lisans/uret.mjs`), bayatlığı `acik_kaynak` nöbeti yakalar; burada sayfa,
 * giriş noktaları ve üretilmiş varlığın sözleşmesi çivilenir.
 */
import fs from 'fs';
import path from 'path';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliExecFileSync as execFileSync } from '../../tools/jest/altSurec';
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';

const mockDil: { kod: string } = { kod: 'en' };
jest.mock('react-i18next', () => {
  const kaynak = {
    en: jest.requireActual('../../src/localization/locales/en.json'),
    tr: jest.requireActual('../../src/localization/locales/tr.json'),
  };
  return {
    useTranslation: () => ({
      i18n: { language: mockDil.kod },
      t: (k: string) => {
        let cur: unknown = kaynak[mockDil.kod.split('-')[0] as 'en' | 'tr'];
        for (const p of k.split('.')) cur = (cur as Record<string, unknown> | undefined)?.[p];
        return typeof cur === 'string' ? cur : k;
      },
    }),
  };
});

import OpenSourceLicensesScreen, {
  KOKEN_ETIKETLERI,
  LISANS_SAYFASI,
  etiketBetigi,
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

  // X197 · Onay 279 — sahte DOM: üretilmiş sayfanın GERÇEK köken etiketleri + bilinmeyen bir tür.
  type Ogeler = { textContent: string; attr: Record<string, string>; style: Record<string, string>; setAttribute: (k: string, v: string) => void }[];
  const etiketleriKos = (betik: string, hazir = false): Ogeler => {
    const oge = (x: string) => ({ textContent: x, attr: {} as Record<string, string>, style: {} as Record<string, string>, setAttribute(k: string, v: string) { this.attr[k] = v; } });
    const ogeler: Ogeler = [...oku(HTML).matchAll(/<span class="t">([^<]*)<\/span>/g)].map(m => oge(m[1]));
    ogeler.push(oge('yeni-tur'));
    // Gövde ayrıştırılmadan (readyState 'loading') sorgu boş döner — Android `BeforeContentLoaded` gerçeği.
    let yuklendi = hazir;
    const bekleyen: (() => void)[] = [];
    const document = {
      readyState: hazir ? 'complete' : 'loading',
      documentElement: { style: { setProperty: () => {} } },
      querySelectorAll: (q: string) => (q === '.t' && yuklendi ? ogeler : []),
      addEventListener: (o: string, f: () => void) => { if (o === 'DOMContentLoaded') bekleyen.push(f); },
    };
    // eslint-disable-next-line no-new-func
    new Function('document', betik)(document);
    yuklendi = true;
    bekleyen.forEach(f => f());
    return ogeler;
  };
  // CSS `text-transform:uppercase` öğenin lang'ıyla (yoksa sayfanın lang="en"si) büyütür.
  const ekranda = (o: Ogeler[number]) => o.textContent.toLocaleUpperCase(o.attr.lang || 'en');
  const sayi = (o: Ogeler, x: string) => o.filter(e => e.textContent === x).length;

  it('L · köken etiketleri (X197, Onay 279): TR yüklemede çevrilir + lang="tr"; teknik ad, bilinmeyen tür ve EN sayfa aynen', () => {
    const html = oku(HTML);
    const kaynakSayisi = (x: string) => html.split(`<span class="t">${x}</span>`).length - 1;
    expect(kaynakSayisi('bundled')).toBeGreaterThan(0);
    expect(kaynakSayisi('notice')).toBeGreaterThan(0);
    // Onaylı baytlar (tools/i18n/x197_onayli.txt).
    const tr = jest.requireActual('../../src/localization/locales/tr.json').openSourceLicenses.kind;
    const en = jest.requireActual('../../src/localization/locales/en.json').openSourceLicenses.kind;
    expect(tr).toEqual({ bundled: 'GÖMÜLÜ', notice: 'TELİF BİLDİRİMİ' });
    expect(en).toEqual({ bundled: 'bundled', notice: 'notice' });
    expect([...KOKEN_ETIKETLERI]).toEqual(Object.keys(tr));

    for (const kod of ['tr', 'tr-TR']) {
      mockDil.kod = kod;
      const betik = ciz().r.root.findByProps({ testID: 'lisans-sayfasi' }).props.injectedJavaScriptBeforeContentLoaded as string;
      expect(betik.endsWith('true;')).toBe(true);
      const o = etiketleriKos(betik);
      expect(sayi(o, 'GÖMÜLÜ')).toBe(kaynakSayisi('bundled'));
      expect(sayi(o, 'TELİF BİLDİRİMİ')).toBe(kaynakSayisi('notice'));
      expect(sayi(o, 'bundled') + sayi(o, 'notice')).toBe(0);
      // Çevrilen etiket bölünmez (ölçüm: 411 px'te «TELİF | BİLDİRİMİ» 2 satırda bölünüyordu): bütün olarak alta iner.
      for (const e of o.filter(x => ['GÖMÜLÜ', 'TELİF BİLDİRİMİ'].includes(x.textContent))) {
        expect(e.attr).toEqual({ lang: 'tr' });
        expect(e.style).toEqual({ whiteSpace: 'nowrap' });
      }
      // Teknik ad (KARAR 121 a·d) ve sözlükte olmayan tür AYNEN, lang'sız.
      expect(sayi(o, 'npm')).toBe(kaynakSayisi('npm'));
      expect(sayi(o, 'Maven')).toBe(kaynakSayisi('Maven'));
      expect(o.find(e => e.textContent === 'yeni-tur')!.attr).toEqual({});
      expect(o.filter(e => !['GÖMÜLÜ', 'TELİF BİLDİRİMİ'].includes(e.textContent) && Object.keys(e.style).length)).toEqual([]);
      // Ekranda TR büyük harf: noktasız BILDIRIM / TIPI 0.
      const gorunen = o.map(ekranda);
      expect(gorunen.filter(x => /BILDIRIM|TIPI/.test(x))).toEqual([]);
      expect(gorunen).toContain('TELİF BİLDİRİMİ');
    }

    // EN: DOM'a dokunulmaz → sayfa bayt bayt aynı.
    mockDil.kod = 'en';
    const enBetik = ciz().r.root.findByProps({ testID: 'lisans-sayfasi' }).props.injectedJavaScriptBeforeContentLoaded as string;
    const kaynak = etiketleriKos('true;').map(e => e.textContent);
    const enO = etiketleriKos(enBetik);
    expect(enO.map(e => e.textContent)).toEqual(kaynak);
    expect(enO.filter(e => Object.keys(e.attr).length || Object.keys(e.style).length)).toEqual([]);
  });

  it('M · etiket betiği: DOM hazırsa hemen, değilse DOMContentLoaded\'da; değer kaçışlı; kaynağa eşit değer dokunulmaz', () => {
    const b = etiketBetigi('tr', { bundled: "a'b\"c</script>", notice: 'notice' });
    expect(b).toContain(JSON.stringify({ bundled: "a'b\"c</script>", notice: 'notice' }));
    expect(b.endsWith('true;')).toBe(true);
    const hemen = etiketleriKos(etiketBetigi('tr', { bundled: 'GÖMÜLÜ' }), true);
    expect(sayi(hemen, 'GÖMÜLÜ')).toBeGreaterThan(0);
    const ayni = etiketleriKos(etiketBetigi('tr', { notice: 'notice' }));
    expect(ayni.filter(e => e.textContent === 'notice' && Object.keys(e.attr).length)).toEqual([]);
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

  const uretec = (girdi: unknown[], govde: string) => {
    const betik = `import(${JSON.stringify(path.join(KOK, 'tools/lisans/uret.mjs'))}).then(m => {
      const fs = require('fs'); const g = JSON.parse(fs.readFileSync(0, 'utf8'));
      process.stdout.write(JSON.stringify((${govde})(m, g)));
    });`;
    return JSON.parse(execFileSync('node', ['-e', betik], { input: JSON.stringify(girdi), encoding: 'utf8' }));
  };

  it('I · üreteç: Apache gövdesi çapaya döner, APPENDIX şablon cümlesi sızmaz, doldurulmuş telif kalır', () => {
    const apache = oku('tools/lisans/sabit/metin/Apache-2.0.txt');
    const ornek = `NOTICE line kept\n\n${apache.replace('Copyright [yyyy] [name of copyright owner]', 'Copyright 2021 Example Corp.')}\nTrailing note kept\n`;
    const p = uretec([ornek], '(m, [o]) => m.parcala(o)');
    const metin = p.filter((x: { metin?: string }) => x.metin).map((x: { metin: string }) => x.metin).join('');
    expect(p.filter((x: { ortak?: string }) => x.ortak)).toEqual([{ ortak: 'Apache-2.0' }]);
    expect(metin).toContain('NOTICE line kept');
    expect(metin).toContain('Copyright 2021 Example Corp.');
    expect(metin).toContain('Trailing note kept');
    expect(metin).not.toMatch(/printed page|TERMS AND CONDITIONS|\[yyyy\]/);
    // Üretilmiş sayfada şablon cümlesi yalnız ortak Apache bölümünde (1 kez).
    expect(oku(HTML).split('printed page').length - 1).toBe(1);
  });

  it('J · akış (X177): düz paragraf ve numaralı madde asılı girintiyle akar; tablo, çizgi, karışık girinti aynen; sözcük kaybı 0', () => {
    const girdi = [
      'Para one line that is long enough to have been wrapped\nwraps here.',
      '   same indent that is long enough to have been wrapped\n   flows too',
      '  mixed indent first line that is long enough to have been wrapped\n      indent\n    stays',
      '- item one\n- item two',
      '   2. Grant of Copyright License. Subject to the terms and conditions of\n      this License, each Contributor hereby grants to You a perpetual,\n      worldwide license.',
      '   4. Redistribution. You may reproduce and distribute copies, provided\n      that You meet the following conditions:\n\n      (a) You must give any other recipients a copy of this License; and\n\n      (b) You must cause any modified files to carry prominent notices\n          stating that You changed the files; and',
      'CRLF line one that is long enough to have been wrapped\r\nflows on Windows.\r\n\r\nNext para.',
      'Above the rule a long line that keeps going on\n----------------------------------------\nLicense for third_party/x:',
      'Component name for the table   Version   License   Notes\nfoo                             1.0       MIT       none',
      '  First paragraph of a GPL copy starts indented that is long enough to have been wrapped\nand wraps to column zero here.\n  Second paragraph starts indented again that is long enough to have been wrapped\nwith no blank line before it.',
      '    b) in the case of each subsequent Contributor:\n        i) changes to the Program, and\n        ii) additions to the Program;',
      '1.1\t"Applicable Patent Rights" mean:  (a) in the case where Apple is the grantor\nof rights, (i) claims of patents that are now or hereafter acquired.',
    ];
    const r = uretec(girdi, '(m, g) => g.map((t) => { const b = m.bloklar(t); m.sozcukDenetimi(t, b); return b; })');
    expect(r[0]).toEqual([{ t: 'p', g: 0, i: 0, x: 'Para one line that is long enough to have been wrapped wraps here.' }]);
    expect(r[1]).toEqual([{ t: 'p', g: 0, i: 0, x: 'same indent that is long enough to have been wrapped flows too' }]);
    expect(r[2]).toEqual([{ t: 'v', x: 'mixed indent first line that is long enough to have been wrapped\n    indent\n  stays' }]);
    expect(r[3]).toEqual([{ t: 'm', g: 0, m: '-', x: 'item one' }, { t: 'm', g: 0, m: '-', x: 'item two' }]);
    expect(r[4]).toEqual([{ t: 'm', g: 0, m: '2.', x: 'Grant of Copyright License. Subject to the terms and conditions of this License, each Contributor hereby grants to You a perpetual, worldwide license.' }]);
    expect(r[5]).toEqual([
      { t: 'm', g: 0, m: '4.', x: 'Redistribution. You may reproduce and distribute copies, provided that You meet the following conditions:' },
      { t: 'm', g: 3, m: '(a)', x: 'You must give any other recipients a copy of this License; and' },
      { t: 'm', g: 3, m: '(b)', x: 'You must cause any modified files to carry prominent notices stating that You changed the files; and' },
    ]);
    expect(r[6]).toEqual([{ t: 'p', g: 0, i: 0, x: 'CRLF line one that is long enough to have been wrapped flows on Windows.' }, { t: 'p', g: 0, i: 0, x: 'Next para.' }]);
    expect(r[7]).toEqual([
      { t: 'p', g: 0, i: 0, x: 'Above the rule a long line that keeps going on' },
      { t: 'v', c: true, x: '----------------------------------------' },
      { t: 'p', g: 0, i: 0, x: 'License for third_party/x:' },
    ]);
    expect(r[8]).toEqual([{ t: 'v', x: 'Component name for the table   Version   License   Notes\nfoo                             1.0       MIT       none' }]);
    expect(r[9]).toEqual([
      { t: 'p', g: 0, i: 2, x: 'First paragraph of a GPL copy starts indented that is long enough to have been wrapped and wraps to column zero here.' },
      { t: 'p', g: 0, i: 2, x: 'Second paragraph starts indented again that is long enough to have been wrapped with no blank line before it.' },
    ]);
    expect(r[10]).toEqual([
      { t: 'm', g: 0, m: 'b)', x: 'in the case of each subsequent Contributor:' },
      { t: 'm', g: 4, m: 'i)', x: 'changes to the Program, and' },
      { t: 'm', g: 4, m: 'ii)', x: 'additions to the Program;' },
    ]);
    expect(r[11]).toEqual([{ t: 'm', g: 0, m: '1.1', x: '"Applicable Patent Rights" mean:  (a) in the case where Apple is the grantor of rights, (i) claims of patents that are now or hereafter acquired.' }]);
    // Sözcük sınavı kaybı yakalar: bloktan bir sözcük düşerse üretim durur.
    const kayip = uretec(['one two\nthree four'], '(m, [t]) => { const b = m.bloklar(t); b[0].x = b[0].x.replace(/\\sthree/, ""); try { m.sozcukDenetimi(t, b); return "geçti"; } catch (e) { return String(e.message); } }');
    expect(kayip).toMatch(/^akış sözcük kaybetti \(4 → 3\) ilk sapma #2/);
  });

  it('K · üretilmiş sayfa akıyor: akan blokta satır sonu 0, Apache §2–§9 asılı girintili madde, asılı girinti CSS\'i yerinde', () => {
    const html = oku(HTML);
    const akan = [...html.matchAll(/<(p class="d"|div class="m")[^>]*>([\s\S]*?)<\/(p|div)>/g)];
    expect(akan.length).toBeGreaterThan(2000);
    expect(akan.filter((m) => m[2].includes('\n'))).toEqual([]);
    const apache = html.slice(html.indexOf('<section id="lisans-Apache-2.0">'));
    for (const n of [2, 3, 4, 5, 6, 7, 8, 9]) expect(apache).toMatch(new RegExp(`<div class="m"><span class="i">${n}\\.</span><span>[A-Z]`));
    expect(apache).toMatch(/<div class="m" style="margin-left:1\.5em"><span class="i">\(a\)<\/span>/);
    // Apache bölümünde aynen kalan tek blok başlık (3 kısa satır, ortak girintisi sökülmüş); telefona sığar.
    const pre = [...apache.slice(0, apache.indexOf('</section>')).matchAll(/<pre[^>]*>([\s\S]*?)<\/pre>/g)].map((m) => m[1]);
    expect(pre).toHaveLength(1);
    expect(Math.max(...pre[0].split('\n').map((x) => x.length))).toBeLessThanOrEqual(56);
    expect(html).toContain('.m{display:flex}.m .i{flex:none;min-width:2em;padding-right:.4em}');
    expect(html).toContain('.l pre.c{white-space:pre;overflow:hidden}');
    // Aynen blok yeniden kırılmaz (taraklı satırın kendisi): blok kendi içinde yana kayar, sayfa kaymaz.
    expect(html).toContain('.l pre{margin:0 0 8px;white-space:pre;word-break:normal;overflow-x:auto}');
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
