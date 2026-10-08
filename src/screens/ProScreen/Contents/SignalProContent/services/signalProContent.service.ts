import i18n from '../../../../../localization/i18n';

// `label` bir getter: gösterildiği anda (render) aktif dile göre çevrilir.
export const DATE_PRESETS = [
  {
    get label(): string {
      return i18n.t('pro.signal.preset7d');
    },
    days: 7,
  },
  {
    get label(): string {
      return i18n.t('pro.signal.preset30d');
    },
    days: 30,
  },
  {
    get label(): string {
      return i18n.t('pro.signal.preset90d');
    },
    days: 90,
  },
  {
    get label(): string {
      return i18n.t('common.all');
    },
    days: 0,
  },
] as const;

export const getDateFromPreset = (
  days: number,
): string | undefined => {
  if (days === 0) return undefined;
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
};
