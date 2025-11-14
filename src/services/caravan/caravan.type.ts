interface StoreProduct {
  defaultPrice: string;
  defaultPriceCurrency: string;
  googleProductId: string;
  appleProductId: string;
}

export interface ICaravanItem extends StoreProduct {
  id: string;
  itemId: string;
  name: string;
  imageUrl: string;
  startsAt: string;
  endsAt: string;
}

export interface ICaravanTopUp extends StoreProduct {
  id: string;
  currency: string;
  amount: string;
}
