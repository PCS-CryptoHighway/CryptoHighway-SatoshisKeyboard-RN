/**
 * Tek host kuralı: küresel `SkTorenHost` takılıyken İlerleme ekranının iç
 * `TorenKatmani`si ÇİZMEZ (çift tören yok); host yokken (yalnız ekran) eskisi gibi çizer.
 */
import React from 'react';

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ goBack: jest.fn() }),
  useIsFocused: () => true,
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import { EkranKabugu } from '../../src/sk/ekranlar/ilerleme/ortak';
import { useTorenKuyrugu } from '../../src/sk/ekranlar/ilerleme/durum';
import { SkTorenHost } from '../../src/sk/toren/SkTorenHost';

beforeEach(() => {
  jest.useFakeTimers();
  useTorenKuyrugu.setState({ kuyruk: [], kureselHost: 0 });
});
afterEach(() => jest.useRealTimers());

const say = (a: ReactTestRenderer.ReactTestRenderer) =>
  a.root.findAll(n => n.props?.testID === 'ilerleme-toren-baslik' && typeof n.type === 'string').length;
const ekle = () =>
  useTorenKuyrugu.getState().ekle({ id: 'x', ust: 'U', baslik: 'B', aciklama: 'A', kilometreTasi: false, renk: { rol: 'vurgu' } });

test('host yokken İlerleme ekranı töreni kendisi çizer (tek)', async () => {
  let a!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => { a = ReactTestRenderer.create(<EkranKabugu baslik="X" testID="e" />); });
  await act(async () => { ekle(); });
  expect(say(a)).toBe(1);
  act(() => a.unmount());
});

test('host takılıyken İlerleme ekranı çizmez: ekranda tek tören', async () => {
  let a!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    a = ReactTestRenderer.create(
      <>
        <EkranKabugu baslik="X" testID="e" />
        <SkTorenHost />
      </>,
    );
  });
  await act(async () => { ekle(); });
  expect(say(a)).toBe(1);
  act(() => a.unmount());
});
