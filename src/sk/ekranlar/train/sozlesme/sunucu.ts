/**
 * ÜRETİLDİ — elle düzenlenmez: `node src/sk/ekranlar/train/sozlesme/uret.mjs` (RN X66).
 * Kaynak: Server `kalip.arayuz.ts` · `train.schema.ts` · `schema.prisma`. Sıra Server'ınki.
 */
export const TRAIN_KALIPLARI = [
  'tp-sl-tur',
  'sinyal-seferi',
  'cagri',
  'bolge',
  'zamana-yayma',
  'likidite',
  'tasfiye',
  'rejim',
  'ikili',
  'sikisma',
  'itki',
  'kabul-ret',
  'akis',
] as const;

export const DERS_TURLERI = [
  'KARAR',
  'ALGI',
  'BILGI',
] as const;

export const OYUNCU_DERS_DURUMLARI = [
  'bitti',
  'devam',
  'acik',
  'kilitli',
] as const;

export const TUR_DURUMLARI = [
  'BEKLIYOR',
  'ACIK',
  'KAPANDI',
  'KACIRILDI_GECERLI',
  'KACIRILDI_HATA',
  'VOID',
  'SURESI_DOLDU',
] as const;

export const SEFER_DURUMLARI = [
  'ACIK',
  'BITTI',
  'IFLAS',
  'VOID',
  'SURESI_DOLDU',
] as const;
