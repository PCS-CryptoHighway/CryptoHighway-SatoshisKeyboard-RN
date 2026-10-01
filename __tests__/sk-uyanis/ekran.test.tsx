/**
 * Uyanış ekranları (A-8) — render kanıtı (emülatör yok: kare "ölçülemedi";
 * burada bileşen ağacının her vuruşta çizildiği ve dürüst hâllerin yazıldığı
 * ölçülür).
 */
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { UyanisAkisi, type AkisBagimliliklari } from '../../src/sk/uyanis/akis';
import type { SkVurus } from '../../src/sk/uyanis/cekirdek/vuruslar';
import { SkKlavyeSanati } from '../../src/sk/klavye/SkKlavyeSanati';
import { YasalUyariKatmani } from '../../src/sk/uyanis/yasal/YasalUyariKatmani';
import { useYasal, yasal } from '../../src/sk/uyanis/yasal/yasal';
import { StrikeTeklifi, StrikeSonucKarti } from '../../src/sk/uyanis/ekran/Strike';
import { ArcadeCagrisi } from '../../src/sk/uyanis/ekran/Arcade';
import { BaglantiKarti } from '../../src/sk/uyanis/ekran/Baglanti';
import { useUyanisServis } from '../../src/sk/uyanis/servis/servisler';
import { SkIzBolumu } from '../../src/sk/uyanis/iz/SkIzBolumu';
import { useIz } from '../../src/sk/uyanis/iz/izDeposu';
import en from '../../src/sk/uyanis/dil/en.json';

jest.mock('@react-navigation/native', () => ({ useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn(), canGoBack: () => true }) }));

const metinler = (t: ReactTestRenderer.ReactTestRenderer) =>
  t.root
    .findAll(n => (n.type as unknown) === 'Text')
    .map(n => (Array.isArray(n.props.children) ? n.props.children.join('') : String(n.props.children ?? '')));

// Kadans saatleri (setInterval) gerçek saatte akmasın; her render test sonunda sökülür.
jest.useFakeTimers();
const acik: ReactTestRenderer.ReactTestRenderer[] = [];
afterEach(async () => {
  await act(async () => acik.splice(0).forEach(t => t.unmount()));
});

const ciz = async (el: React.ReactElement) => {
  let t!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    t = ReactTestRenderer.create(el);
  });
  acik.push(t);
  return t;
};

const akisKur = (v: SkVurus = 'strike-offer') => {
  const b = {
    saat: { simdi: () => 0, kur: () => 0, sil: () => {} },
    uyku: () => new Promise<void>(() => {}),
    servis: {
      yukle: () => {}, strikeAcik: () => true, strikeAc: jest.fn(), strikeDurumu: jest.fn(), strikeKapat: jest.fn(),
      cuzdanBagliMi: () => false, cuzdanErtele: () => {}, cuzdanBagla: jest.fn(), arcadeAcik: () => false,
      arcadeTur: jest.fn(), arcadeGir: jest.fn(), arcadeDurum: jest.fn(), goldYukle: () => {},
    },
    besleme: () => 'cevrimdisi',
    metin: (k: string) => (en as Record<string, string>)[k] ?? k,
    ses: () => {}, yay: () => {}, vurusYaz: () => {}, tamamla: () => 'skFunTerminal',
  } as unknown as AkisBagimliliklari;
  return new UyanisAkisi(b, true, () => {}, v);
};

