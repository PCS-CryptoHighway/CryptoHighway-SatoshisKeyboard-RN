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
import { huntDurumuHam, kalibrasyonHam, kalibrasyonSonucuHam, seferDurumuHam } from '../__ornek__/ornek';

const api = apiClient as unknown as Record<'get' | 'post' | 'delete', jest.Mock>;
const girisYap = (uid: string) => useAuthStore.setState({ user: { uid } as never });
const bekle = () => new Promise(r => setImmediate(r));

beforeEach(() => {
  jest.clearAllMocks();
  girisYap('u1');
  useSeferDurumu.setState({ durum: null, hataMesaji: null, sonOkuma: null, okunanUid: null, toplanan: null, yollanan: null, sonDonen: null, kalibrasyonIsleniyor: false, kalibrasyonHatasi: null, yukselenBasamak: null });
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

  // Blok 461b ← iOS 55db974d `SeferViewModel.gonderHatasi`: nesne kodları ADIYLA, söz `sefer/dil`den.
  test.each([
    [422, 'SEFER_TUKETILIR', 'Spent items do not go out. The road takes only gear.'],
    [422, 'SEFER_TECHIZAT_DEGIL', 'The road takes only gear.'],
    [409, 'SEFER_TUKETILIR', 'An unexpected error occurred.'],
  ])('gönder reddi %i %s → kendi sözü; yeniden okuma yok', async (status, code, soz) => {
    api.post.mockResolvedValueOnce({ error: { status, code, message: 'server words' } });
    await useSeferDurumu.getState().gonder('ui-7', 4);
    const s = useSeferDurumu.getState();
    expect(s.hataMesaji).toBe(soz);
    expect(s.yollanan).toBeNull();
    expect(api.get).not.toHaveBeenCalled();
  });
});

