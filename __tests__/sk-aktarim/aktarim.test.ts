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

// ── Blok 141b · Server Blok 125 (KARAR 85): 409 gövdesi `details {itemCode, en, tr}` taşır; RN önce sunucu sözü ──
import { toAppError } from '../../src/utils/error';
import { aktarimHataMetni } from '../../src/services/inventory/aktarimHata';

const govde = { status: 409, code: SK_AKTARIM_HATA_KODU, message: 'S-EN', details: { itemCode: 'kb_std_1', en: 'S-EN', tr: 'S-TR' } };

test('toAppError: sunucu `details`ı AppError\'a taşınır (yalnız nesne); backendCode ham kod', () => {
  const ae = toAppError(govde);
  expect(ae.backendCode).toBe(SK_AKTARIM_HATA_KODU);
  expect(ae.details).toEqual(govde.details);
  expect(toAppError({ status: 409, code: 'X', details: 'metin' }).details).toBeUndefined();
  expect(toAppError({ status: 500 }).details).toBeUndefined();
});

test('aktarım 409 cümlesi: seçili dilde sunucu sözü önce, yoksa katalog yedeği (KARAR 85 d · 83 d)', () => {
  const ae = toAppError(govde);
  expect(aktarimHataMetni(ae, 'tr', 'K-TR')).toBe('S-TR');
  expect(aktarimHataMetni(ae, 'en', 'K-EN')).toBe('S-EN');
  // Sunucu TR vermedi → yedek
  expect(aktarimHataMetni(toAppError({ ...govde, details: { itemCode: 'x', en: 'S-EN' } }), 'tr', 'K-TR')).toBe('K-TR');
  // details yok (eski sunucu) → yedek
  expect(aktarimHataMetni(toAppError({ status: 409, code: SK_AKTARIM_HATA_KODU, message: 'S-EN' }), 'tr', 'K-TR')).toBe('K-TR');
  // Boş dize sunucu sözü sayılmaz
  expect(aktarimHataMetni(toAppError({ ...govde, details: { itemCode: 'x', en: '', tr: ' ' } }), 'tr', 'K-TR')).toBe('K-TR');
});

olcumlu(server)('Server 125: aktarım kapısı `oyuncuHatasi` ile `details {itemCode, en, tr}` düz atar', () => {
  const servis = readFileSync(server.dosya('src/features/user/item/user.item.service.ts')!, 'utf8');
  expect(servis).toMatch(/oyuncuHatasi\(409, SK_AKTARIM_HATA_KODU, \{ itemCode \}, \{ en: SK_AKTARIM_METNI, tr: SK_AKTARIM_METNI_TR \}\)/);
});