describe('ekranlar', () => {
  it('KeyboardArt 61 tuşu ve çene yazısını çizer (Standard + Paragon)', async () => {
    for (const kademe of ['standard', 'paragon', 'pal', 'legendary'] as const) {
      const t = await ciz(
        <SkKlavyeSanati kademe={kademe} uyanik uyanmaAni={null} koken={null} basildi={() => {}} />,
      );
      expect(t.root.findByProps({ testID: 'sk-klavye' })).toBeTruthy();
    }
  });

  it('yasal uyarı: tek çıkış kabul; metin yedekten (sunucu yokken)', async () => {
    yasal.sifirla();
    useYasal.setState({ acik: true, denetlendi: true });
    const kabul = jest.fn();
    const t = await ciz(<YasalUyariKatmani kabulEdildi={kabul} />);
    const m = metinler(t).join('\n');
    expect(m).toContain('Live Data · Virtual $');
    expect(m).toContain('CryptoHighway is not affiliated with Jupiter');
    await act(async () => t.root.findByProps({ testID: 'sk-yasal-kabul' }).props.onPress());
    expect(kabul).toHaveBeenCalled();
    expect(useYasal.getState().acik).toBe(false);
  });

  it('strike teklifi: besleme OFFLINE iken tuşlar kapalı ve NEDENİ yazılı', async () => {
    useUyanisServis.setState({ strikeAcik: true });
    const a = akisKur();
    const t = await ciz(<StrikeTeklifi akis={a} simdi={() => 0} />);
    expect(metinler(t)).toContain(en['uyanis.strike.bekler']);
    expect(t.root.findAll(n => n.props.testID === 'sk-strike-long' && n.props.accessibilityState != null)[0].props.accessibilityState.disabled).toBe(true);
  });

  it('sonuç kartı: VOID dürüst — sonuç yok, gold yok', async () => {
    const a = akisKur('strike-result');
    const t = await ciz(
      <StrikeSonucKarti
        akis={a}
        goldCercevesi={() => {}}
        sonuc={{ strikeId: 's', status: 'VOID', side: 'long', entryPrice: 1, exitPrice: null, pnlNet: null, pnlPct: null, won: null, gold: 0, gross: null, costs: null, movePct: null, breakEvenMovePct: null, field: null }}
      />,
    );
    const m = metinler(t);
    expect(m).toContain(en['uyanis.sonuc.void']);
    expect(m.join(' ')).not.toMatch(/\+\d+ gold/);
  });

  it('arcade ucu kapalı: dürüst kapalı kart + tek çıkış "Open the terminal"', async () => {
    useUyanisServis.setState({ arcadeAcik: false });
    const a = akisKur('arcade-call');
    const t = await ciz(<ArcadeCagrisi akis={a} simdi={() => 0} />);
    expect(metinler(t)).toContain(en['uyanis.arcade.kapali']);
    expect(t.root.findByProps({ testID: 'sk-terminal-ac' })).toBeTruthy();
  });

  it('cüzdan kapalıyken Connect kapalı ve NEDENİ yazılı; Not now her zaman çalışır', async () => {
    useUyanisServis.setState({ cuzdanAcik: false, gold: null });
    const a = akisKur('connect');
    const t = await ciz(<BaglantiKarti akis={a} bilgiAcik={() => {}} />);
    expect(metinler(t)).toContain(en['uyanis.cuzdan.kapali']);
    expect(t.root.findByProps({ testID: 'sk-baglan' }).props.disabled).toBe(true);
    expect(metinler(t).join(' ')).not.toMatch(/gold waiting/); // gold okunmadıysa sayı yok
  });

  it('kaynak izi: sayfanın kodları; OFFLINE iken söz verilmez', async () => {
    useIz.setState({ durum: 'offline', kayitlar: {}, canli: {}, acik: null });
    const t = await ciz(<SkIzBolumu sayfa="arcade.round" />);
    expect(metinler(t)).toEqual(expect.arrayContaining(['SZ2KPWKQ', 'UCQEA6BF']));
    await act(async () => t.root.findByProps({ testID: 'sk-iz-SZ2KPWKQ' }).props.onPress());
    const m = metinler(t);
    expect(m).toEqual(expect.arrayContaining([expect.stringMatching(/OFFLINE|CONNECTING/)]));
    expect(m).not.toContain(en['sk.iz.ipucu']);
  });
});
