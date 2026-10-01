/// <reference types="node" />
/**
 * NÖBET · grafik aralıkları ↔ Server market.service.ts ↔ iOS MarketIntervals.swift.
 * Kardeş klasör yoksa ⚪ ölçülemedi (atlanır, yeşil sayılmaz); klasör var ama
 * dosya yoksa KIRMIZI (tools/jest/kardesDepo.ts).
 */
import * as fs from 'fs';
import { TICK_ARALIKLARI, UZUN_ARALIKLAR } from '../araliklar';
import { kardes, olcumlu } from '../../../../tools/jest/kardesDepo';

const serverDepo = kardes('Server');
const iosDepo = kardes('IOS');
const server = serverDepo.dosya('src/features/market/market.service.ts');
const ios = iosDepo.dosya('CryptoHighway/Extensions&Enums/MarketIntervals.swift');
const dizi = (metin: string, ad: RegExp) => {
  const m = ad.exec(metin);
  return m ? [...m[1].matchAll(/['"]([0-9A-Za-z]+)['"]/g)].map(x => x[1]) : null;
};

describe('aralık aynası', () => {
  olcumlu(serverDepo, iosDepo)('Server ve iOS dosyaları bulundu', () => {
    expect(server).toBeDefined();
    expect(ios).toBeDefined();
  });
  olcumlu(serverDepo)('tick = Server TICK_INTERVALS', () => {
    const s = fs.readFileSync(server!, 'utf8');
    expect(dizi(s, /TICK_INTERVALS = \[([^\]]*)\]/)).toEqual([...TICK_ARALIKLARI]);
  });
  olcumlu(serverDepo)('uzun = Server KNOWN_LONG_INTERVALS eksi 1Y (365 güne kırpılır, ALL ile aynı)', () => {
    const s = fs.readFileSync(server!, 'utf8');
    expect(dizi(s, /KNOWN_LONG_INTERVALS = \[([^\]]*)\]/)?.filter(a => a !== '1Y')).toEqual([
      ...UZUN_ARALIKLAR,
    ]);
    expect(s).toContain('Math.min(days, 365)');
  });
  olcumlu(iosDepo)('iOS MarketIntervals ile birebir', () => {
    const s = fs.readFileSync(ios!, 'utf8');
    expect(dizi(s, /static let tick: \[String\] = \[([^\]]*)\]/)).toEqual([...TICK_ARALIKLARI]);
    expect(dizi(s, /static let uzun: \[String\] = \[([^\]]*)\]/)).toEqual([...UZUN_ARALIKLAR]);
  });
});
