/**
 * A-12 · iki katman kuralı bileşenleri (`src/sk/ekran/SkYuzey.tsx`).
 * Ölçülen: kartta nesir yuvası yok (yalnız başlık + ⓘ + rozet + gövde);
 * rozet tek geometri (18 px, köşe 4); para çipi değer yoksa ÇİZİLMEZ (D7);
 * canlı rozetin üç hâli; aksiyon tuşu basışta (onPressIn) ateşler.
 */
import React from 'react';
import { Text } from 'react-native';
import renderer, { act } from 'react-test-renderer';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('i18next', () => ({ language: 'en' }));

import {
  SkAksiyonTusu,
  SkCanliRozeti,
  SkParaCipi,
  SkRozet,
  SkSanalDolarRozeti,
  SkYuzeyKarti,
} from '../../src/sk/ekran/SkYuzey';
import { OLCU } from '../../src/sk/ekran/tema';

const ciz = (el: React.ReactElement) => {
  let t!: renderer.ReactTestRenderer;
  act(() => {
    t = renderer.create(el);
  });
  return t;
};
/** testID'yi taşıyan YEREL (host) düğüm — bileşenin kendisi değil. */
const yerel = (t: renderer.ReactTestRenderer, id: string) =>
  t.root.findAll(n => n.props.testID === id && typeof n.type === 'string')[0];
const stilOf = (t: renderer.ReactTestRenderer, id: string) =>
  Object.assign({}, ...([] as object[]).concat(yerel(t, id).props.style).flat(3).filter(Boolean));
const metinler = (t: renderer.ReactTestRenderer) =>
  t.root.findAllByType(Text).map(n => ([] as unknown[]).concat(n.props.children).join(''));

describe('SkYuzeyKarti', () => {
  it('başlık + rozet + gövde; açıklama yazacak prop YOK', () => {
    const t = ciz(
      <SkYuzeyKarti testID="kart" baslik="TRUE MIND" rozet={<SkSanalDolarRozeti />}>
        <Text>42</Text>
      </SkYuzeyKarti>,
    );
    expect(metinler(t)).toEqual(['TRUE MIND', 'VIRTUAL $', '42']);
    const stil = stilOf(t, 'kart');
    expect(stil.borderRadius).toBe(OLCU.kartKosesi);
    expect(stil.padding).toBe(OLCU.kartIcBosluk);
  });
  it('yoğun kart iç boşluğu 10; başlıksız kartta başlık satırı yok', () => {
    const t = ciz(
      <SkYuzeyKarti testID="kart" yogun>
        <Text>tek satır</Text>
      </SkYuzeyKarti>,
    );
    expect(metinler(t)).toEqual(['tek satır']);
    const stil = stilOf(t, 'kart');
    expect(stil.padding).toBe(10);
  });
});

describe('rozetler', () => {
  it('tek geometri: 18 px, köşe 4', () => {
    const t = ciz(<SkRozet testID="r" metin="CARAVAN · OFFICIAL" />);
    const stil = stilOf(t, 'r');
    expect(stil.height).toBe(OLCU.rozetYuksekligi);
    expect(stil.borderRadius).toBe(OLCU.cipKosesi);
  });
  it.each([
    ['canli', 'LIVE'],
    ['baglaniyor', 'CONNECTING'],
    ['cevrimdisi', 'OFFLINE'],
  ] as const)('canlı rozet %s → %s', (durum, metin) => {
    expect(metinler(ciz(<SkCanliRozeti durum={durum} />))).toEqual([metin]);
  });
});

describe('SkParaCipi (D7)', () => {
  it('değer yoksa çizilmez — "—" basılmaz', () => {
    expect(ciz(<SkParaCipi deger={null} birim="h2o" />).toJSON()).toBeNull();
    expect(ciz(<SkParaCipi deger={undefined} birim="gold" />).toJSON()).toBeNull();
  });
  it('dolar öneki, gold soneki', () => {
    expect(metinler(ciz(<SkParaCipi deger="1,250" birim="dolar" />))).toEqual(['$1,250']);
    expect(metinler(ciz(<SkParaCipi deger="40" birim="gold" />))).toEqual(['40 gold']);
  });
});

describe('SkAksiyonTusu', () => {
  it('basış = aksiyon (onPressIn); kapalıyken basılmaz', () => {
    const basildi = jest.fn();
    const t = ciz(<SkAksiyonTusu testID="tus" etiket="REINFORCE" altYazi="Long" basildi={basildi} />);
    expect(metinler(t)).toEqual(['REINFORCE', 'LONG']); // alt yazı rol stilinde büyük harf (SK Text, RN-tr-bicim)
    act(() => t.root.findAll(n => n.props.testID === 'tus' && typeof n.props.onPressIn === 'function')[0].props.onPressIn());
    expect(basildi).toHaveBeenCalledTimes(1);
    const k = ciz(<SkAksiyonTusu testID="tus" etiket="ATTACK" acik={false} basildi={basildi} />);
    expect(yerel(k, 'tus').props.accessibilityState).toMatchObject({ disabled: true });
  });
});
