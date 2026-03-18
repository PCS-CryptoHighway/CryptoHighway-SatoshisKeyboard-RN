export type ProductType = 'CONSUMABLE' | 'NON_CONSUMABLE' | 'SUBSCRIPTION';

export type StoreProductStatus = 'ACTIVE' | 'INACTIVE';

export type CaravanItemStatus = 'ACTIVE' | 'SCHEDULED' | 'CANCELED' | 'ENDED';

export interface AdminStoreProduct {
  id: string;
  internalId: string | null;
  googleProductId: string;
  appleProductId: string;
  productType: ProductType;
  managementName: string | null;
  status: StoreProductStatus;
  priceTier: string;
  defaultPrice: number | string;
  defaultPriceCurrency: string;
}

export interface CreateStoreProductRequest {
  internalId: string;
  googleProductId: string;
  appleProductId: string;
  productType: ProductType;
  managementName: string;
  status: StoreProductStatus;
  priceTier: string;
}

export interface UpdateStoreProductRequest {
  googleProductId?: string;
  appleProductId?: string;
  productType?: ProductType;
  managementName?: string;
  status?: StoreProductStatus;
  priceTier?: string;
}

export interface AdminTopUp {
  id: string;
  storeProductId?: string;
  currency: string;
  amount: string;
  googleProductId?: string;
  appleProductId?: string;
  defaultPrice?: string;
  defaultPriceCurrency?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateTopUpRequest {
  storeProductId: string;
  currency: string;
  amount: string;
}

export interface UpdateTopUpRequest {
  currency?: string;
  amount?: string;
}

export interface AdminCaravanItem {
  id: string;
  itemId: string;
  name: string;
  imageUrl: string;
  startsAt: string;
  endsAt: string;
  defaultPrice: string;
  defaultPriceCurrency: string;
  googleProductId: string;
  appleProductId: string;
  status?: CaravanItemStatus;
  storeProductId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateCaravanItemRequest {
  storeProductId: string;
  itemId: string;
  startsAt: string;
  endsAt: string;
}

export interface UpdateCaravanItemRequest {
  status?: CaravanItemStatus;
  startsAt?: string;
  endsAt?: string;
}

export interface AdminCatalogItem {
  id: string;
  name: string;
  itemCode?: string;
  imageUrl?: string;
  status?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  cursor?: string;
  limit: number;
}

export interface CursorListParams {
  cursor?: string;
  limit?: number;
  query?: string | string[];
  search?: string;
  sort?: string;
}
