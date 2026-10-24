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

/*
 * Blok 461b · Server 425a tüketicisi (iOS 85fb5332 + 6257cfde ikizi; onay 101).
 * Sebep gizlenmez: +N satırı satılabilir olurdu ama seviyeli → `market.leveled.reject`;
 * sunucu `LEVELED_ITEM_NOT_TRADABLE` derse önce `details.<dil>`, yoksa aynı katalog sözü.
 */
import { seviyeliIlanRedi, SEVIYELI_ILAN_KODU } from '../../src/services/inventory/inventory.types';
import { seviyeliIlanHataMetni } from '../../src/services/inventory/aktarimHata';
import { toAppError } from '../../src/utils/error';

const SEVIYELI_EN = 'Only Standard +0 items can be listed on the market. Items of a higher tier or level stay in your inventory.';
const SEVIYELI_TR = 'Pazarda yalnız Standard +0 eşya listelenir. Kademesi ya da seviyesi daha yüksek eşya envanterinde kalır.';

test('market.leveled.reject = Server seviye.rules.ts baytı (onay 101), EN + TR', () => {
  const en = JSON.parse(readFileSync(join(__dirname, '../../src/localization/locales/en.json'), 'utf8'));
  const tr = JSON.parse(readFileSync(join(__dirname, '../../src/localization/locales/tr.json'), 'utf8'));
  expect(en.market?.leveled?.reject).toBe(SEVIYELI_EN);
  expect(tr.market?.leveled?.reject).toBe(SEVIYELI_TR);
});

test('seviyeliIlanRedi = iOS UserItem: level>0 && adet>0 && GOLD değil && aktarılabilir', () => {
  expect(seviyeliIlanRedi(satir({ level: 2 }))).toBe(true);
  expect(seviyeliIlanRedi(satir({ level: 0 }))).toBe(false);
  expect(seviyeliIlanRedi(satir({}))).toBe(false);
  expect(seviyeliIlanRedi(satir({ level: 2, availableQuantity: 0 }))).toBe(false);
  expect(seviyeliIlanRedi(satir({ level: 2, itemCode: 'GOLD' }))).toBe(false);
  expect(seviyeliIlanRedi(satir({ level: 2, sk: { transferable: false } }))).toBe(false);
});

test('LEVELED_ITEM_NOT_TRADABLE: önce sunucunun seçili dil sözü, yoksa katalog; başka kod null', () => {
  const govde = { status: 409, code: SEVIYELI_ILAN_KODU, message: 'S-EN', details: { en: 'S-EN', tr: 'S-TR' } };
  expect(SEVIYELI_ILAN_KODU).toBe('LEVELED_ITEM_NOT_TRADABLE');
  expect(seviyeliIlanHataMetni(toAppError(govde), 'tr', 'K')).toBe('S-TR');
  expect(seviyeliIlanHataMetni(toAppError(govde), 'en', 'K')).toBe('S-EN');
  expect(seviyeliIlanHataMetni(toAppError({ ...govde, details: undefined }), 'tr', 'K')).toBe('K');
  expect(seviyeliIlanHataMetni(toAppError({ ...govde, code: 'INSUFFICIENT_ITEM' }), 'tr', 'K')).toBeNull();
  expect(seviyeliIlanHataMetni(undefined, 'tr', 'K')).toBeNull();
});

const kaynakOku = (yol: string) => readFileSync(join(__dirname, '../../src', yol), 'utf8');

test('yüzeyler: boş hâl sebebi, ilan aç hatası, Merchant LIMIT + MARKET SELL aynı sözü okur', () => {
  const bos = kaynakOku('components/Sheet/InventoryBody.tsx');
  expect(bos).toMatch(/list\.some\(seviyeliIlanRedi\)/);
  expect(bos).toMatch(/<InventoryEmptyState seviyeli=\{seviyeliVar\} \/>/);
  const bosHal = kaynakOku('components/Sheet/InventoryEmptyState.tsx');
  expect(bosHal).toMatch(/t\(seviyeli \? 'market\.leveled\.reject' : 'inventory\.empty\.description'\)/);
  const ilan = kaynakOku('components/Sheet/OpenMerchantBody.tsx');
  expect(ilan).toMatch(/seviyeliIlanHataMetni\(ae, aktarimDili\(i18n\.language\), t\('market\.leveled\.reject'\)\)/);
  const merchant = kaynakOku('screens/TerminalScreen/Contents/MerchantContent/components/Action/index.tsx');
  expect(merchant.match(/seviyeliIlanHataMetni\(appError, aktarimDili\(i18n\.language\), t\('market\.leveled\.reject'\)\)/g)).toHaveLength(2);
});
