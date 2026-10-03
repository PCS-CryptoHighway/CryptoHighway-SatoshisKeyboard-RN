import { ItemMetadata } from '../../store/LFA/types';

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

/** Satışa (oyuncu mağazası) sunulabilir mi — iOS `ItemStageView.isSellable` / CreateStoreItem süzgeci. */
export const satilabilirMi = (item: Pick<IUserItem, 'availableQuantity' | 'quantity' | 'sk'>): boolean =>
  (item.availableQuantity ?? item.quantity ?? 0) > 0 && aktarilabilir(item);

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

export interface EquipItemPayload {
  userItemId: string;
  gameSlug: string;
  slot: number;
}
