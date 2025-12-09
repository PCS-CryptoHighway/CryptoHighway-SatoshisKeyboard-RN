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
