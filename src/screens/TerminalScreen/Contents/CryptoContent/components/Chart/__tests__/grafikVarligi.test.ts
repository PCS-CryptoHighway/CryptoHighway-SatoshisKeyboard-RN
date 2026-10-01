/// <reference types="node" />
/**
 * NÖBET · grafik varlığı: tek sürüm, yerel dosya, iOS ile aynı (A-2 · D7).
 * `SURUM.json` tek yerdir; dosyanın kendisi, özeti ve iOS
 * `Package.resolved` aynı şeyi söylemeli. iOS klasörü yoksa ⚪ ölçülemedi
 * (atlanır, yeşil sayılmaz); klasör var ama dosya yoksa KIRMIZI.
 */
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { kardes, olcumlu } from '../../../../../../../../tools/jest/kardesDepo';

const kok = path.resolve(__dirname, '../../../../../../../..');
const varlik = path.join(kok, 'android/app/src/main/assets/charts');
const surum = JSON.parse(fs.readFileSync(path.join(varlik, 'SURUM.json'), 'utf8'));
const js = fs.readFileSync(path.join(varlik, surum.dosya));
const html = fs.readFileSync(path.join(varlik, 'grafik.html'), 'utf8');
const iosDepo = kardes('IOS');
const iosResolved = iosDepo.dosya(
  'CryptoHighway.xcodeproj/project.xcworkspace/xcshareddata/swiftpm/Package.resolved',
);

describe('grafik varlığı', () => {
  it('dosya özeti SURUM.json ile aynı', () => {
    expect(crypto.createHash('sha256').update(js).digest('hex')).toBe(surum.sha256);
  });
  it('dosya başlığındaki sürüm = SURUM.json', () => {
    expect(js.toString('utf8', 0, 200)).toContain(`Lightweight Charts v${surum.surum}`);
    expect(js.toString('utf8')).toContain(`version:function(){return"${surum.surum}"}`);
  });
  olcumlu(iosDepo)('iOS LightweightChartsIOS aynı sürüm (Package.resolved)', () => {
    expect(iosResolved).toBeDefined();
    const pins = JSON.parse(fs.readFileSync(iosResolved!, 'utf8')).pins as any[];
    const pin = pins.find(p => p.identity === 'lightweightchartsios');
    expect(pin?.state?.version).toBe(surum.surum);
  });
  it('sayfa yalnız yerel kütüphaneyi yükler; http yok', () => {
    const scriptler = [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m => m[1]);
    expect(scriptler).toEqual([surum.dosya]);
    expect(html).not.toMatch(/https?:\/\//);
  });
});
