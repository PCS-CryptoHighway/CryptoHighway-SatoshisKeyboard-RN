/**
 * A-20 · KAYIT — A-13 kancası (`../kayit.ts`) üstünden lonca grubu.
 *   · çift/kopuk kayıt yok (`kayitDenetimi`),
 *   · `orders`/`clash` tabanda dürüst boş kök, birleşik tabloda bu grubun ekranı,
 *   · ekranlar `SkNavigator`ın yığınına gerçekten giriyor,
 *   · ekran modülü kayıttan ÖNCE yüklense de `component` tanımlı (getter; A-24 ölçümü).
 */
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));
// RN-2: `kayit.ts` 12 grubu yükler → mağaza › `caravan.service` açılışta `new ApiClient`; sahte yalnız sınıfı yüklenebilir kılar (davranış yok).
jest.mock('../../../../services/apiClient', () => ({ ApiClient: jest.fn(), apiClient: {} }));
jest.mock('../../../../providers/WebSocketProvider/WebSocketProvider', () => ({
  useWebSocket: () => ({ subscribeMessages: () => () => undefined }),
}));
jest.mock('../../../../screens/TerminalScreen/store/terminalStore', () => ({
  useTerminalStore: { getState: () => ({ setActiveModule: jest.fn() }) },
}));

import { grupEkranlari, kayitDenetimi, skGruplari } from '../../kayit';
import { YOL_TABANI, bosKok, rnHedefi, yolTablosu } from '../../../kabuk/yol';
import { rotalar } from '../rotalar';
import { LONCA_ROTA } from '../rotaAdlari';

test('kayıt temiz: çift ekran, çift yol, kopuk rota yok', () => {
  expect(kayitDenetimi(skGruplari(), YOL_TABANI)).toEqual([]);
});

test('orders/clash: tabanda boş kök → birleşik tabloda bu grubun ekranı', () => {
  expect(Object.keys(rotalar.yollar).sort()).toEqual(['clash', 'orders']);
  for (const y of ['orders', 'clash'] as const) {
    expect('bos' in (YOL_TABANI[y] as object)).toBe(true);
    expect(bosKok(y)).toBeUndefined();
    expect(yolTablosu()[y]).toEqual(rotalar.yollar[y]);
  }
  expect(rnHedefi('orders')).toEqual({ rota: LONCA_ROTA.orderHub });
  expect(rnHedefi('clash')).toEqual({ rota: LONCA_ROTA.clashLobi });
});

test('üç ekran (argümanlı maç dahil) kabuğun yığın listesinde', () => {
  const adlar = grupEkranlari().map(e => e.ad);
  for (const ad of Object.values(LONCA_ROTA)) expect(adlar).toContain(ad);
  for (const e of rotalar.ekranlar) {
    expect(typeof e.component).toBe('function');
    expect(e.options?.animation).toBe('slide_from_right');
  }
});

test('ekran modülü kayıttan ÖNCE yüklenirse de component tanımlı (döngüsel import)', () => {
  jest.isolateModules(() => {
    // Önce ekran: ekran → kabuk/yol → kayit → lonca/rotalar → (yarım) ekran.
    require('../orders/OrderHubEkrani');
    require('../clash/ClashMacEkrani');
    const { rotalar: r } = require('../rotalar');
    for (const e of r.ekranlar) expect(typeof e.component).toBe('function');
  });
});
