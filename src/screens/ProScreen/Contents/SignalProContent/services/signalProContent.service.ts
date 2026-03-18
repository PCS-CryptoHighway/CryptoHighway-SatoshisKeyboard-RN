export const DATE_PRESETS = [
  { label: '7d', days: 7 },
  { label: '30d', days: 30 },
  { label: '90d', days: 90 },
  { label: 'All', days: 0 },
] as const;

export const getDateFromPreset = (
  days: number,
): string | undefined => {
  if (days === 0) return undefined;
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
};
