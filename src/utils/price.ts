export function formatNumberShort(value: string | number): string {
  let num = typeof value === 'string' ? Number(value) : value;

  if (isNaN(num)) return String(value);

  const abs = Math.abs(num);

  if (abs >= 1_000_000_000) {
    return (
      (num / 1_000_000_000).toFixed(num % 1_000_000_000 === 0 ? 0 : 1) + 'B'
    );
  }
  if (abs >= 1_000_000) {
    return (num / 1_000_000).toFixed(num % 1_000_000 === 0 ? 0 : 1) + 'M';
  }
  if (abs >= 1_000) {
    return (num / 1_000).toFixed(num % 1_000 === 0 ? 0 : 1) + 'K';
  }

  return String(num);
}

export function getCurrencySymbol(currency: string): string {
  const currencyMap: Record<string, string> = {
    USD: '$',
    TRY: '₺',
    EUR: '€',
    GBP: '£',
    JPY: '¥',
    CNY: '¥',
    INR: '₹',
    BRL: 'R$',
    CAD: 'C$',
    AUD: 'A$',
    CHF: 'CHF',
    SEK: 'kr',
    NOK: 'kr',
    DKK: 'kr',
    PLN: 'zł',
    RUB: '₽',
    KRW: '₩',
    MXN: '$',
    ZAR: 'R',
    SGD: 'S$',
    HKD: 'HK$',
    NZD: 'NZ$',
    THB: '฿',
    IDR: 'Rp',
    MYR: 'RM',
    PHP: '₱',
    VND: '₫',
  };

  return currencyMap[currency.toUpperCase()] || currency;
}
