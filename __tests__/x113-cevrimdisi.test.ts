/**
 * X113 · sunucuya ulaşılamayınca ekranda teknik metin yok, OFFLINE var.
 * Kök: `apiClient` adres boşken `new URL` fırlatıyordu («Invalid URL: /active-intel»),
 * ağ istisnası da ham mesajla dönüyordu. Rol: mesajı basan her okuma yolu.
 */
import i18next from 'i18next';
import { ApiClient, jetonBaglantiHatasiMi } from '../src/services/apiClient';
import { baglantiHatasiMi, toAppError } from '../src/utils/error';
import { hataCumlesi } from '../src/sk/ekranlar/defterler/ortak/okuma';
import { getUserCount } from '../src/services/stats/stats.service';
import enSk from '../src/sk/kabuk/dil/en.json';
import trSk from '../src/sk/kabuk/dil/tr.json';

const EN = enSk['sk.m3.durum.offline'];
const TR = trSk['sk.m3.durum.offline'];
const TEKNIK = /invalid url|network request failed|timed out|active-intel/i;

const asilFetch = global.fetch;
let dil = 'en';
beforeAll(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  Object.defineProperty(i18next, 'language', { get: () => dil, configurable: true });
});
afterEach(() => {
  global.fetch = asilFetch;
  dil = 'en';
});

describe('onaylı OFFLINE cümlesi (yeni TR yok)', () => {
  it('mevcut anahtar EN ve TR', () => {
    expect(EN).toBe('OFFLINE · NOT CONNECTED');
    expect(TR).toBe('ÇEVRİMDIŞI · BAĞLI DEĞİL');
  });
});

describe('apiClient', () => {
  it('adres boş: istek gitmez, NETWORK + OFFLINE döner (fırlatmaz)', async () => {
    const f = jest.fn();
    global.fetch = f as never;
    const c = new ApiClient({ baseURL: '' });
    const r = await c.request('/active-intel', 'GET');
    expect(f).not.toHaveBeenCalled();
    expect(r.error).toEqual({ code: 'NETWORK', message: EN });
    dil = 'tr';
    expect((await c.request('/active-intel', 'GET')).error?.message).toBe(TR);
  });

  it('ağ istisnası ve zaman aşımı: NETWORK + OFFLINE, ham mesaj yok', async () => {
    const c = new ApiClient({ baseURL: 'http://127.0.0.1:1' });
    global.fetch = jest.fn().mockRejectedValue(new TypeError('Network request failed')) as never;
    const r1 = await c.request('/x', 'GET');
    expect(r1.error).toEqual({ code: 'NETWORK', message: EN });
    const abort = Object.assign(new Error('Aborted'), { name: 'AbortError' });
    global.fetch = jest.fn().mockRejectedValue(abort) as never;
    const r2 = await c.request('/x', 'GET');
    expect(r2.error?.code).toBe('NETWORK');
    expect(r2.error?.message).not.toMatch(TEKNIK);
  });

  it('sunucu cevabı (4xx/5xx) bağlantı hatası sayılmaz', async () => {
    const c = new ApiClient({ baseURL: 'http://127.0.0.1:1' });
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 404,
      statusText: 'Not Found',
      text: async () => JSON.stringify({ message: 'not found', code: 'ENTITY_NOT_FOUND' }),
      headers: { get: () => 'application/json' },
    }) as never;
    const r = await c.request('/x', 'GET');
    expect(r.error?.code).toBe('ENTITY_NOT_FOUND');
    expect(r.error?.status).toBe(404);
  });
});

