/// <reference types="node" />
/**
 * NÖBET · grafik aralıkları ↔ Server market.service.ts ↔ iOS MarketIntervals.swift.
 * Kardeş depolar bulunamazsa KIRMIZI (ölçülemedi yeşil sayılmaz).
 */
import * as fs from 'fs';
import * as path from 'path';
import { TICK_ARALIKLARI, UZUN_ARALIKLAR } from '../araliklar';

const ust = path.resolve(__dirname, '../../../../..');
const bul = (ortam: string | undefined, ad: string, dosya: string) =>
  [ortam, path.join(ust, ad)].filter((x): x is string => !!x).map(d => path.join(d, dosya)).find(f => fs.existsSync(f));

const server = bul(process.env.SK_SERVER_DIR, 'Server', 'src/features/market/market.service.ts');
const ios = bul(process.env.SK_IOS_DIR, 'IOS', 'CryptoHighway/Extensions&Enums/MarketIntervals.swift');
const dizi = (metin: string, ad: RegExp) => {
  const m = ad.exec(metin);
  return m ? [...m[1].matchAll(/['"]([0-9A-Za-z]+)['"]/g)].map(x => x[1]) : null;
};

describe('aralık aynası', () => {
  it('Server ve iOS dosyaları bulundu', () => {
    expect(server).toBeDefined();
    expect(ios).toBeDefined();
  });
  it('tick = Server TICK_INTERVALS', () => {
    const s = fs.readFileSync(server!, 'utf8');
    expect(dizi(s, /TICK_INTERVALS = \[([^\]]*)\]/)).toEqual([...TICK_ARALIKLARI]);
  });
  it('uzun = Server KNOWN_LONG_INTERVALS eksi 1Y (365 güne kırpılır, ALL ile aynı)', () => {
    const s = fs.readFileSync(server!, 'utf8');
    expect(dizi(s, /KNOWN_LONG_INTERVALS = \[([^\]]*)\]/)?.filter(a => a !== '1Y')).toEqual([
      ...UZUN_ARALIKLAR,
    ]);
    expect(s).toContain('Math.min(days, 365)');
  });
  it('iOS MarketIntervals ile birebir', () => {
    const s = fs.readFileSync(ios!, 'utf8');
    expect(dizi(s, /static let tick: \[String\] = \[([^\]]*)\]/)).toEqual([...TICK_ARALIKLARI]);
    expect(dizi(s, /static let uzun: \[String\] = \[([^\]]*)\]/)).toEqual([...UZUN_ARALIKLAR]);
  });
});
