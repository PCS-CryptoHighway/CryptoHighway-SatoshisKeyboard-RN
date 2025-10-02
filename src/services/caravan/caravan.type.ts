interface StoreProduct {
  fiatAmount: string;
  fiatCurrency: string;
  googleProductId: string;
  appleProductId: string;
}

export interface ICaravanRotationItem extends StoreProduct {
  id: string;
  name: string;
  imageUrl: string;
  itemCode: string;
  description: string;
  categoryId: string;
  category: string;
  stock: string;
  type: string;
  startsAt: string;
  endsAt: string;
}

export interface ICaravanTopUp extends StoreProduct {
  id: string;
  toCurrency: string;
  toAmount: string;
}