// RN 433-R ← iOS d15911bd `SeferViewModel.kalibrasyonYatir` (KARAR 128).
describe('sefer kalibrasyon', () => {
  const durumla = (basamak: number, pencere: Parameters<typeof kalibrasyonHam>[1] = null) =>
    ({ data: seferDurumuHam({ kalibrasyon: kalibrasyonHam(basamak, pencere) }) });

  test('başarı: gövdesiz POST, sonra SUNUCUDAN yeniden okunur; iyimser pencere yazılmaz', async () => {
    let coz!: (v: unknown) => void;
    api.post.mockReturnValueOnce(new Promise(r => (coz = r)));
    api.get.mockResolvedValueOnce(durumla(1, { hedefBasamak: 2, atilan: 0, hedef: 150 }));
    const is = useSeferDurumu.getState().kalibrasyonYatir();
    expect(useSeferDurumu.getState().kalibrasyonIsleniyor).toBe(true);
    // Çift dokunuş kapısı: bedel iadesiz, ikinci istek gitmez.
    await useSeferDurumu.getState().kalibrasyonYatir();
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post.mock.calls[0]).toEqual(['/sefer/kalibrasyon']);
    expect(useSeferDurumu.getState().durum).toBeNull();
    coz({ data: kalibrasyonSonucuHam(2) });
    await is;
    const s = useSeferDurumu.getState();
    expect(s.kalibrasyonIsleniyor).toBe(false);
    expect(s.kalibrasyonHatasi).toBeNull();
    expect(api.get).toHaveBeenCalledTimes(1);
    expect(s.durum?.kalibrasyon).toEqual({ basamak: 1, pencere: { hedefBasamak: 2, atilan: 0, hedef: 150 } });
  });

  test.each([
    [404, 'SEFER_KALIBRASYON_KAPALI', 'NOT OPEN ON THIS SERVER'],
    [409, 'SEFER_KALIBRASYON_PENCERE_ACIK', 'A calibration window is already open. Only chains move it now.'],
    [409, 'SEFER_KALIBRASYON_TAVAN', 'Calibration is at its top rung.'],
  ])('ret %i %s → kendi sözü; ret de durum bilgisidir → yeniden okunur', async (status, code, soz) => {
    api.post.mockResolvedValueOnce({ error: { status, code, message: 'server words' } });
    api.get.mockResolvedValueOnce(durumla(1));
    await useSeferDurumu.getState().kalibrasyonYatir();
    const s = useSeferDurumu.getState();
    expect(s.kalibrasyonHatasi).toBe(soz);
    expect(s.hataMesaji).toBeNull(); // hata merdivenin içinde, listenin başında değil
    expect(s.kalibrasyonIsleniyor).toBe(false);
    expect(api.get).toHaveBeenCalledTimes(1);
  });

  test('aynı kod başka statüyle ya da başka kod → ortak hata yolu (hataMetni)', async () => {
    for (const hata of [
      { status: 422, code: 'INSUFFICIENT_USD', message: 'Not enough' },
      { status: 409, code: 'SEFER_KALIBRASYON_KAPALI', message: 'odd' },
    ]) {
      api.post.mockResolvedValueOnce({ error: hata });
      api.get.mockResolvedValueOnce(durumla(1));
      await useSeferDurumu.getState().kalibrasyonYatir();
      expect(useSeferDurumu.getState().kalibrasyonHatasi).toBe(hataMetni({ tur: 'sunucu', ...hata }));
    }
    api.post.mockResolvedValueOnce({ error: { message: 'Request timed out' } });
    api.get.mockResolvedValueOnce(durumla(1));
    await useSeferDurumu.getState().kalibrasyonYatir();
    expect(useSeferDurumu.getState().kalibrasyonHatasi).toBe('A network error occurred.');
  });

  test('yeni deneme eski hatayı siler', async () => {
    useSeferDurumu.setState({ kalibrasyonHatasi: 'eski' });
    let coz!: (v: unknown) => void;
    api.post.mockReturnValueOnce(new Promise(r => (coz = r)));
    api.get.mockResolvedValueOnce(durumla(1));
    const is = useSeferDurumu.getState().kalibrasyonYatir();
    expect(useSeferDurumu.getState().kalibrasyonHatasi).toBeNull();
    coz({ data: kalibrasyonSonucuHam(2) });
    await is;
  });

  test('yükselen basamak: iki okuma arasında sunucu basamağı artırınca; ilk okuma ve alan yokken doğmaz', async () => {
    api.get.mockResolvedValueOnce(durumla(1, { hedefBasamak: 2, atilan: 150, hedef: 150 }));
    await useSeferDurumu.getState().oku();
    expect(useSeferDurumu.getState().yukselenBasamak).toBeNull();
    api.get.mockResolvedValueOnce(durumla(1, { hedefBasamak: 2, atilan: 149, hedef: 150 }));
    await useSeferDurumu.getState().oku();
    expect(useSeferDurumu.getState().yukselenBasamak).toBeNull();
    api.get.mockResolvedValueOnce(durumla(2));
    await useSeferDurumu.getState().oku();
    expect(useSeferDurumu.getState().yukselenBasamak).toBe(2);
    // Alan kaybolursa (bayrak kapandı) eski satır silinmez ama yeni artış da doğmaz.
    api.get.mockResolvedValueOnce({ data: seferDurumuHam() });
    await useSeferDurumu.getState().oku();
    expect(useSeferDurumu.getState().yukselenBasamak).toBe(2);
  });

  test('hesap değişince kalibrasyon hâlleri de silinir', async () => {
    useSeferDurumu.setState({ kalibrasyonHatasi: 'x', yukselenBasamak: 2, okunanUid: 'u1', sonOkuma: Date.now() });
    girisYap('u2');
    api.get.mockReturnValue(new Promise(() => {}));
    useSeferDurumu.getState().okuIfStale();
    const s = useSeferDurumu.getState();
    expect([s.kalibrasyonHatasi, s.yukselenBasamak, s.kalibrasyonIsleniyor]).toEqual([null, null, false]);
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
