/**
 * Blok 430-R · DERSLER KARAR 130 (a) istemci aynası: pazar yalnız +0 işlem görür.
 *
 * Server `createStoreItem` seçilen satır `level > 0` ise reddeder
 * (`LEVELED_ITEM_NOT_TRADABLE`); emir rezervasyonu (`market.deployment.service.ts`)
 * yalnız `level: 0` satırına bakar. RN'de pazara giden iki yol var (ölçüldü):
 * envanter sheet'i → `OpenMerchantBody` (`satilabilirMi` süzer) ve Terminal ›
 * Merchant SELL (en çok adet, eşyanın envanter satırından). İkisi de +0 satırını okur.
 */
import { readFileSync } from 'fs';
import { join } from 'path';
import {
  pazarSatiri,
  satilabilirMi,
  type IUserItem,
} from '../../src/services/inventory/inventory.types';

const satir = (ek: Partial<IUserItem>): IUserItem => ({
  id: 'u1', itemId: 'i1', quantity: 3, availableQuantity: 3, name: 'X', description: '', imageUrl: '', createdAt: '', ...ek,
});

test('satış seçicisi: seviyeli satır (+N) sunulmaz; +0 ve seviyesiz satır sunulur', () => {
  expect(satilabilirMi(satir({ level: 0 }))).toBe(true);
  expect(satilabilirMi(satir({}))).toBe(true);
  expect(satilabilirMi(satir({ level: 1 }))).toBe(false);
  expect(satilabilirMi(satir({ level: 3 }))).toBe(false);
});

test('pazar satırı: aynı eşyanın +3 satırı önde olsa da +0 satırı okunur; +0 yoksa satır yok', () => {
  const arti3 = satir({ id: 'u3', level: 3, availableQuantity: 1 });
  const arti0 = satir({ id: 'u0', level: 0, availableQuantity: 2 });
  expect(pazarSatiri([arti3, arti0], 'i1')?.id).toBe('u0');
  expect(pazarSatiri([arti3], 'i1')).toBeUndefined();
  expect(pazarSatiri([satir({ id: 'u9' })], 'i1')?.id).toBe('u9');
  expect(pazarSatiri([arti0], 'baska')).toBeUndefined();
});

test('Merchant SELL en çok adedi pazar satırından okur (ilk eşleşen satırdan değil)', () => {
  const kaynak = readFileSync(
    join(__dirname, '../../src/screens/TerminalScreen/Contents/MerchantContent/components/Action/index.tsx'),
    'utf8',
  );
  expect(kaynak).toMatch(/pazarSatiri\(userItems, selectedPair\.baseItemId\)/);
  expect(kaynak).not.toMatch(/item\.itemId === selectedPair\.baseItemId/);
});

test('satış seçicisi: GOLD sunulmaz (iOS `ItemStageView.isSellable` `itemCode != "GOLD"`); başka kod sunulur', () => {
  expect(satilabilirMi(satir({ itemCode: 'GOLD', level: 0 }))).toBe(false);
  expect(satilabilirMi(satir({ itemCode: 'GOLD' }))).toBe(false);
  expect(satilabilirMi(satir({ itemCode: 'REFINE_MASTER', level: 0 }))).toBe(true);
  expect(satilabilirMi(satir({ itemCode: undefined }))).toBe(true);
});
