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
