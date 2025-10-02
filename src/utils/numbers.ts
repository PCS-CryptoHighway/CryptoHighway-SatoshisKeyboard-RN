const toNum = (s?: string) => {
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
};

/**
 * Max 3 hane: 1–999 (suffixsiz), 1–999k, 1–999m, 1–999b
 * Her zaman aşağı yuvarlar (floor). Negatifler için işareti korur.
 * ≥ 1e12 için "999b" döner (üst sınır).
 */
const formatCompact = (n?: number) => {
  if (n == null) return '-';

  const sign = n < 0 ? '-' : '';
  let x = Math.floor(Math.abs(n));

  // 1e12 ve üzeri -> 999b (üst sınır)
  if (x >= 1_000_000_000_000) return `${sign}999b`;

  const steps = [
    { unit: 1_000_000_000, suffix: 'B' },
    { unit: 1_000_000, suffix: 'M' },
    { unit: 1_000, suffix: 'K' },
  ];

  for (const { unit, suffix } of steps) {
    if (x >= unit) {
      let q = Math.floor(x / unit);
      // Eğer bu seviyede 1000+ oluyorsa bir üst seviyeye geç (döngü zaten üstten alta iniyor)
      if (q > 999) continue;
      return `${sign}${q}${suffix}`;
    }
  }

  // 1000'in altı: 0–999 arası
  return `${sign}${x}`;
};

export { toNum, formatCompact };
