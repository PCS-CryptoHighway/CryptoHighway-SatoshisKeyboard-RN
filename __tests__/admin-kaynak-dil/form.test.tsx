/**
 * Blok 331 (Server 326 bulgusu; orkestra local_571a6c0f): Server `GET /games`, `/games/:id` ve `/items`
 * açıklamayı (Item'da adı da) `Accept-Language`a göre TR giydirir. Admin düzenleme formu yüklediği metni
 * aynen `PUT` ile geri yazar → TR dilli admin kaydederse EN kaynak satırın üstüne TR yazılırdı.
 * Kural: admin DÜZENLEME formunun yükleme isteği `Accept-Language: en` (kaynak dil) gönderir; liste ekranı
 * yalnız gösterir (uygulama dilinde kalır) ve forma metin taşımaz (yalnız kimlik).
 */
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';

jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (k: string) => k }) }));
jest.mock('../../src/providers/ThemeProvider/ThemeProvider', () => ({ useTheme: () => ({ theme: {} }) }));
jest.mock('../../src/components/Button', () => () => null);

const EN_OYUN = { id: 'g1', name: 'Laser Focus Again', description: 'EN source description', status: 'ACTIVE', icon: 'https://x/i.png', gameCode: 'LFA' };
const TR_OYUN = { ...EN_OYUN, description: 'TR giydirilmiş açıklama' };
const EN_ESYA = { id: 'i1', name: 'Fire Master', description: 'EN item source', status: 'ACTIVE', imageUrl: 'https://x/f.png', itemCode: 'FIRE_MASTER', gameId: 'g1', categoryId: null };
const TR_ESYA = { ...EN_ESYA, name: 'Fire Master (TR)', description: 'TR eşya açıklaması' };

type Cagri = { yol: string; dil: string | undefined };
const mockCagrilar: Cagri[] = [];
// Sahte sunucu Server 326 gibi davranır: `Accept-Language` başlığı `en` değilse (uygulama dili tr) TR giydirir.
const mockGet = jest.fn(async (yol: string, opts?: { headers?: Record<string, string> }) => {
  const dil = opts?.headers?.['Accept-Language'];
  mockCagrilar.push({ yol, dil });
  const tr = dil !== 'en';
  if (yol === '/games/g1') return { data: tr ? TR_OYUN : EN_OYUN, error: undefined };
  if (yol === '/games') return { data: [tr ? TR_OYUN : EN_OYUN], error: undefined };
  if (yol === '/items') return { data: [tr ? TR_ESYA : EN_ESYA], error: undefined };
  if (yol === '/categories') return { data: [], error: undefined };
  return { data: undefined, error: { message: `beklenmeyen ${yol}` } };
});
jest.mock('../../src/services/apiClient', () => ({
  apiClient: {
    get: (yol: string, opts?: { headers?: Record<string, string> }) => mockGet(yol, opts),
    put: jest.fn(async () => ({ data: {}, error: undefined })),
    post: jest.fn(async () => ({ data: {}, error: undefined })),
    delete: jest.fn(async () => ({ data: undefined, error: undefined })),
  },
}));

import GameFormScreen from '../../src/screens/Admin/Games/GameFormScreen';
import ItemFormScreen from '../../src/screens/Admin/Items/ItemFormScreen';
import { getGames, getItems } from '../../src/services/admin/catalogManagement/catalogManagement.service';

type R = ReactTestRenderer.ReactTestRenderer;
const degerler = (r: R): string[] =>
  r.root.findAll(n => (n.type as unknown) === 'TextInput').map(n => String(n.props.value ?? ''));

const ciz = async (el: React.ReactElement): Promise<R> => {
  let r: R | undefined;
  await act(async () => {
    r = ReactTestRenderer.create(el);
  });
  await act(async () => {});
  return r!;
};

beforeEach(() => {
  mockCagrilar.length = 0;
});

describe('admin düzenleme formu · kaynak dil (Accept-Language: en)', () => {
  it('Game formu /games/:id isteğini en başlığıyla yükler ve EN açıklamayı gösterir', async () => {
    const r = await ciz(
      <GameFormScreen {...({ route: { params: { mode: 'edit', gameId: 'g1' } }, navigation: { goBack: jest.fn() } } as any)} />,
    );
    const yukleme = mockCagrilar.filter(c => c.yol === '/games/g1');
    expect(yukleme).toHaveLength(1);
    expect(yukleme[0].dil).toBe('en');
    expect(degerler(r)).toContain(EN_OYUN.description);
    expect(degerler(r)).not.toContain(TR_OYUN.description);
    act(() => r.unmount());
  });

  it('Item formu listeden gelen (uygulama dilindeki) satırı kullanmaz; /items isteğini en başlığıyla yükler', async () => {
    const r = await ciz(
      <ItemFormScreen
        {...({ route: { params: { mode: 'edit', itemId: 'i1', initialItem: TR_ESYA } }, navigation: { goBack: jest.fn() } } as any)}
      />,
    );
    const yukleme = mockCagrilar.filter(c => c.yol === '/items');
    expect(yukleme).toHaveLength(1);
    expect(yukleme[0].dil).toBe('en');
    expect(degerler(r)).toEqual(expect.arrayContaining([EN_ESYA.name, EN_ESYA.description]));
    expect(degerler(r)).not.toContain(TR_ESYA.description);
    expect(degerler(r)).not.toContain(TR_ESYA.name);
    act(() => r.unmount());
  });

  it('liste uçları uygulama dilinde kalır (başlık ezilmez; yalnız gösterim)', async () => {
    await getGames();
    await getItems();
    expect(mockCagrilar.map(c => c.dil)).toEqual([undefined, undefined]);
  });
});
