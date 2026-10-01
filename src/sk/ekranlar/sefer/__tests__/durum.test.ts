/**
 * A-22 · durum tutucuları = iOS `SeferViewModel` / `HuntViewModel`:
 * 60 sn penceresi · çift dokunuş kapısı · iyimser yazım YOK (her yazımdan
 * sonra sunucudan yeniden okuma) · sessiz düşüş YOK · `tekrar` toplamada tören
 * YOK · hesap değişince pencere beklenmez.
 */
jest.mock('../../../../services/apiClient', () => ({
  apiClient: { get: jest.fn(), post: jest.fn(), delete: jest.fn() },
}));
const mockCeviri: Record<string, string> = {
  'errors.auth.network': 'A network error occurred.',
  'errors.auth.unknown': 'An unexpected error occurred.',
  'errors.backend.unknown': 'Unknown server error.',
};
jest.mock('i18next', () => ({
  language: 'en',
  exists: (k: string) => k in mockCeviri,
  t: (k: string) => mockCeviri[k] ?? k,
}));

import { apiClient } from '../../../../services/apiClient';
import { useAuthStore } from '../../../../store/authStore';
import { TAZELIK_MS, hataMetni, useHuntDurumu, useSeferDurumu } from '../durum';
import { huntDurumuHam, seferDurumuHam } from '../__ornek__/ornek';

const api = apiClient as unknown as Record<'get' | 'post' | 'delete', jest.Mock>;
const girisYap = (uid: string) => useAuthStore.setState({ user: { uid } as never });
const bekle = () => new Promise(r => setImmediate(r));

beforeEach(() => {
  jest.clearAllMocks();
  girisYap('u1');
  useSeferDurumu.setState({ durum: null, hataMesaji: null, sonOkuma: null, okunanUid: null, toplanan: null, yollanan: null, sonDonen: null });
  useHuntDurumu.setState({ durum: null, hataMesaji: null, sonOkuma: null, okunanUid: null, yazilan: null });
});

describe('sefer', () => {
  test('60 sn penceresi: içeride ikinci okuma yok, dışında var', async () => {
    api.get.mockResolvedValue({ data: seferDurumuHam() });
    useSeferDurumu.getState().okuIfStale();
    await bekle();
    expect(api.get).toHaveBeenCalledTimes(1);
    const ilk = useSeferDurumu.getState().sonOkuma!;
    useSeferDurumu.getState().okuIfStale(ilk + TAZELIK_MS - 1);
    expect(api.get).toHaveBeenCalledTimes(1);
    useSeferDurumu.getState().okuIfStale(ilk + TAZELIK_MS);
    await bekle();
    expect(api.get).toHaveBeenCalledTimes(2);
  });

  test('hesap değişince pencere beklenmez ve eski hesabın durumu silinir', async () => {
    api.get.mockResolvedValue({ data: seferDurumuHam() });
    useSeferDurumu.getState().okuIfStale();
    await bekle();
    expect(useSeferDurumu.getState().durum).not.toBeNull();
    girisYap('u2');
    api.get.mockReturnValue(new Promise(() => {})); // yeni okuma askıda
    useSeferDurumu.getState().okuIfStale();
    expect(useSeferDurumu.getState().durum).toBeNull();
    expect(api.get).toHaveBeenCalledTimes(2);
  });

  test('sessiz düşüş yok: okuma düşerse hata yazılır, eski durum yerinde kalır', async () => {
    api.get.mockResolvedValueOnce({ data: seferDurumuHam() });
    await useSeferDurumu.getState().oku();
    api.get.mockResolvedValueOnce({ error: { message: 'Network request failed' } });
    await useSeferDurumu.getState().oku();
    const s = useSeferDurumu.getState();
    expect(s.hataMesaji).toBe('A network error occurred.');
    expect(s.durum?.acik).toHaveLength(2);
  });

  test('topla: sunucudan yeniden okunur; ilk ödeme töreni tetikler, tekrar tetiklemez', async () => {
    api.get.mockResolvedValue({ data: seferDurumuHam() });
    api.post.mockResolvedValueOnce({ data: { seferId: 'sf-1', toplandi: true, tekrar: false, odenenP1x: 5_100_000 } });
    await useSeferDurumu.getState().topla('sf-1');
    expect(api.post).toHaveBeenCalledWith('/sefer/topla', { seferId: 'sf-1' });
    expect(api.get).toHaveBeenCalledWith('/sefer/durum');
    expect(useSeferDurumu.getState().sonDonen).toEqual({ seferId: 'sf-1', toplandi: true, tekrar: false, odenenP1x: 5_100_000 });

    useSeferDurumu.getState().sonDoneniTemizle();
    api.post.mockResolvedValueOnce({ data: { seferId: 'sf-1', toplandi: false, tekrar: true, odenenP1x: 0 } });
    await useSeferDurumu.getState().topla('sf-1');
    expect(useSeferDurumu.getState().sonDonen).toBeNull();
  });

  test('çift dokunuş kapısı: toplama sürerken ikinci istek gitmez; red sebebi yazılır, durum yerel olarak değişmez', async () => {
    api.get.mockResolvedValueOnce({ data: seferDurumuHam() });
    await useSeferDurumu.getState().oku();
    let bitir!: (v: unknown) => void;
    api.post.mockReturnValueOnce(new Promise(r => (bitir = r)));
    const ilk = useSeferDurumu.getState().topla('sf-2');
    expect(useSeferDurumu.getState().toplanan).toBe('sf-2');
    await useSeferDurumu.getState().topla('sf-2');
    expect(api.post).toHaveBeenCalledTimes(1);
    bitir({ error: { status: 422, code: 'SEFER_DONMEDI', message: 'Not back yet' } });
    await ilk;
    const s = useSeferDurumu.getState();
    expect(s.toplanan).toBeNull();
    expect(s.hataMesaji).toBe('An unexpected error occurred.');
    expect(s.durum?.acik.find(x => x.id === 'sf-2')?.dondu).toBe(false);
    expect(api.get).toHaveBeenCalledTimes(1); // red sonrası okuma yok, iyimser yazım yok
  });

  test('gönder: tel adı saat; başarıda yeniden okunur', async () => {
    api.post.mockResolvedValueOnce({ data: { seferId: 'sf-9', donus: '2026-10-01T20:00:00Z', kirilim: seferDurumuHam().acik[0].kirilim } });
    api.get.mockResolvedValueOnce({ data: seferDurumuHam() });
    await useSeferDurumu.getState().gonder('ui-7', 4);
    expect(api.post).toHaveBeenCalledWith('/sefer/gonder', { userItemId: 'ui-7', saat: 4 });
    expect(api.get).toHaveBeenCalledTimes(1);
    expect(useSeferDurumu.getState().yollanan).toBeNull();
  });
});

