/**
 * A-20 · KAYIT — A-13 kancasına verilecek grup dosyası doğru mu?
 * Bağ bugün yok (A-13 commit'siz); bu test bağlandığı gün neyin değişeceğini
 * ÖNCEDEN söyler: `orders` ve `clash` `bos` → `rota` (27/51 → 29/49).
 */
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));
jest.mock('../../../../services/apiClient', () => ({ apiClient: {} }));
jest.mock('../../../../providers/WebSocketProvider/WebSocketProvider', () => ({
  useWebSocket: () => ({ subscribeMessages: () => () => undefined }),
}));
jest.mock('../../../../screens/TerminalScreen/store/terminalStore', () => ({
  useTerminalStore: { getState: () => ({ setActiveModule: jest.fn() }) },
}));

import fs from 'fs';
import path from 'path';
import { loncaRotalari } from '../rotalar';
import { LONCA_ROTA } from '../rotaAdlari';
import { SK_YOLLAR } from '../../../kabuk/sozlesme';
import { YOL_TABLOSU, bosKok } from '../../../kabuk/yol';

test('grup yalnız kendi iki yolunu taşır; ikisi de bugün dürüst boş kök', () => {
  const yollar = Object.keys(loncaRotalari.yollar).sort();
  expect(yollar).toEqual(['clash', 'orders']);
  for (const y of yollar) {
    expect(SK_YOLLAR).toContain(y);
    expect(bosKok(y)).toBeDefined(); // bağlanınca bu satır `rota` olur
  }
});

test('her yolun rotası kayıtlı bir ekrana gider; argümanlı maç ekranı da kayıtlı', () => {
  const adlar = loncaRotalari.ekranlar.map(e => e.ad);
  expect(new Set(adlar).size).toBe(adlar.length);
  for (const h of Object.values(loncaRotalari.yollar)) expect(adlar).toContain(h!.rota);
  expect(adlar).toContain(LONCA_ROTA.clashMaci);
  for (const e of loncaRotalari.ekranlar) expect(typeof e.component).toBe('function');
});

test('ekran adları kabuğun mevcut rota adlarıyla çakışmaz', () => {
  const nav = fs.readFileSync(path.resolve(__dirname, '../../../../navigations/SkNavigator.tsx'), 'utf8');
  const mevcut = [...nav.matchAll(/name="([^"]+)"/g)].map(m => m[1]);
  const tablodaki = Object.values(YOL_TABLOSU).flatMap(h => (h && 'rota' in h ? [h.rota] : []));
  for (const e of loncaRotalari.ekranlar) {
    expect(mevcut).not.toContain(e.ad);
    expect(tablodaki).not.toContain(e.ad);
  }
});
