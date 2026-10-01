/**
 * Tema yöneticisi + `useTema()` + `temaStili()` davranışı (A-7):
 * kalıcılık (`sk_tema`/`sk_yazi`, iOS adlarıyla) · Classic kapsamı · yerel
 * zorlama · yeniden çizim · önbellek kimliği · A-10 kabuğunun adları.
 */
import React from 'react';
import { Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { useFlagsStore } from '../../../store/flagsStore';
import {
  HAREKET,
  OLCU,
  SkTemaKapsami,
  TEMA_ANAHTARI,
  YAZI_ANAHTARI,
  rdl,
  temaKur,
  temaStili,
  useSkTemaDurumu,
  useTema,
  yaziRolu,
  type Tema,
} from '..';

const sifirla = () => {
  useSkTemaDurumu.setState({ tema: 'default', yaziSecimi: null, yuklendi: false, dokunuldu: false });
  useFlagsStore.setState({ kabuk: 'sk' });
};

const acik: ReactTestRenderer[] = [];
beforeEach(async () => {
  await AsyncStorage.clear();
  sifirla();
});
afterEach(() => {
  act(() => acik.splice(0).forEach(r => r.unmount()));
});

let son: Tema | undefined;
const Gozcu = () => {
  son = useTema();
  return <Text testID="z" style={{ color: son.renk.zemin }}>{son.ad}</Text>;
};
/** İlk `useTema()` kaydı bir kez okur (`yukle`, eşzamansız): çizim onu da bekler. */
const ciz = async (el: React.ReactElement) => {
  let r!: ReactTestRenderer;
  await act(async () => {
    r = create(el);
  });
  acik.push(r);
  return r;
};

test('ilk açılış: Default (kayıt yok)', async () => {
  await act(async () => useSkTemaDurumu.getState().yukle());
  await ciz(<Gozcu />);
  expect(son?.ad).toBe('default');
  expect(son?.renk.zemin).toBe('#031822');
});

test('seçim kalıcı: `sk_tema` / `sk_yazi` iOS anahtar adlarıyla yazılır ve geri okunur', async () => {
  expect([TEMA_ANAHTARI, YAZI_ANAHTARI]).toEqual(['sk_tema', 'sk_yazi']);
  await act(async () => {
    await useSkTemaDurumu.getState().sec('ledger');
    await useSkTemaDurumu.getState().yaziSec('sans');
  });
  expect(await AsyncStorage.getItem('sk_tema')).toBe('ledger');
  expect(await AsyncStorage.getItem('sk_yazi')).toBe('sans');
  sifirla();
  await act(async () => useSkTemaDurumu.getState().yukle());
  expect(useSkTemaDurumu.getState()).toMatchObject({ tema: 'ledger', yaziSecimi: 'sans', yuklendi: true });
  await act(async () => useSkTemaDurumu.getState().yaziSec(null));
  expect(await AsyncStorage.getItem('sk_yazi')).toBeNull();
});

test('tanınmayan kayıt → Default (iOS: assertionFailure + varsayılan)', async () => {
  const uyari = jest.spyOn(console, 'warn').mockImplementation(() => {});
  await AsyncStorage.setItem('sk_tema', 'neon');
  await AsyncStorage.setItem('sk_yazi', 'comic');
  await act(async () => useSkTemaDurumu.getState().yukle());
  expect(useSkTemaDurumu.getState()).toMatchObject({ tema: 'default', yaziSecimi: null });
  uyari.mockRestore();
});

test('geç gelen kayıt oyuncunun bu açılıştaki seçimini ezmez', async () => {
  await AsyncStorage.setItem('sk_tema', 'v');
  const yukleme = useSkTemaDurumu.getState().yukle();
  await useSkTemaDurumu.getState().sec('phosphor');
  await act(async () => yukleme);
  expect(useSkTemaDurumu.getState().tema).toBe('phosphor');
});

test('seçim değişince `useTema()` kullanan bileşen yeniden çizilir', async () => {
  const r = await ciz(<Gozcu />);
  expect(r.root.findByProps({ testID: 'z' }).props.style.color).toBe('#031822');
  await act(async () => useSkTemaDurumu.getState().sec('v'));
  expect(r.root.findByProps({ testID: 'z' }).props.style.color).toBe('#0A0806');
});

test('Classic kapsamı: seçim ne olursa olsun Pro çizilir, yazı seçimi uygulanmaz', async () => {
  await act(async () => {
    await useSkTemaDurumu.getState().sec('simple');
    await useSkTemaDurumu.getState().yaziSec('sansall');
  });
  await ciz(<Gozcu />);
  expect([son?.ad, son?.preset.etiket]).toEqual(['simple', 'inter']);
  act(() => useFlagsStore.setState({ kabuk: 'classic' }));
  expect([son?.ad, son?.renk.zemin, son?.olcu.kartKosesi, son?.yaziSecimi]).toEqual(['pro', '#121212', 12, null]);
  // Pro preseti: Inter gövde + SF Mono etiket.
  expect([son?.preset.govde, son?.preset.etiket]).toEqual(['inter', 'sfMono']);
});

test('yerel zorlama (`SkTemaKapsami`) seçimi değiştirmeden alt ağacı çizer', async () => {
  await ciz(
    <SkTemaKapsami tema="focus">
      <Gozcu />
    </SkTemaKapsami>,
  );
  expect([son?.ad, son?.renk.zemin, son?.renkSemasi]).toEqual(['focus', '#FFFFFF', 'light']);
  expect(useSkTemaDurumu.getState().tema).toBe('default');
});

test('önbellek: aynı tema aynı nesne; `temaStili` tema başına bir kez üretir', () => {
  expect(temaKur('dojo')).toBe(temaKur('dojo'));
  expect(temaKur('dojo', 'mono')).not.toBe(temaKur('dojo'));
  const fabrika = jest.fn((t: Tema) => ({ k: { ...t.rol.kart } }));
  const useStil = temaStili(fabrika);
  const a = useStil.tema(temaKur('ledger'));
  const b = useStil.tema(temaKur('ledger'));
  expect(a).toBe(b);
  expect(fabrika).toHaveBeenCalledTimes(1);
  useStil.tema(temaKur('v'));
  expect(fabrika).toHaveBeenCalledTimes(2);
});

describe('A-10 kabuğunun adları (köprü `src/sk/kabuk/tema.ts`)', () => {
  // Geçici dosyanın Default çıktısı (1891aba) — kabuk görünümü piksel oynamadan taşındı.
  const ESKI_DEFAULT = {
    zemin: '#031822', kart: '#0A2230', girdi: '#062330', cizgi: 'rgba(45,212,168,0.25)', metin: '#DBE7EE',
    soluk: '#7D95A3', vurgu: '#2DD4A8', kazanc: '#2DD4A8', veri: '#53EAFD', zarar: '#FF7A6B', amber: '#FFC24B',
    kor: '#FF8A3D', menekse: '#A78BFA', vurguUstu: '#03231A', cam: 'rgba(3,24,34,0.62)',
    bilgi: 'rgba(45,212,168,0.4)', bilgiCerceve: 'rgba(125,149,163,0.4)', vurgu10: 'rgba(45,212,168,0.1)',
    brandCyan: '#2DD4A8', brandAmber: '#FFC24B', brandRed: '#FF7A6B',
    coinBTC: '#F7931A', coinETH: '#627EEA', coinSOL: '#9945FF',
  };

  test('`rdl()` SK kapsamında Default: eski geçici dosyanın 24 değeri birebir', () => {
    expect(rdl()).toMatchObject(ESKI_DEFAULT);
    expect(rdl().tint13('#2DD4A8')).toBe('#2DD4A821');
  });

  test('köprü aynı nesneleri verir (tek ev)', () => {
    const kopru = require('../../kabuk/tema');
    expect(kopru.rdl).toBe(rdl);
    expect(kopru.OLCU).toBe(OLCU);
    expect(kopru.HAREKET).toBe(HAREKET);
    expect(kopru.yaziRolu).toBe(yaziRolu);
  });

  test('`OLCU` eski değerler + iOS `RDLOlcu`nun eksikleri', () => {
    expect(OLCU).toMatchObject({ cipKosesi: 4, dugmeKosesi: 6, tusKosesi: 8, kartKosesi: 8, kartIcBosluk: 12, rozetYuksekligi: 18, bilgiCapi: 16, hedef: 44 });
    expect(OLCU).toMatchObject({ yogunKartIcBosluk: 10, altBarPayi: 92 });
  });

  test('`yaziRolu()` Default’ta eski imza (mono, punto, aralık, kasa, ağırlık)', () => {
    expect(yaziRolu('etiket')).toMatchObject({ fontSize: 10, letterSpacing: 2.2, fontWeight: '400', textTransform: 'uppercase', includeFontPadding: false });
    expect(yaziRolu('bolum')).toMatchObject({ fontSize: 10, letterSpacing: 1, fontWeight: '900', textTransform: 'uppercase' });
    expect(yaziRolu('kartBasligi')).toMatchObject({ fontSize: 14, fontWeight: '700', textTransform: 'none' });
    expect(yaziRolu('kartBasligi').letterSpacing).toBeCloseTo(0.56, 6);
  });
});