describe('hunt', () => {
  test('başarılı okuma eski hatayı siler (iOS Hunt)', async () => {
    useHuntDurumu.setState({ hataMesaji: 'eski' });
    api.get.mockResolvedValueOnce({ data: huntDurumuHam() });
    await useHuntDurumu.getState().oku();
    expect(useHuntDurumu.getState().hataMesaji).toBeNull();
    expect(useHuntDurumu.getState().durum?.slotlar[0].hedefKodu).toBe('OMEGA_AXE');
  });

  test('bırak: DELETE /hunt/:slot, sonra sunucudan okunur; sürerken ikinci yazım gitmez', async () => {
    let bitir!: (v: unknown) => void;
    api.delete.mockReturnValueOnce(new Promise(r => (bitir = r)));
    api.get.mockResolvedValue({ data: huntDurumuHam({ slotlar: [] }) });
    const ilk = useHuntDurumu.getState().birak(1);
    await useHuntDurumu.getState().bildir({ slot: 2, hedefTuru: 'ITEM', hedefKodu: 'X', categoryId: null, ilkMesafe: '1' });
    expect(api.post).not.toHaveBeenCalled();
    bitir({ data: { slot: 1 } });
    await ilk;
    expect(api.delete).toHaveBeenCalledWith('/hunt/1');
    expect(api.get).toHaveBeenCalledWith('/hunt/durum');
    expect(useHuntDurumu.getState().durum?.slotlar).toEqual([]);
  });

  test('bildir reddi: sebep yazılır, yeniden okuma yok', async () => {
    api.post.mockResolvedValueOnce({ error: { status: 422, code: 'HUNT_HAK_YOK', message: "Today's right is spent." } });
    await useHuntDurumu.getState().bildir({ slot: 1, hedefTuru: 'ITEM', hedefKodu: 'X', categoryId: null, ilkMesafe: '10' });
    expect(useHuntDurumu.getState().hataMesaji).toBe('An unexpected error occurred.');
    expect(api.get).not.toHaveBeenCalled();
  });
});

test('hata metni sırası (iOS localizedMessage): tablo → sunucu mesajı → anahtar', () => {
  expect(hataMetni({ tur: 'ag' })).toBe('A network error occurred.');
  expect(hataMetni({ tur: 'cozum' })).toBe('Unknown server error.');
  expect(hataMetni({ tur: 'sunucu', status: 422, code: 'SEFER_DONMEDI', message: 'Not back yet' })).toBe(
    'An unexpected error occurred.',
  );
  delete mockCeviri['errors.auth.unknown'];
  expect(hataMetni({ tur: 'sunucu', status: 422, code: 'SEFER_DONMEDI', message: 'Not back yet' })).toBe('Not back yet');
  expect(hataMetni({ tur: 'sunucu', status: 500 })).toBe('errors.auth.unknown');
});
