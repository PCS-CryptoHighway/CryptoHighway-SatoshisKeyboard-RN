/**
 * A-22 · tel: çözücü kapalı düşer (iOS `Decodable`), servis yolu/gövdesi
 * Server controller'ının okuduğu alanlarla birebir, hata üç türe ayrılır.
 */
jest.mock('../../../../services/apiClient', () => ({
  apiClient: { get: jest.fn(), post: jest.fn(), delete: jest.fn() },
}));

import { apiClient } from '../../../../services/apiClient';
import {
  huntBildir,
  huntBirak,
  huntDurumuOku,
  seferDurumuOku,
  seferGonder,
  seferKalibrasyonYatir,
  seferTopla,
} from '../servis';
import { huntDurumuCoz, seferDurumuCoz } from '../tipler';
import { huntDurumuHam, kalibrasyonHam, kalibrasyonSonucuHam, seferDurumuHam } from '../__ornek__/ornek';

const api = apiClient as unknown as Record<'get' | 'post' | 'delete', jest.Mock>;
beforeEach(() => jest.clearAllMocks());

describe('çözücü', () => {
  test('Server biçimi çözülür: saat → saatSayisi, tarih Date, katalogun en/tr/metinler alanları yok sayılır', () => {
    const d = seferDurumuCoz(seferDurumuHam());
    expect(d).not.toBeNull();
    expect(d!.acik[0].saatSayisi).toBe(4);
    expect(d!.acik[0].kirilim.saatSayisi).toBe(4);
    expect(d!.acik[0].donus.toISOString()).toBe('2026-10-01T09:40:00.000Z');
    expect(d!.katalog.pencereler).toEqual([
      { saatSayisi: 4, acilisSeriGunu: 1 },
      { saatSayisi: 8, acilisSeriGunu: 3 },
      { saatSayisi: 12, acilisSeriGunu: 7 },
    ]);
    expect(Object.keys(d!.katalog)).toEqual(['pencereler', 'basamaklar', 'slotlar']);
  });

  test('KAPALI DÜŞER: eksik alan, yanlış tip, kesirli sayı, bozuk tarih → null (sıfırla doldurulmaz)', () => {
    expect(seferDurumuCoz(seferDurumuHam({ slotTavani: undefined }))).toBeNull();
    expect(seferDurumuCoz(seferDurumuHam({ seriGun: '3' }))).toBeNull();
    expect(seferDurumuCoz(seferDurumuHam({ temelSaatlikP1x: 1.5 }))).toBeNull();
    expect(seferDurumuCoz(seferDurumuHam({ acik: null }))).toBeNull();
    const bozukTarih = seferDurumuHam();
    (bozukTarih.acik[0] as Record<string, unknown>).donus = 'dün';
    expect(seferDurumuCoz(bozukTarih)).toBeNull();
    expect(seferDurumuCoz(undefined)).toBeNull();
    expect(seferDurumuCoz([])).toBeNull();
  });

  test('hunt: null alanlar null kalır, mesafe DİZE kalır', () => {
    const h = huntDurumuCoz(huntDurumuHam({ slotlar: [{ ...huntDurumuHam().slotlar[0], hedefKodu: null, ilkMesafe: null, ilanTarihi: null }] }));
    expect(h!.slotlar[0]).toMatchObject({ hedefKodu: null, ilkMesafe: null, ilanTarihi: null });
    expect(huntDurumuCoz(huntDurumuHam())!.slotlar[0].ilkMesafe).toBe('9007199254740993');
    expect(huntDurumuCoz(huntDurumuHam({ bugunHarcandi: 'false' }))).toBeNull();
    expect(huntDurumuCoz(huntDurumuHam({ slotlar: [{ ...huntDurumuHam().slotlar[0], ilkMesafe: 12 }] }))).toBeNull();
  });
});

