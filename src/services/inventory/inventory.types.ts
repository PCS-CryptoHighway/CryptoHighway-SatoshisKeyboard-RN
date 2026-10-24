import { ItemMetadata } from '../../store/LFA/types';
import { ITEM_CODES } from '../../constants/items';

export interface IUserItem {
  id: string;
  itemId: string;
  itemCode?: string;
  quantity: number;
  availableQuantity: number;
  name: string;
  description: string;
  imageUrl: string;
  level?: number;
  consumable?: boolean;
  createdAt: string;
  /**
   * COIN SATIRI (Server sk-coin, f772947a): adet `quantityE8`de (E8 tamsayı
   * METNİ, 1 coin = 100000000); `quantity` DB kilidiyle 0'dır, adet oradan
   * OKUNMAZ. `availableQuantityE8` = E8 − açık SELL emri rezervi. Genel
   * satırda bu üç alan YOK.
   */
  coinSymbol?: string;
  quantityE8?: string;
  availableQuantityE8?: string;
  /** SK eşyası (klavye · Master · kozmetik): yalnız aktarım kilidi okunur (KARAR 46). */
  sk?: { kind?: string; transferable?: boolean };
}

/**
 * iOS `UserItem.aktarilabilir` (6088f81c): sunucu `sk.transferable: false`
 * dediyse eşya başka oyuncuya geçemez — aktarım seçicileri onu SUNMAZ.
 * Kapı sunucuda (409 `SK_ITEM_NOT_TRANSFERABLE`); bu yalnız reddedilecek
 * yolu çizmemek içindir (KARAR 53 d).
 */
export const aktarilabilir = (item: Pick<IUserItem, 'sk'>): boolean => item.sk?.transferable !== false;

/**
 * Pazar yalnız +0 işlem görür (DERSLER KARAR 130 a): Server `createStoreItem`
 * seviyeli satırı reddeder (`LEVELED_ITEM_NOT_TRADABLE`), emir rezervasyonu
 * yalnız `level: 0` satırına bakar. Seviyesi gelmeyen satır +0'dır.
 */
export const pazardaIslenirMi = (item: Pick<IUserItem, 'level'>): boolean => (item.level ?? 0) === 0;

/**
 * Satışa (oyuncu mağazası) sunulabilir mi — iOS `ItemStageView.isSellable` / CreateStoreItem süzgeci.
 * GOLD para birimidir, ilan edilmez (iOS `itemCode != "GOLD"`).
 */
export const satilabilirMi = (
  item: Pick<IUserItem, 'availableQuantity' | 'quantity' | 'sk' | 'level' | 'itemCode'>,
): boolean =>
  (item.availableQuantity ?? item.quantity ?? 0) > 0 &&
  item.itemCode !== ITEM_CODES.GOLD &&
  aktarilabilir(item) &&
  pazardaIslenirMi(item);

/**
 * iOS `UserItem.seviyeliIlanRedi` (437-I 85fb5332): satılabilir olurdu ama seviyeli (+N).
 * Sebep gizlenmez, yazılır — sunucunun `LEVELED_ITEM_NOT_TRADABLE` sözü `market.leveled.reject` (onay 101).
 */
export const seviyeliIlanRedi = (
  item: Pick<IUserItem, 'availableQuantity' | 'quantity' | 'sk' | 'level' | 'itemCode'>,
): boolean =>
  (item.level ?? 0) > 0 &&
  (item.availableQuantity ?? item.quantity ?? 0) > 0 &&
  item.itemCode !== ITEM_CODES.GOLD &&
  aktarilabilir(item);

/** Server `store/item/seviye.rules.ts` `SEVIYELI_ILAN_KODU` (425a; gövde `details {en, tr}`). */
export const SEVIYELI_ILAN_KODU = 'LEVELED_ITEM_NOT_TRADABLE';

/** Bir eşyanın pazarda işlem gören satırı (+0); aynı eşyanın +N satırı adet vermez. */
export const pazarSatiri = <T extends Pick<IUserItem, 'itemId' | 'level'>>(
  items: readonly T[],
  itemId: string | null | undefined,
): T | undefined => items.find(item => item.itemId === itemId && pazardaIslenirMi(item));

/** Server `sk-klavye/aktarim.rules.ts` `SK_AKTARIM_HATA_KODU`. */
export const SK_AKTARIM_HATA_KODU = 'SK_ITEM_NOT_TRANSFERABLE';

export interface ILFAGameItem {
  id: string;
  itemCode: string;
  name: string;
  description?: string;
  imageUrl?: string;
  metadata: ItemMetadata;
  equippedSlot: number | null;
  level: number;
}

/**
 * `GET /users/:id/items/harita` kart kanalı — Server `kanal-haritasi.ts › KanalSatiri`
 * ("nereden kazanılır": LFA_DROP · QUEST_REWARD · SEASON_TIER …). Metin sunucudan, EN + TR.
 */
export interface IHaritaKanali {
  id: string;
  ad: string;
  satir: string;
  adTr: string;
  satirTr: string;
  renkRolu?: string;
  yuzey?: string;
  kazanim?: boolean;
}

/**
 * `GET /users/:id/items/harita` kartı — Server `envanter-haritasi.kurulum.ts › HaritaKarti`
 * (+ `bosDurumMetni`, sunucunun dilinde). Katalogun TAMAMI: sahip olunan VE olunmayan her
 * ACTIVE eşya (KARAR 106: LFA Classic "sahip değilsin" kartı buradan).
 */
export interface IHaritaKarti {
  itemId: string;
  itemCode: string;
  name: string;
  imageUrl: string;
  sahip: boolean;
  adet: number;
  acquisition: string | null;
  sourceLabel: string | null;
  kanitRozeti: boolean;
  kanallar: IHaritaKanali[];
  bosDurum?: string;
  bosDurumMetni?: string | null;
}

/**
 * `GET /users/:id/items/kunye/lfa` satırı — Server `kunye.lfa.ts › LfaKunyeSatiri` (Blok 313 · KARAR 106 S3 /
 * 109): her LFA eşyasının künye cümlesi, motorun okuduğu sayıyla; kod başına tek satır.
 */
export interface ILfaKunyeSatiri {
  itemCode: string;
  name: string | null;
  description: string | null;
  imageUrl: string | null;
  sahip: boolean;
  /** Motorun okuyacağı seviye (kuşanılı satır, yoksa sahip olunan en yüksek kopya); sahip değilse null. */
  level: number | null;
  kusanili: boolean;
  hal: 'DOLU' | 'UYUYAN';
  /** Künye şablonu + motor değeri; iki dil hep dolu. */
  cumle: { en: string; tr: string };
  deger: number | null;
}

export interface EquipItemPayload {
  userItemId: string;
  gameSlug: string;
  slot: number;
}
