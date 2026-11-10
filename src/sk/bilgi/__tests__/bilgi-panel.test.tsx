/**
 * ⓘ panelinin SheetHost'a verdiği şekil (X90). Bu test BOYAMAYI ÖLÇMEZ: jest'te sheet yoktur.
 * Boyama emülatörde ölçülür (`X90-kare/`). Burada tutulan: kütüphane gövdesi gerçekten kullanılıyor,
 * ölçü tek kaynaktan geliyor, varsayılan durak eklenmiyor, sheet dışı katman kütüphaneye dokunmuyor.
 *
 * Paket sahtesi `BottomSheetScrollView`i düz `ScrollView` yapar (ikisi aynı nesne), o sahteyle
 * kusur görünmez. Bu yüzden burada ayırt edilebilir bir kaydırıcı ve özellik okunabilir bir sheet var.
 */
import React from 'react';
import { Dimensions, ScrollView } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { useSheetStore } from '../../../store/sheetStore';
import { SheetHost } from '../../../components/Sheet';
import { SkBilgiGovdesi, bilgiPaneliSecenekleri, bilgiSayfasiAc } from '../SkBilgiSayfasi';
import { SkBilgiKatalog } from '../SkBilgiKatalog';
import { SkTerminalBilgi } from '../../terminal/bilesen/SkTerminalBilgi';
import { terminalBilgiSayfasi } from '../../terminal/bilgi/katalog';

jest.mock('@gorhom/bottom-sheet', () => {
  const R = require('react');
  const paket = require('@gorhom/bottom-sheet/mock');
  const SheetKaydirici = (p: any) => R.createElement(R.Fragment, null, p.children);
  const Sheet = R.forwardRef((p: any, ref: any) => {
    R.useImperativeHandle(ref, () => ({ snapToIndex: jest.fn(), close: jest.fn() }));
    return R.createElement(R.Fragment, null, p.children);
  });
  return { __esModule: true, ...paket, default: Sheet, BottomSheetScrollView: SheetKaydirici };
});

jest.mock('../../../providers/ThemeProvider/ThemeProvider', () => ({
  useTheme: () => ({ theme: { colors: { text: { muted: '#000' } } } }),
}));

const gorhom = jest.requireMock('@gorhom/bottom-sheet');
const KIMLIK = 'wallet.value';
const sayfa = SkBilgiKatalog.sayfa(KIMLIK)!;

const ciz = (el: React.ReactElement): ReactTestRenderer => {
  let k!: ReactTestRenderer;
  act(() => { k = create(el); });
  return k;
};
const kaydirici = (k: ReactTestRenderer) =>
  k.root.findAll(n => n.props.testID === 'sk-bilgi-sayfasi' && typeof n.type !== 'string');

beforeEach(() => { act(() => useSheetStore.getState().closeAll()); });

describe('ⓘ panel seçenekleri', () => {
  test('dinamik boy, %72 tavan (iOS panelBoyu), sabit durak yok', () => {
    const s = bilgiPaneliSecenekleri();
    expect(s.enableDynamicSizing).toBe(true);
    expect(s.maxDynamicContentSize).toBeCloseTo(Dimensions.get('window').height * 0.72);
    expect('snapPoints' in s).toBe(false);
    expect(s.allowBackdropClose).toBe(true);
    expect(s.wrapWithBase).toBe(false);
  });

  test('bilgiSayfasiAc bu seçeneklerle açar; katalogda yoksa açmaz', () => {
    expect(bilgiSayfasiAc({ kimlik: 'yok.boyle.sayfa', canli: [] })).toBe(false);
    expect(useSheetStore.getState().present).toBeUndefined();
    expect(bilgiSayfasiAc({ kimlik: KIMLIK, canli: [] })).toBe(true);
    const p = useSheetStore.getState().present!;
    expect(p.enableDynamicSizing).toBe(true);
    expect(p.snapPoints).toBeUndefined();
  });

  test('terminal ⓘ aynı seçeneklerle, aynı gövdeyle açar', () => {
    const kimlik = 'terminal.feed';
    expect(terminalBilgiSayfasi(kimlik)).toBeTruthy();
    const k = ciz(<SkTerminalBilgi kimlik={kimlik} />);
    act(() => k.root.findByProps({ testID: `sk-bilgi-${kimlik}` }).props.onPress());
    const p = useSheetStore.getState().present!;
    expect(p.enableDynamicSizing).toBe(true);
    expect(p.snapPoints).toBeUndefined();
    expect(p.maxDynamicContentSize).toBe(bilgiPaneliSecenekleri().maxDynamicContentSize);
    const h = ciz(<SheetHost />);
    expect(kaydirici(h)[0].type).toBe(gorhom.BottomSheetScrollView);
  });
});

