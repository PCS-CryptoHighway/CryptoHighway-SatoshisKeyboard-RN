export const formatSmartPrice = (price: number | string): string => {
  const num = Number(price);
  if (isNaN(num)) return '0.00';

  if (num < 1) {
    return parseFloat(num.toFixed(8)).toString();
  }

  if (num < 10) {
    return num.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 4,
    });
  }

  return num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export const formatDate = (dateString?: string, locale?: string) => {
  if (!dateString) return '';

  const date = new Date(dateString);
  return new Intl.DateTimeFormat(locale || 'en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
};
