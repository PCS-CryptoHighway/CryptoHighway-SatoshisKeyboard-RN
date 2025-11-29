/**
 * Gereksiz sıfırları temizle (sonundaki sıfırları ve gereksiz noktayı)
 * Örnek: "43250.50000000" -> "43250.5", "43250.00" -> "43250"
 */
export function removeTrailingZeros(value: string): string {
  if (!value || !value.includes('.')) return value;
  // Sonundaki sıfırları temizle
  let cleaned = value.replace(/\.?0+$/, '');
  // Eğer sadece nokta kaldıysa, onu da temizle
  if (cleaned.endsWith('.')) {
    cleaned = cleaned.slice(0, -1);
  }
  return cleaned;
}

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

/**
 * US/Binance standardına göre sayı formatlama
 * Binlik ayırıcı: virgül (,)
 * Ondalık ayırıcı: nokta (.)
 * Örnek: 1,234,567.89
 *
 * @param value - Formatlanacak sayı (string veya number)
 * @param minDecimals - Minimum ondalık basamak sayısı (varsayılan: 0)
 * @param maxDecimals - Maksimum ondalık basamak sayısı (varsayılan: 2)
 * @returns Formatlanmış sayı string'i
 */
export function formatNumberWithSeparators(
  value: string | number | null | undefined,
  minDecimals: number = 0,
  maxDecimals: number = 2,
): string {
  if (value === null || value === undefined || value === '') {
    return '';
  }

  // $ işareti ve diğer prefix'leri koru
  let prefix = '';
  let cleanValue = String(value);

  if (typeof value === 'string') {
    // Başındaki $, -, + gibi işaretleri ayır
    const prefixMatch = cleanValue.match(/^([$+-]+)/);
    if (prefixMatch) {
      prefix = prefixMatch[1];
      cleanValue = cleanValue.replace(/^[$+-]+/, '');
    }
  }

  let num: number;
  if (typeof value === 'string') {
    // String'den sayıya çevir: virgülleri temizle (binlik ayırıcılar), sadece sayısal karakterleri al
    const normalized = cleanValue
      .replace(/[^\d.,-]/g, '') // Sadece rakam, nokta, virgül ve eksi işareti bırak
      .replace(/,/g, ''); // Virgülleri temizle (binlik ayırıcılar)
    num = parseFloat(normalized);
  } else {
    num = value;
  }

  if (isNaN(num) || !isFinite(num)) {
    return String(value);
  }

  // Ondalık kısmı hesapla
  const fixed = num.toFixed(maxDecimals);
  const parts = fixed.split('.');
  const integerPart = parts[0];
  const decimalPart = parts[1] || '';

  // Binlik ayırıcıları ekle (virgül ile)
  const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  // Ondalık kısmı işle
  let formattedDecimal = decimalPart;

  // Gereksiz sıfırları temizle (ama minDecimals'a uy)
  if (formattedDecimal) {
    // Son sıfırları temizle
    formattedDecimal = formattedDecimal.replace(/0+$/, '');
    // MinDecimals'a göre sıfır ekle
    if (formattedDecimal.length < minDecimals) {
      formattedDecimal = formattedDecimal.padEnd(minDecimals, '0');
    }
  } else if (minDecimals > 0) {
    formattedDecimal = '0'.repeat(minDecimals);
  }

  // Negatif işareti koru (prefix'te yoksa)
  const sign = num < 0 && !prefix.includes('-') ? '-' : '';
  const absInteger = formattedInteger.replace('-', '');

  // Eğer ondalık kısım varsa nokta ile birleştir
  let result = '';
  if (formattedDecimal) {
    result = `${sign}${absInteger}.${formattedDecimal}`;
  } else {
    result = `${sign}${absInteger}`;
  }

  // Prefix'i başa ekle
  return prefix + result;
}
