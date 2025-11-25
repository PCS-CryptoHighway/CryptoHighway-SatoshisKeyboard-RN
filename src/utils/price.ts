export function formatNumberShort(value: string | number): string {
  let num = typeof value === 'string' ? Number(value) : value;

  if (isNaN(num)) return String(value);

  const abs = Math.abs(num);

  if (abs < 1000) return String(num);

  const SUFFIXES = [
    '', // < 1K
    'K', // 1e3
    'M', // 1e6
    'B', // 1e9
    'T', // 1e12
    'q', // 1e15
    'Q', // 1e18
    's', // 1e21
    'S', // 1e24
    'O', // 1e27
    'N', // 1e30
    'd', // 1e33
    'U', // 1e36
    'D', // 1e39
    '!', // 1e42
    '@', // 1e45
    '#', // 1e48
    '$', // 1e51
    '%', // 1e54
    '^', // 1e57
    '&', // 1e60
    '*', // 1e63
  ];

  // 1) TIER HER ZAMAN HAM SAYIDAN GELİR
  let tier = Math.floor(Math.log10(abs) / 3);
  if (tier >= SUFFIXES.length) tier = SUFFIXES.length - 1;

  const suffix = SUFFIXES[tier];
  const scale = Math.pow(1000, tier);

  // 2) BÖL -> Yuvarlama tier değiştiremez
  let short = num / scale;

  // 3) Eğer yuvarlama sonucu 1000'e ulaşıyorsa geriye çek
  let rounded = Math.round(short * 10) / 10;
  if (rounded >= 1000) rounded = 999.9; // Tier atlamayı engelle

  // 4) .0 at
  let formatted = rounded.toFixed(1);
  if (formatted.endsWith('.0')) formatted = formatted.slice(0, -2);

  return formatted + suffix;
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
