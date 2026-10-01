/**
 * A-12 · CH ekranlarının renk rolleri (`src/sk/ekran/tema.ts`).
 * Ölçülen: Classic'te her Classic değeri BAYT BAYT geri gelir (§9 D8);
 * SK'de rol paletten okunur (aynı rol = aynı görünüm); derinlik formülü
 * (h.49 · D4); stil tablosu anahtar başına bir kez kurulur (perf §6).
 */
import React from 'react';
import { Text } from 'react-native';
import renderer, { act } from 'react-test-renderer';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

import {
  derinlikHex,
  ekranStili,
  karisim,
  PALETLER,
  renkCozucu,
  skRolDegeri,
  useRenk,
  type SkRol,
} from '../../src/sk/ekran/tema';
import { K, KLASIK_EK } from '../../src/sk/ekran/klasik';
import { COLORS } from '../../src/theme/colors';
import { useFlagsStore } from '../../src/store/flagsStore';

const ROLLER: SkRol[] = [
  'zemin', 'derinlik', 'kart', 'girdi', 'cizgi', 'metin', 'metinYumusak', 'soluk', 'solukIkincil',
  'vurgu', 'vurguUstu', 'bilgi', 'kazanc', 'zarar', 'veri', 'amber', 'kor', 'menekse', 'altinMetin',
  'cam', 'perde', 'golge', 'kimlik',
];

describe('Classic: değer bayt bayt korunur', () => {
  const r = renkCozucu('classic');
  it.each(Object.keys(K))('K.%s her rolde aynen döner', anahtar => {
    const deger = (K as Record<string, string>)[anahtar];
    for (const rol of ROLLER) {
      expect(r(rol, deger)).toBe(deger);
      expect(r(rol, deger, 0.3)).toBe(deger);
    }
  });
  it('Classic paleti COLORS + elle yazılmışlar; çakışan ad yok', () => {
    for (const k of Object.keys(KLASIK_EK)) {
      expect(Object.prototype.hasOwnProperty.call(COLORS, k)).toBe(false);
    }
    expect(Object.keys(K).length).toBe(Object.keys(COLORS).length + Object.keys(KLASIK_EK).length);
  });
});

describe('SK: rol paletten', () => {
  it('Default: metin/soluk/vurgu/zarar paletin kendisi', () => {
    const r = renkCozucu('default');
    const p = PALETLER.default;
    expect(r('metin', K.white)).toBe(`#${p.metin}`);
    expect(r('metinYumusak', K.white80)).toBe(`#${p.metin}`);
    expect(r('soluk', K.white60)).toBe(`#${p.soluk}`);
    expect(r('solukIkincil', K.textMutedDark5)).toBe(`#${p.soluk}`);
    expect(r('vurgu', K.cyan)).toBe(`#${p.vurgu}`);
    expect(r('zarar', K.error)).toBe(`#${p.zarar}`);
  });
  it('aynı rol = aynı görünüm: on farklı Classic grisi SK\'de tek soluk', () => {
    const r = renkCozucu('default');
    const grisler = [K.white60, K.white40, K.textMutedDark, K.textMutedDark2, K.textMutedDark5, K.sectionTitle];
    expect(new Set(grisler).size).toBe(grisler.length);
    expect(new Set(grisler.map(g => r('soluk', g))).size).toBe(1);
  });
  it('α yalnız SK\'de, rolün rengine', () => {
    const r = renkCozucu('default');
    expect(r('vurgu', K.cyan10, 0.1)).toBe('rgba(45,212,168,0.1)');
    expect(renkCozucu('classic')('vurgu', K.cyan10, 0.1)).toBe(K.cyan10);
  });
  it('perde · gölge · kimlik temaya bağlanmaz', () => {
    for (const t of ['default', 'simple', 'focus'] as const) {
      expect(skRolDegeri(t, 'kimlik', K.lfaGold)).toBe(K.lfaGold);
      expect(skRolDegeri(t, 'perde', K.black20)).toBe(K.black20);
      expect(skRolDegeri(t, 'golge', K.dark)).toBe(K.dark);
    }
  });
  it('altın YAZI: koyu temada kimlik, açık temada amber (iOS rdlAltinMetin)', () => {
    expect(skRolDegeri('default', 'altinMetin', K.lfaGold)).toBe(K.lfaGold);
    expect(skRolDegeri('simple', 'altinMetin', K.lfaGold)).toBe(`#${PALETLER.simple.amber}`);
  });
  it('Simple: açık temanın metni koyu, zemini beyaz', () => {
    const r = renkCozucu('simple');
    expect(r('metin', K.white)).toBe('#111111');
    expect(r('zemin', K.black2)).toBe('#FFFFFF');
  });
});

describe('derinlik (h.49 · D4)', () => {
  it('karışım doğrusal, uçlar kendisi', () => {
    expect(karisim('000000', 'FFFFFF', 0)).toBe('000000');
    expect(karisim('000000', 'FFFFFF', 1)).toBe('FFFFFF');
    expect(karisim('000000', 'FFFFFF', 0.5)).toBe('808080');
  });
  it('koyu temada zemin→metin %6, açık temada zemin', () => {
    const p = PALETLER.default;
    expect(derinlikHex('default')).toBe(karisim(p.zemin, p.metin, 0.06));
    expect(derinlikHex('default')).not.toBe(p.zemin);
    expect(derinlikHex('simple')).toBe(PALETLER.simple.zemin);
  });
});

describe('kabuk kapısı ve stil tablosu', () => {
  const uret = jest.fn((r: ReturnType<typeof renkCozucu>) => ({ baslik: { color: r('metin', K.white) } }));
  const useStiller = ekranStili(uret);
  const Ornek = () => {
    const s = useStiller();
    const r = useRenk();
    return (
      <Text testID="ornek" style={[s.baslik, { backgroundColor: r('kart', K.cardBg) }]}>
        x
      </Text>
    );
  };
  const renk = (t: renderer.ReactTestRenderer) => {
    const stil = Object.assign({}, ...([] as object[]).concat(t.root.findByProps({ testID: 'ornek' }).props.style));
    return stil as { color: string; backgroundColor: string };
  };

  it('Classic: bugünkü renk; SK: palet — tablo anahtar başına bir kez kurulur', () => {
    act(() => useFlagsStore.setState({ kabuk: 'classic' }));
    let t!: renderer.ReactTestRenderer;
    act(() => {
      t = renderer.create(<Ornek />);
    });
    expect(renk(t)).toEqual({ color: K.white, backgroundColor: K.cardBg });
    act(() => t.update(<Ornek />));
    expect(uret).toHaveBeenCalledTimes(1);

    act(() => useFlagsStore.setState({ kabuk: 'sk' }));
    act(() => t.update(<Ornek />));
    expect(renk(t)).toEqual({ color: `#${PALETLER.default.metin}`, backgroundColor: `#${PALETLER.default.kart}` });
    expect(uret).toHaveBeenCalledTimes(2);

    act(() => useFlagsStore.setState({ kabuk: 'classic' }));
    act(() => t.update(<Ornek />));
    expect(uret).toHaveBeenCalledTimes(2);
  });
});
