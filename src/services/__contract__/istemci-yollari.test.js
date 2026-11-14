/**
 * İstemci taramasının kör noktası olmasın (RN 465, R-4): sunucuya giden her
 * çağrı biçimi `istemciYollari`nda görünmeli; görünmeyen yol sözleşme
 * nöbetinden sessizce kaçar.
 *
 * Çivilenen biçimler (her biri gerçek bir RN çağrısıyla):
 *   • enjekte istemci `b.istemci('/yol', 'GET')` — `sk/terminal/servis.ts`
 *   • yolu `fetch`e geçiren yerel fonksiyon `jsonGetir('/yol', …)` —
 *     `providers/Price/pazarIstemcisi.ts`
 *   • fetch benzeri `ortam.getir(`${taban}${YOL}`, { method })`, `YOL` dosya
 *     sabiti — `sk/ekranlar/rehber/huni.ts`
 */
const path = require('path');
const { istemciYollari } = require('./istemci-yollari');

const SRC = path.resolve(__dirname, '../..');
const cagrilar = istemciYollari(SRC);
const gorur = (key, dosya) => cagrilar.some(c => c.key === key && c.yer.startsWith(dosya + ':'));

describe('istemci taraması — sarmalayıcılar', () => {
  it.each([
    ['GET /sk/terminal/flow', 'src/sk/terminal/servis.ts'],
    ['GET /sk/terminal/markets', 'src/sk/terminal/servis.ts'],
    ['POST /sk/terminal/quote', 'src/sk/terminal/servis.ts'],
    ['PATCH /sk/terminal/positions/{}/triggers', 'src/sk/terminal/servis.ts'],
    ['POST /sk/terminal/positions/{}/close', 'src/sk/terminal/servis.ts'],
    ['GET /market/tickers', 'src/providers/Price/pazarIstemcisi.ts'],
    ['GET /market/chart', 'src/providers/Price/pazarIstemcisi.ts'],
    ['POST /logs/error', 'src/sk/ekranlar/rehber/huni.ts'],
  ])('%s  (%s)', (key, dosya) => {
    expect(gorur(key, dosya)).toBe(true);
  });

  it('terminal deposunun bütün enjekte çağrıları sayılır', () => {
    const terminal = cagrilar.filter(c => c.yer.startsWith('src/sk/terminal/servis.ts:'));
    expect(terminal.map(c => c.key).sort()).toEqual([
      'GET /sk/terminal/flow',
      'GET /sk/terminal/markets',
      'GET /sk/terminal/positions',
      'GET /sk/terminal/signing-key',
      'GET /sk/terminal/trades',
      'PATCH /sk/terminal/positions/{}/triggers',
      'POST /sk/terminal/positions',
      'POST /sk/terminal/positions/{}/close',
      'POST /sk/terminal/quote',
    ]);
  });

  it('içteki geçiş çağrıları (yol değişken) çift sayılmaz', () => {
    expect(cagrilar.filter(c => c.yer.startsWith('src/providers/Price/pazarIstemcisi.ts:'))
      .map(c => c.key).sort()).toEqual(['GET /market/chart', 'GET /market/klines', 'GET /market/tickers']); // X231 klines
  });
});