describe('servis', () => {
  test('yollar ve gövdeler Server controller\'ının okuduğu alanlarla', async () => {
    api.get.mockResolvedValue({ data: seferDurumuHam() });
    api.post.mockResolvedValue({ data: { seferId: 's', donus: '2026-10-01T12:00:00Z', kirilim: seferDurumuHam().acik[0].kirilim } });
    api.delete.mockResolvedValue({ data: { slot: 2 } });

    await seferDurumuOku();
    expect(api.get).toHaveBeenLastCalledWith('/sefer/durum');
    await seferGonder('ui-9', 8);
    expect(api.post).toHaveBeenLastCalledWith('/sefer/gonder', { userItemId: 'ui-9', saat: 8 });
    await seferTopla('sf-1');
    expect(api.post).toHaveBeenLastCalledWith('/sefer/topla', { seferId: 'sf-1' });
    await huntDurumuOku();
    expect(api.get).toHaveBeenLastCalledWith('/hunt/durum');
    await huntBildir({ slot: 1, hedefTuru: 'ITEM', hedefKodu: 'AXE', categoryId: null, ilkMesafe: '12000000000000000001' });
    expect(api.post).toHaveBeenLastCalledWith('/hunt/bildir', {
      slot: 1,
      hedefTuru: 'ITEM',
      hedefKodu: 'AXE',
      categoryId: null,
      ilkMesafe: '12000000000000000001',
    });
    expect(await huntBirak(2)).toEqual({ veri: 2 });
    expect(api.delete).toHaveBeenLastCalledWith('/hunt/2');
  });

  test('hata türleri: HTTP → sunucu (kod + mesaj) · status yok → ağ · fırlayan → ağ · biçim → çözüm', async () => {
    api.post.mockResolvedValueOnce({ error: { status: 422, code: 'SEFER_DONMEDI', message: 'Not back yet' } });
    expect(await seferTopla('sf-2')).toEqual({ hata: { tur: 'sunucu', status: 422, code: 'SEFER_DONMEDI', message: 'Not back yet' } });

    api.get.mockResolvedValueOnce({ error: { message: 'Request timed out' } });
    expect(await seferDurumuOku()).toEqual({ hata: { tur: 'ag', message: 'Request timed out' } });

    api.get.mockRejectedValueOnce(new TypeError('Invalid URL'));
    expect((await huntDurumuOku()).hata?.tur).toBe('ag');

    api.get.mockResolvedValueOnce({ data: { acik: 'yok' } });
    expect(await seferDurumuOku()).toEqual({ hata: { tur: 'cozum' } });
  });

  test('toplama sonucu: tekrar bayrağı aynen taşınır', async () => {
    api.post.mockResolvedValueOnce({ data: { seferId: 'sf-1', toplandi: false, tekrar: true, odenenP1x: 0 } });
    expect(await seferTopla('sf-1')).toEqual({ veri: { seferId: 'sf-1', toplandi: false, tekrar: true, odenenP1x: 0 } });
  });
});

// RN 433-R ← iOS d15911bd (KARAR 128, Server 421): kalibrasyon alanı yalnız bayrak açıkken gelir.
describe('kalibrasyon', () => {
  test('alan YOKSA null (bayrak kapalı = bugünkü gövde); varsa sunucunun sayıları aynen', () => {
    expect(seferDurumuCoz(seferDurumuHam())!.kalibrasyon).toBeNull();
    expect(seferDurumuCoz(seferDurumuHam({ kalibrasyon: null }))!.kalibrasyon).toBeNull();
    expect(seferDurumuCoz(seferDurumuHam({ kalibrasyon: kalibrasyonHam(1) }))!.kalibrasyon).toEqual({ basamak: 1, pencere: null });
    const acik = seferDurumuCoz(seferDurumuHam({ kalibrasyon: kalibrasyonHam(1, { hedefBasamak: 2, atilan: 12, hedef: 150 }) }));
    expect(acik!.kalibrasyon).toEqual({ basamak: 1, pencere: { hedefBasamak: 2, atilan: 12, hedef: 150 } });
  });

  test('çözücü kapalı düşer: alan VAR ama biçimi bozuksa cevap reddedilir (sıfırla doldurulmaz)', () => {
    for (const bozuk of [
      { pencere: null },
      { basamak: '1', pencere: null },
      { basamak: 1.5, pencere: null },
      { basamak: 1 },
      { basamak: 1, pencere: { hedefBasamak: 2, atilan: 12 } },
      { basamak: 1, pencere: { hedefBasamak: 2, atilan: '12', hedef: 150 } },
      7,
    ]) {
      expect([bozuk, seferDurumuCoz(seferDurumuHam({ kalibrasyon: bozuk }))]).toEqual([bozuk, null]);
    }
  });

  test('POST /sefer/kalibrasyon GÖVDESİZ (hedef ve bedel sunucunun); sonuç çözülür', async () => {
    api.post.mockResolvedValueOnce({ data: kalibrasyonSonucuHam(2) });
    expect(await seferKalibrasyonYatir()).toEqual({
      veri: { hedefBasamak: 2, bedelP1x: 120_000_000, durum: { basamak: 1, pencere: { hedefBasamak: 2, atilan: 0, hedef: 150 } } },
    });
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post.mock.calls[0]).toEqual(['/sefer/kalibrasyon']);
  });

  test('ret kodu adıyla taşınır; biçimsiz sonuç → çözüm hatası', async () => {
    api.post.mockResolvedValueOnce({ error: { status: 409, code: 'SEFER_KALIBRASYON_PENCERE_ACIK', message: 'A calibration window is already open' } });
    expect(await seferKalibrasyonYatir()).toEqual({
      hata: { tur: 'sunucu', status: 409, code: 'SEFER_KALIBRASYON_PENCERE_ACIK', message: 'A calibration window is already open' },
    });
    api.post.mockResolvedValueOnce({ data: { hedefBasamak: 2, bedelP1x: 1 } });
    expect(await seferKalibrasyonYatir()).toEqual({ hata: { tur: 'cozum' } });
  });
});