describe('X113b · jeton (Firebase) yolu', () => {
  const agHatasi = () =>
    Object.assign(new Error('[auth/network-request-failed] A network error has occurred.'), {
      code: 'auth/network-request-failed',
    });

  it('jeton ağdan alınamazsa istek gitmez, NETWORK + OFFLINE döner (fırlatmaz)', async () => {
    const f = jest.fn();
    global.fetch = f as never;
    const c = new ApiClient({ baseURL: 'http://127.0.0.1:1', getToken: async () => { throw agHatasi(); } });
    const r = await c.request('/active-intel', 'GET');
    expect(f).not.toHaveBeenCalled();
    expect(r.error).toEqual({ code: 'NETWORK', message: EN });
    dil = 'tr';
    expect((await c.request('/x', 'GET')).error?.message).toBe(TR);
  });

  it('kodsuz bağlantı cümlesi de OFFLINE', async () => {
    global.fetch = jest.fn() as never;
    const c = new ApiClient({ baseURL: 'http://127.0.0.1:1', getToken: async () => { throw new TypeError('Network request failed'); } });
    expect((await c.request('/x', 'GET')).error?.code).toBe('NETWORK');
  });

  it('programlama hatası ve başka Firebase kodu gizlenmez: fırlar', async () => {
    global.fetch = jest.fn() as never;
    const bug = new ApiClient({ baseURL: 'http://127.0.0.1:1', getToken: async () => { throw new TypeError("Cannot read property 'call' of undefined"); } });
    await expect(bug.request('/x', 'GET')).rejects.toThrow("Cannot read property 'call'");
    const oturum = new ApiClient({
      baseURL: 'http://127.0.0.1:1',
      getToken: async () => { throw Object.assign(new Error('user token expired'), { code: 'auth/user-token-expired' }); },
    });
    await expect(oturum.request('/x', 'GET')).rejects.toThrow('user token expired');
  });

  it('sınıflama: yalnız ağ', () => {
    expect(jetonBaglantiHatasiMi(agHatasi())).toBe(true);
    expect(jetonBaglantiHatasiMi(new TypeError('undefined is not a function'))).toBe(false);
    expect(jetonBaglantiHatasiMi({ code: 'auth/user-disabled', message: 'x' })).toBe(false);
  });

  it('jeton başarılıysa istek gider (yol kırılmadı)', async () => {
    const f = jest.fn().mockResolvedValue({
      ok: true, status: 200, statusText: 'OK',
      text: async () => JSON.stringify({ data: { a: 1 } }),
      headers: { get: () => 'application/json' },
    });
    global.fetch = f as never;
    const c = new ApiClient({ baseURL: 'http://127.0.0.1:1', getToken: async () => 'tok' });
    const r = await c.request<{ a: number }>('/x', 'GET');
    expect(r.data).toEqual({ a: 1 });
    expect(JSON.stringify(f.mock.calls[0][1])).toContain('Bearer tok');
  });
});

describe('toAppError / hataCumlesi', () => {
  it('NETWORK kodu ve kodsuz bağlantı cümleleri NETWORK olur', () => {
    expect(toAppError({ code: 'NETWORK', message: EN }).code).toBe('NETWORK');
    for (const m of ['Invalid URL', 'Network request failed', 'Request timed out', 'Failed to fetch']) {
      expect(baglantiHatasiMi(new TypeError(m))).toBe(true);
      expect(toAppError(new TypeError(m)).code).toBe('NETWORK');
    }
  });

  it('programlama hatası OFFLINE diye gizlenmez; statülü cevap da bağlantı değil', () => {
    expect(baglantiHatasiMi(new TypeError('undefined is not a function'))).toBe(false);
    expect(toAppError(new TypeError('undefined is not a function')).code).toBe('UNKNOWN');
    expect(baglantiHatasiMi({ status: 500, message: 'Network error' })).toBe(false);
  });

  it('defter okuması: adressiz istek ve ağ hatası OFFLINE cümlesi (EN/TR), teknik metin değil', () => {
    expect(hataCumlesi(new TypeError('Invalid URL: /active-intel'))).toBe(EN);
    expect(hataCumlesi({ code: 'NETWORK', message: 'x' })).toBe(EN);
    dil = 'tr';
    expect(hataCumlesi(new TypeError('Network request failed'))).toBe(TR);
  });
});

describe('erken üye bandı (stats)', () => {
  it('sunucuya ulaşılamazsa uydurma sayı dönmez, hata kancaya gider', async () => {
    global.fetch = jest.fn().mockRejectedValue(new TypeError('Network request failed')) as never;
    await expect(getUserCount()).rejects.toThrow();
  });
});
