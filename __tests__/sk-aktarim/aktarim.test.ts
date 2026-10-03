/**
 * RN-7 · Server-4 aktarım kilidi + coin E8 satırı (iOS 6088f81c paritesi).
 *
 * Server `sk-klavye/aktarim.rules.ts` (KARAR 46): SK klavye/Master/kozmetik
 * başka oyuncuya geçemez; `/users/:id/items` bu satırlarda `sk.transferable:
 * false` yazar, aktarım yolları 409 `SK_ITEM_NOT_TRANSFERABLE` döner. RN
 * Classic'te `/gifts` ve `/barters` çağrısı yok (ölçüldü); kalan aktarım yolu
 * envanter sheet'i → oyuncu mağazası (`OpenMerchantBody`).
 */
import { readFileSync } from 'fs';
import { kardes, olcumlu } from '../../tools/jest/kardesDepo';
import {
  SK_AKTARIM_HATA_KODU,
  aktarilabilir,
  satilabilirMi,
  type IUserItem,
} from '../../src/services/inventory/inventory.types';
import en from '../../src/localization/locales/en.json';
import tr from '../../src/localization/locales/tr.json';

const satir = (ek: Partial<IUserItem>): IUserItem => ({
  id: 'u1', itemId: 'i1', quantity: 3, availableQuantity: 3, name: 'X', description: '', imageUrl: '', createdAt: '', ...ek,
});

test('aktarilabilir: yalnız AÇIK false kilitler (alan yok / true → serbest)', () => {
  expect(aktarilabilir(satir({}))).toBe(true);
  expect(aktarilabilir(satir({ sk: { kind: 'COSMETIC' } }))).toBe(true);
  expect(aktarilabilir(satir({ sk: { kind: 'COSMETIC', transferable: false } }))).toBe(false);
});

test('satış seçicisi: kilitli SK eşyası ve 0 adet sunulmaz; coin satırı (quantity 0, E8 dolu) sunulmaz', () => {
  expect(satilabilirMi(satir({}))).toBe(true);
  expect(satilabilirMi(satir({ sk: { kind: 'KEYBOARD', transferable: false } }))).toBe(false);
  expect(satilabilirMi(satir({ quantity: 0, availableQuantity: 0 }))).toBe(false);
  expect(
    satilabilirMi(satir({ quantity: 0, availableQuantity: 0, coinSymbol: 'SOL', quantityE8: '50000000', availableQuantityE8: '50000000' })),
  ).toBe(false);
});

const server = kardes('Server');
olcumlu(server)('hata kodu ve EN/TR cümlesi Server aktarim.rules.ts ile birebir', () => {
  const kural = readFileSync(server.dosya('src/features/sk-klavye/aktarim.rules.ts')!, 'utf8');
  expect(kural).toContain(`SK_AKTARIM_HATA_KODU = '${SK_AKTARIM_HATA_KODU}'`);
  const enM = /SK_AKTARIM_METNI =\s*\n?\s*"([^"]+)"/.exec(kural)![1];
  const trM = /SK_AKTARIM_METNI_TR =\s*\n?\s*'([^']+)'/.exec(kural)![1];
  expect((en as { errors: { sk: { notTransferable: string } } }).errors.sk.notTransferable).toBe(enM);
  expect((tr as { errors: { sk: { notTransferable: string } } }).errors.sk.notTransferable).toBe(trM);
});

olcumlu(server)('Server item okuması SK satırlarına transferable:false yazar; coin satırı E8 alanlarını taşır', () => {
  const servis = readFileSync(server.dosya('src/features/user/item/user.item.service.ts')!, 'utf8');
  expect((servis.match(/transferable: false/g) ?? []).length).toBeGreaterThanOrEqual(2);
  const tipler = readFileSync(server.dosya('src/features/user/item/user.item.types.ts')!, 'utf8');
  for (const alan of ['coinSymbol', 'quantityE8', 'availableQuantityE8']) expect(tipler).toContain(alan);
});