describe('SheetHost', () => {
  test('ⓘ: kütüphane kaydırıcısı, tek nokta ölçülen boy', () => {
    const h = ciz(<SheetHost />);
    act(() => { bilgiSayfasiAc({ kimlik: KIMLIK, canli: [] }); });
    const sheet = h.root.findByType(gorhom.default);
    expect(sheet.props.enableDynamicSizing).toBe(true);
    expect(sheet.props.snapPoints).toEqual([]);
    expect(sheet.props.maxDynamicContentSize).toBe(bilgiPaneliSecenekleri().maxDynamicContentSize);
    expect(sheet.props.index).toBe(0);
    expect(kaydirici(h)[0].type).toBe(gorhom.BottomSheetScrollView);
    expect(h.root.findAllByType(ScrollView).filter(n => n.props.testID === 'sk-bilgi-sayfasi')).toHaveLength(0);
  });

  test('DONE paneli kapatır', () => {
    const h = ciz(<SheetHost />);
    act(() => { bilgiSayfasiAc({ kimlik: KIMLIK, canli: [] }); });
    act(() => h.root.findByProps({ testID: 'sk-bilgi-kapat' }).props.onPress());
    expect(useSheetStore.getState().present).toBeUndefined();
  });

  test('sabit sheet\'ler değişmez: varsayılan ve verilen duraklar aynen', () => {
    const h = ciz(<SheetHost />);
    act(() => { useSheetStore.getState().open('custom', { render: () => null }, {}); });
    let sheet = h.root.findByType(gorhom.default);
    expect(sheet.props.snapPoints).toEqual(['50%', '80%']);
    expect(sheet.props.enableDynamicSizing).toBe(false);
    act(() => useSheetStore.getState().closeAll());
    act(() => { useSheetStore.getState().open('custom', { render: () => null }, { snapPoints: ['90%'], enableDynamicSizing: true }); });
    sheet = h.root.findByType(gorhom.default);
    expect(sheet.props.snapPoints).toEqual(['90%']);
  });
});

describe('sheet dışı katman (cüzdan Modal)', () => {
  test('dış kapat verilince düz ScrollView: orada sheet bağlamı yok, kütüphane kaydırıcısı patlardı', () => {
    const kapat = jest.fn();
    const k = ciz(<SkBilgiGovdesi id="x" sayfa={sayfa} canli={[]} kapat={kapat} />);
    expect(kaydirici(k)[0].type).toBe(ScrollView);
    act(() => k.root.findByProps({ testID: 'sk-bilgi-kapat' }).props.onPress());
    expect(kapat).toHaveBeenCalledTimes(1);
  });
});

describe('X122b · dil değişince ⓘ sayfası tek dilde kalır (başlık ve gövde birlikte)', () => {
  const i18next = require('i18next').default ?? require('i18next');
  const metinler = (k: ReactTestRenderer): string[] =>
    k.root.findAll(n => typeof n.props.children === 'string').map(n => n.props.children as string);

  beforeAll(async () => {
    if (!i18next.isInitialized) await i18next.init({ lng: 'tr', resources: {} });
  });
  afterAll(async () => {
    await act(async () => { await i18next.changeLanguage('en'); });
  });

  test('genel ⓘ: TR açılır, EN olunca başlık · bölüm başlığı · gövde EN', async () => {
    await act(async () => { await i18next.changeLanguage('tr'); });
    const tr = SkBilgiKatalog.sayfa(KIMLIK)!;
    act(() => { bilgiSayfasiAc({ kimlik: KIMLIK, canli: [] }); });
    const k = ciz(<SheetHost />);
    expect(metinler(k)).toEqual(expect.arrayContaining([tr.baslik, 'NEDİR', tr.nedir]));
    await act(async () => { await i18next.changeLanguage('en'); });
    const en = SkBilgiKatalog.sayfa(KIMLIK)!;
    expect(en.nedir).not.toBe(tr.nedir);
    const m = metinler(k);
    expect(m).toEqual(expect.arrayContaining([en.baslik, 'WHAT IT IS', en.nedir]));
    expect(m).not.toContain(tr.nedir);
    expect(m).not.toContain('NEDİR');
  });

  test('terminal ⓘ: aynı kural (`terminalBilgiSayfasi`)', async () => {
    const tk = ['perps.flow', 'terminal.feed', 'terminal.markets'].find(x => terminalBilgiSayfasi(x));
    if (!tk) return;
    await act(async () => { await i18next.changeLanguage('tr'); });
    const tr = terminalBilgiSayfasi(tk)!;
    const d = ciz(<SkTerminalBilgi kimlik={tk} />);
    const dugme = d.root.findAll(n => n.props.testID === `sk-bilgi-${tk}` && n.props.onPress)[0];
    act(() => dugme.props.onPress());
    const k = ciz(<SheetHost />);
    expect(metinler(k)).toContain(tr.nedir);
    await act(async () => { await i18next.changeLanguage('en'); });
    const en = terminalBilgiSayfasi(tk)!;
    if (en.nedir !== tr.nedir) {
      expect(metinler(k)).toContain(en.nedir);
      expect(metinler(k)).not.toContain(tr.nedir);
    }
  });
});
