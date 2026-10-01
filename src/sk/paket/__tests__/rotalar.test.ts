/**
 * A-24 · rota grubu (A-13 kancası için): biçim, yolun sözleşmede varlığı,
 * ad çakışmasızlığı ve bugünkü bağlanma hâli.
 */
jest.mock('@env', () => ({ API_URL: undefined }), { virtual: true });

import fs from 'fs';
import path from 'path';
import { PAKET_ROTASI, paketRotalari } from '../rotalar';
import { SkPaketlerEkrani, SkPaketlerKoku } from '../SkPaketlerKoku';
import { BOS_KOK_ROTASI, YOL_TABLOSU } from '../../kabuk/yol';
import { SK_YOLLAR, icindeAcilir } from '../../kabuk/sozlesme';

describe('paket rota grubu', () => {
  it('tek yol: skPacks → SkPaketler; yol kabuk sözleşmesinde var', () => {
    expect(Object.keys(paketRotalari.yollar)).toEqual(['skPacks']);
    expect(SK_YOLLAR).toContain('skPacks');
    expect(paketRotalari.yollar.skPacks).toEqual({ rota: PAKET_ROTASI });
  });

  it('ekran adı kayıtlı ekranlarla ve boş kök rotasıyla çakışmaz', () => {
    expect(paketRotalari.ekranlar).toEqual([{ ad: PAKET_ROTASI, component: SkPaketlerEkrani }]);
    expect(PAKET_ROTASI).not.toBe(BOS_KOK_ROTASI);
    const nav = fs.readFileSync(path.resolve(__dirname, '../../../navigations/SkNavigator.tsx'), 'utf8');
    const adlar = [...nav.matchAll(/name="([^"]+)"/g)].map(m => m[1]);
    expect(adlar.length).toBeGreaterThan(10);
    expect(adlar).not.toContain(PAKET_ROTASI);
  });

  it('iOS PACKS\'i dünya içinde açar → gömülebilir kök hazır', () => {
    expect(icindeAcilir('skPacks')).toBe(true);
    expect(paketRotalari.dunyaIci?.skPacks).toBe(SkPaketlerKoku);
  });

  it('bağlanma hâli: A-13 öncesi dürüst boş kök (ⓘ packs.odds) ya da bu grubun rotası — üçüncüsü yok', () => {
    const h = YOL_TABLOSU.skPacks;
    const bagli = h !== null && 'rota' in h && h.rota === PAKET_ROTASI;
    const bosKok = h !== null && 'bos' in h && h.bilgi === 'packs.odds';
    expect(bagli || bosKok).toBe(true);
  });
});
